// Synthesises an original, royalty-free music bed into assets/music/night-pulse.wav.
// Dark ambient pulse, 88 BPM, Am–F–C–G: pad + sidechained sub bass + echo arp + soft kick/hat.
// Usage: node scripts/make-music.mjs [seconds] [name]
import fs from 'node:fs';
import path from 'node:path';

const SR = 44100;
const SECS = Number(process.argv[2] ?? 75);
const N = Math.floor(SECS * SR);
const OUT = path.resolve('assets/music');
fs.mkdirSync(OUT, {recursive: true});

const BPM = 88;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;
const CHORD_LEN = BAR * 2;
// MIDI notes per chord: root (for bass) + triad.
const CHORDS = [
  {root: 45, notes: [57, 60, 64]}, // Am
  {root: 41, notes: [53, 57, 60]}, // F
  {root: 48, notes: [55, 60, 64]}, // C
  {root: 43, notes: [55, 59, 62]}, // G
];
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const DRUMS_IN = CHORD_LEN; // drums enter after the first chord
const DRUMS_OUT = SECS - 8; // calm outro

let seed = 99;
const noise = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 2 ** 32) * 2 - 1;
};

const L = new Float32Array(N);
const R = new Float32Array(N);

// One-pole low-pass state per layer.
let padL = 0, padR = 0, hatHp = 0, hatPrev = 0;

for (let i = 0; i < N; i++) {
  const t = i / SR;
  const ci = Math.floor(t / CHORD_LEN) % CHORDS.length;
  const chord = CHORDS[ci];
  const inChord = t % CHORD_LEN;
  const drums = t >= DRUMS_IN && t < DRUMS_OUT;

  // Sidechain envelope from the kick (beats 1 and 3 of each bar).
  const sinceKick = t % (BEAT * 2);
  const duck = drums ? 1 - 0.45 * Math.exp(-sinceKick / 0.14) : 1;

  // Pad: detuned saws, slow swell per chord, filter opens over the intro.
  const swell = Math.min(1, inChord / 1.2) * Math.min(1, (CHORD_LEN - inChord) / 0.4 + 0.3);
  let pl = 0, pr = 0;
  for (const m of chord.notes) {
    const f = hz(m);
    pl += ((f * 0.997 * t) % 1) * 2 - 1 + ((f * 1.004 * t) % 1) * 2 - 1;
    pr += ((f * 1.003 * t) % 1) * 2 - 1 + ((f * 0.995 * t) % 1) * 2 - 1;
  }
  const cutoff = 500 + 900 * Math.min(1, t / 10);
  const k = 1 - Math.exp((-2 * Math.PI * cutoff) / SR);
  padL += k * (pl - padL);
  padR += k * (pr - padR);
  const pad = 0.05 * swell * duck;

  // Sub bass: sine on the root, an octave down, pulsing with the sidechain.
  const bass = drums ? Math.sin(2 * Math.PI * hz(chord.root - 12) * t) * 0.32 * duck : Math.sin(2 * Math.PI * hz(chord.root - 12) * t) * 0.12;

  // Arp: chord tones an octave up on 8th notes, plucky decay.
  const eighth = BEAT / 2;
  const step = Math.floor(t / eighth);
  const sinceStep = t % eighth;
  const arpNote = chord.notes[[0, 1, 2, 1][step % 4]] + 12;
  const arpEnv = Math.exp(-sinceStep / 0.09) * Math.min(1, t / 4);
  const arp = (Math.sin(2 * Math.PI * hz(arpNote) * t) + 0.25 * Math.sin(4 * Math.PI * hz(arpNote) * t)) * arpEnv * 0.11;

  // Kick: pitch-dropping sine on beats 1 and 3.
  let kick = 0;
  if (drums) {
    const f = 45 + 75 * Math.exp(-sinceKick / 0.03);
    kick = Math.sin(2 * Math.PI * f * sinceKick) * Math.exp(-sinceKick / 0.16) * 0.55;
  }

  // Hat: high-passed noise on the off-beats.
  let hat = 0;
  if (drums) {
    const sinceOff = (t + BEAT / 2) % BEAT;
    const n = noise();
    hatHp = 0.95 * (hatHp + n - hatPrev);
    hatPrev = n;
    hat = hatHp * Math.exp(-sinceOff / 0.025) * 0.06;
  }

  L[i] = padL * pad + bass + arp * 0.9 + kick + hat * 0.8;
  R[i] = padR * pad + bass + arp * 0.6 + kick + hat;
}

// Ping-pong echo on the whole mix (dotted 8th), low level, for space.
const d = Math.floor(BEAT * 0.75 * SR);
for (let i = d; i < N; i++) {
  L[i] += R[i - d] * 0.18;
  R[i] += L[i - d] * 0.18;
}

// Fade in/out, normalise to -3 dBFS, write 16-bit stereo WAV.
let peak = 0;
for (let i = 0; i < N; i++) {
  const t = i / SR;
  const fade = Math.min(1, t / 1.5) * Math.min(1, (SECS - t) / 2.5);
  L[i] *= fade;
  R[i] *= fade;
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
}
const gain = 10 ** (-3 / 20) / peak;
const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVE', 8);
buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * gain)) * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * gain)) * 32767), 46 + i * 4);
}
const NAME = process.argv[3] ?? 'night-pulse';
fs.writeFileSync(path.join(OUT, `${NAME}.wav`), buf);
console.log(`${NAME}.wav  ${SECS}s  ${BPM} BPM`);
