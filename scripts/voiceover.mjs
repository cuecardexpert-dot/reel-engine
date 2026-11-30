// Generates a local neural voiceover (Kokoro, runs offline) for a reel.
// Reads projects/<reel>/lines.json, writes assets/vo/<reel>/<SceneId>.wav + manifest.json (seconds per scene).
// Scene durations in the reel are then driven by the real voice length.
// English voices (af_*, am_*, bf_*, bm_*) read `say ?? line`. Hindi voices (hf_alpha, hf_beta, hm_omega, hm_psi)
// read `say` written in Devanagari (Hinglish) via scripts/hindi-g2p.mjs.
// Lines whose text, voice and speed are unchanged reuse their earlier wav (cache in .cache/vo/); --force redoes all.
// Usage: node scripts/voiceover.mjs <reel> [voice] [--lines=lines.json] [--force]
// A lines file may set "voDir" (folder under assets/vo/) to keep several language versions side by side.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {KokoroTTS} from 'kokoro-js';
import {hindiToIpa} from './hindi-g2p.mjs';

const args = process.argv.slice(2);
const linesArg = args.find((a) => a.startsWith('--lines='));
const force = args.includes('--force');
// --adopt: trust the wavs already on disk for the current text (seeds the cache for reels voiced before it existed).
const adopt = args.includes('--adopt');
const [reel, voiceArg] = args.filter((a) => a !== linesArg && a !== '--force' && a !== '--adopt');
if (!reel) {
  console.error('Usage: node scripts/voiceover.mjs <reel> [voice] [--lines=lines.json]');
  process.exit(1);
}
const cfg = JSON.parse(fs.readFileSync(path.resolve('projects', reel, linesArg ? linesArg.slice(8) : 'lines.json'), 'utf8'));
const voice = voiceArg ?? cfg.voice ?? 'af_heart';
const hindi = voice.startsWith('h');
const out = path.resolve('assets/vo', cfg.voDir ?? reel);
fs.mkdirSync(out, {recursive: true});

const cacheFile = path.resolve('.cache/vo', `${(cfg.voDir ?? reel).replace(/[\\/]/g, '_')}.json`);
const cache = !force && fs.existsSync(cacheFile) ? JSON.parse(fs.readFileSync(cacheFile, 'utf8')) : {};
const nextCache = {};
const oldManifest = fs.existsSync(path.join(out, 'manifest.json')) ? JSON.parse(fs.readFileSync(path.join(out, 'manifest.json'), 'utf8')) : {};
let tts;
const model = async () => (tts ??= await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', {dtype: 'q8', device: 'cpu'}));
// Pronunciation dictionary (Sprint 3): assets/pronunciation.json respells names before the voice reads them.
let DICT = {};
try {
  DICT = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'pronunciation.json'), 'utf8'));
} catch {}
const esc = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const respell = (text, hindiVoice) => {
  const dict = (hindiVoice ? DICT.hindi : DICT.english) ?? {};
  let t = text;
  for (const k of Object.keys(dict).sort((a, b) => b.length - a.length)) {
    const word = /^[\w-]+$/.test(k);
    t = t.replace(new RegExp(word ? `(?<![\\w-])${esc(k)}(?![\\w-])` : esc(k), 'g'), dict[k]);
  }
  return t;
};
const manifest = {voice};
let made = 0;
for (const [id, {line, say}] of Object.entries(cfg.lines)) {
  // Captions keep *emphasis* markers and ₹; the voice gets plain text.
  const text = respell((say ?? line).replace(/\*/g, ''), voice.startsWith('h'));
  const hash = crypto.createHash('sha1').update(JSON.stringify([voice, cfg.speed ?? 1, text])).digest('hex');
  const wav = path.join(out, `${id}.wav`);
  if (adopt && fs.existsSync(wav) && typeof oldManifest[id] === 'number') cache[id] = {hash, secs: oldManifest[id], mtime: fs.statSync(wav).mtimeMs};
  if (cache[id]?.hash === hash && fs.existsSync(wav) && fs.statSync(wav).mtimeMs === cache[id].mtime) {
    manifest[id] = cache[id].secs;
    nextCache[id] = cache[id];
    continue;
  }
  const tts = await model();
  let audio;
  if (hindi) {
    if (!/[ऀ-ॿ]/.test(text)) throw new Error(`${id}: Hindi voice needs a Devanagari "say" line`);
    const {input_ids} = tts.tokenizer(hindiToIpa(text), {truncation: true});
    audio = await tts.generate_from_ids(input_ids, {voice, speed: cfg.speed ?? 1});
  } else {
    audio = await tts.generate(text, {voice, speed: cfg.speed ?? 1});
  }
  await audio.save(wav);
  manifest[id] = Number((audio.audio.length / audio.sampling_rate).toFixed(3));
  nextCache[id] = {hash, secs: manifest[id], mtime: fs.statSync(wav).mtimeMs};
  made++;
  console.log(`${id}  ${manifest[id]}s  ${text}`);
}
const mfile = path.join(out, 'manifest.json');
const body = JSON.stringify(manifest, null, 2) + '\n';
// Rewrite the manifest only when it changed, so an unchanged voice does not force a rebundle.
if (!fs.existsSync(mfile) || fs.readFileSync(mfile, 'utf8') !== body) fs.writeFileSync(mfile, body);
fs.mkdirSync(path.dirname(cacheFile), {recursive: true});
fs.writeFileSync(cacheFile, JSON.stringify(nextCache, null, 2));
const total = Object.keys(cfg.lines).length;
const spoken = Object.entries(manifest).filter(([k]) => k !== 'voice').reduce((a, [, v]) => a + v, 0);
console.log(`voice: ${made} of ${total} lines generated, ${total - made} reused · ${spoken.toFixed(1)}s spoken`);
