// Listens to the generated voice: transcribes each line's wav (assets/vo/<reel>/<id>.wav) with Whisper, running
// locally through transformers.js (the same runtime as the Kokoro voice), and compares what is heard with what the
// line should say. Catches mispronounced names ("Jio-bp" heard as "GOBP"), clipped endings and garbled lines that a
// critic looking at frames can never notice. Results are cached per line (.cache/voicecheck/<reel>.json).
// Usage: node scripts/voice-check.mjs <reel> [--json]     (run by reel:build after the voice step)
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FFMPEG = path.join(ROOT, 'node_modules', '@remotion', 'compositor-win32-x64-msvc', 'ffmpeg.exe');
const MODEL = 'onnx-community/whisper-base';
const PASS = 0.8; // share of the line's words heard (fuzzy) below which the line is flagged
const NAME_PASS = 0.6; // per emphasised name / number in the caption

const args = process.argv.slice(2);
const reel = args.find((a) => !a.startsWith('--'));
const asJson = args.includes('--json');
if (!reel) {
  console.error('usage: node scripts/voice-check.mjs <reel> [--json]');
  process.exit(1);
}
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'projects', reel, 'lines.json'), 'utf8'));
const voDir = path.join(ROOT, 'assets', 'vo', cfg.voDir ?? reel);
const voice = JSON.parse(fs.readFileSync(path.join(voDir, 'manifest.json'), 'utf8')).voice ?? cfg.voice ?? 'af_heart';
const hindi = voice.startsWith('h');

// Words as they sound: lower case, no punctuation; digits spelled out loosely so "₹28" matches "twenty eight rupees".
const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const spell = (n) => {
  if (n < 20) return ONES[n];
  if (n < 100) return `${TENS[Math.floor(n / 10)]}${n % 10 ? ` ${ONES[n % 10]}` : ''}`;
  if (n < 1000) return `${ONES[Math.floor(n / 100)]} hundred${n % 100 ? ` ${spell(n % 100)}` : ''}`;
  if (n < 1e6) return `${spell(Math.floor(n / 1000))} thousand${n % 1000 ? ` ${spell(n % 1000)}` : ''}`;
  return String(n);
};
// Filler that speech and transcripts handle differently ("a hundred and twenty" vs "120").
const FILLER = new Set(['a', 'an', 'and', 'the']);
// British vs American spellings Whisper may pick.
const SPELL = {liter: 'litre', liters: 'litres', center: 'centre', centers: 'centres'};
const words = (t) =>
  String(t)
    .toLowerCase()
    .replace(/(\d),(\d)/g, '$1$2')
    .replace(/₹\s*([\d.]+)/g, ' $1 rupees ')
    .replace(/\$\s*([\d.]+)/g, ' $1 dollars ')
    .replace(/([\d.]+)\s*%/g, ' $1 percent ')
    .replace(/[*₹$%]/g, ' ')
    .replace(/(\d+)\.(\d+)/g, (_, a, b) => ` ${a} point ${b.split('').join(' ')} `)
    .replace(/\d+/g, (d) => ` ${Number(d) < 1e6 ? spell(Number(d)) : d} `)
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w && !FILLER.has(w))
    .map((w) => SPELL[w] ?? w);
