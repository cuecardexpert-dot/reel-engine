// Renders a short audition clip per voice (a few lines of a reel back to back) so voices can be compared.
// Usage: node scripts/voice-samples.mjs <reel> <outDir> <voice,voice,...> [S01,S04,...] [speed]
import fs from 'node:fs';
import path from 'node:path';
import {KokoroTTS} from 'kokoro-js';
import {hindiToIpa} from './hindi-g2p.mjs';

const [reel, outDir, voiceList, idList = 'S01,S04,S11,S14', speedArg] = process.argv.slice(2);
const cfg = JSON.parse(fs.readFileSync(path.resolve('projects', reel, 'lines.json'), 'utf8'));
const speed = Number(speedArg ?? cfg.speed ?? 1);
fs.mkdirSync(outDir, {recursive: true});
const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', {dtype: 'q8', device: 'cpu'});

const SR = 24000;
const gap = new Float32Array(Math.round(SR * 0.5));
for (const voice of voiceList.split(',')) {
  const parts = [];
  for (const id of idList.split(',')) {
    const {line, say} = cfg.lines[id];
    const text = (say ?? line).replace(/\*/g, '');
    const audio = voice.startsWith('h')
      ? await tts.generate_from_ids(tts.tokenizer(hindiToIpa(text), {truncation: true}).input_ids, {voice, speed})
      : await tts.generate(text, {voice, speed});
    parts.push(audio.audio, gap);
  }
  const n = parts.reduce((a, p) => a + p.length, 0);
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  let o = 44;
  for (const p of parts) for (const v of p) (buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), o), (o += 2));
  const file = path.join(outDir, `${voice}.wav`);
  fs.writeFileSync(file, buf);
  console.log(file, (n / SR).toFixed(1) + 's');
}