// Letters spoken one by one ("B P C L") and joined spellings ("bpcl") compare equal.
const squash = (w) => w.join('');
const lev = (a, b) => {
  const d = Array.from({length: a.length + 1}, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
};
const sim = (a, b) => (a || b ? 1 - lev(a, b) / Math.max(a.length, b.length) : 1);
// Sound key (Soundex-style consonant groups, vowels dropped): Whisper spells names it doesn't know by sound, so
// "Jio-bp" comes back as "GOBP" and "Nayara" as "Nara" even when the voice says them right. Same key = same sound.
const GROUP = {b: 1, f: 1, p: 1, v: 1, c: 2, g: 2, j: 2, k: 2, q: 2, s: 2, x: 2, z: 2, d: 3, t: 3, l: 4, m: 5, n: 5, r: 6};
const sound = (w) => {
  let out = '';
  for (const ch of w) {
    const g = GROUP[ch] ?? '';
    if (g && !out.endsWith(String(g))) out += g;
  }
  return out;
};
const same = (a, b) => sim(a, b) >= 0.7 || (a.length >= 3 && b.length >= 3 && sound(a).length >= 2 && sound(a) === sound(b));
// Share of expected words found in what was heard. Up to 3 expected words may match one heard token
// ("jio bp" → "gobp", "b p c l" → "bpcl").
const coverage = (expected, heard) => {
  if (!expected.length) return 1;
  const pool = [...heard];
  let hit = 0;
  for (let i = 0; i < expected.length; ) {
    let took = 0;
    for (const k of [3, 2, 1]) {
      if (i + k > expected.length) continue;
      // Only short pieces join: spelled letters ("b p c l") and short name parts ("jio bp"), never real words.
      if (k > 1 && expected.slice(i, i + k).some((p) => p.length > 3)) continue;
      const w = expected.slice(i, i + k).join('');
      const at = pool.findIndex((h) => same(w, h));
      if (at >= 0) {
        pool.splice(at, 1);
        took = k;
        break;
      }
    }
    hit += took;
    i += took || 1;
  }
  return hit / expected.length;
};
// A name from the caption (*Jio-bp*) must be heard somewhere in the line, by spelling or by sound.
const nameHeard = (name, heard) => {
  const n = squash(words(name));
  const h = squash(heard);
  if (!n) return 1;
  if (h.includes(n)) return 1;
  for (let a = 0; a < heard.length; a++) for (let b = a + 1; b <= Math.min(heard.length, a + 3); b++) if (same(n, squash(heard.slice(a, b)))) return 1;
  let best = 0;
  for (let i = 0; i + 1 <= h.length; i++) best = Math.max(best, sim(n, h.slice(i, i + n.length)));
  return best;
};

const cacheFile = path.join(ROOT, '.cache', 'voicecheck', `${(cfg.voDir ?? reel).replace(/[\\/]/g, '_')}.json`);
const cache = fs.existsSync(cacheFile) ? JSON.parse(fs.readFileSync(cacheFile, 'utf8')) : {};
const next = {};
let asr;
const transcribe = async (wav) => {
  // Remotion's ffmpeg has no raw muxer: ask for a 16 kHz mono 16-bit WAV and read its "data" chunk.
  const raw = spawnSync(FFMPEG, ['-v', 'error', '-i', wav, '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', '-f', 'wav', '-'], {maxBuffer: 64 * 1024 * 1024});
  if (raw.status !== 0) throw new Error(`ffmpeg could not read ${path.basename(wav)}: ${String(raw.stderr).trim().split('\n').pop()}`);
  const buf = raw.stdout;
  let at = 12;
  let start = -1;
  let len = 0;
  while (at + 8 <= buf.length) {
    const id = buf.toString('ascii', at, at + 4);
    const size = buf.readUInt32LE(at + 4);
    if (id === 'data') {
      start = at + 8;
      len = size === 0xffffffff || size === 0 || start + size > buf.length ? buf.length - start : size;
      break;
    }
    at += 8 + size + (size % 2);
  }
  if (start < 0) throw new Error(`no audio data in ${path.basename(wav)}`);
  const n = Math.floor(len / 2);
  const audio = new Float32Array(n);
  for (let i = 0; i < n; i++) audio[i] = buf.readInt16LE(start + i * 2) / 32768;
  if (!asr) {
    const {pipeline} = await import('@huggingface/transformers');
    asr = await pipeline('automatic-speech-recognition', MODEL, {dtype: 'q8', device: 'cpu'});
  }
  const out = await asr(audio, {language: hindi ? 'hindi' : 'english', task: 'transcribe'});
  return String(out.text ?? '').trim();
};

const results = [];
for (const [id, l] of Object.entries(cfg.lines)) {
  const wav = path.join(voDir, `${id}.wav`);
  if (!fs.existsSync(wav)) continue;
  const text = String(l.say ?? l.line).replace(/\*/g, '');
  const key = crypto.createHash('sha1').update(JSON.stringify([MODEL, text, fs.statSync(wav).mtimeMs])).digest('hex');
  const heardText = cache[id]?.key === key ? cache[id].heard : await transcribe(wav);
  next[id] = {key, heard: heardText};
  const heard = words(heardText);
  // Hindi lines are written in Devanagari; Whisper may answer in either script, so only English lines are word-matched.
  const score = hindi ? null : coverage(words(text), heard);
  const names = hindi ? [] : [...String(l.line ?? '').matchAll(/\*([^*]+)\*/g)].map((m) => m[1]).filter((n) => /[A-Z]/.test(n) && !/[0-9₹$%]/.test(n));
  const missed = names.filter((n) => nameHeard(n, heard) < NAME_PASS);
  const flag = !hindi && (score < PASS || missed.length > 0);
  results.push({id, said: text, heard: heardText, score: score == null ? null : +score.toFixed(2), missed, flag});
}
fs.mkdirSync(path.dirname(cacheFile), {recursive: true});
fs.writeFileSync(cacheFile, JSON.stringify(next, null, 2));

if (asJson) console.log(JSON.stringify({voice, hindi, results}));
else {
  for (const r of results) console.log(`${r.flag ? 'CHECK' : 'ok   '} ${r.id} ${r.score ?? '-'}  said: ${r.said}\n            heard: ${r.heard}${r.missed.length ? `\n            not heard: ${r.missed.join(', ')}` : ''}`);
  if (hindi) console.log('(Hindi voice: transcripts listed for review; automatic matching covers English lines only)');
}
