// Synthesises the house SFX library (original, royalty-free) into assets/sfx/*.wav.
// Usage: node scripts/make-sfx.mjs
import fs from 'node:fs';
import path from 'node:path';

const SR = 44100;
const OUT = path.resolve('assets/sfx');
fs.mkdirSync(OUT, {recursive: true});

// Deterministic noise so re-running produces identical files.
let seed = 1234567;
const noise = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 2 ** 32) * 2 - 1;
};

// Resonant band-pass (RBJ biquad) with per-sample centre frequency.
const bandpass = (input, freqAt, q = 1.2) => {
  const out = new Float32Array(input.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < input.length; i++) {
    const w = (2 * Math.PI * freqAt(i / SR)) / SR;
    const alpha = Math.sin(w) / (2 * q);
    const a0 = 1 + alpha;
    const b0 = alpha / a0, b2 = -alpha / a0, a1 = (-2 * Math.cos(w)) / a0, a2 = (1 - alpha) / a0;
    const y = b0 * input[i] + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = input[i]; y2 = y1; y1 = y;
    out[i] = y;
  }
  return out;
};

const lowpass = (input, cutoff) => {
  const out = new Float32Array(input.length);
  const k = 1 - Math.exp((-2 * Math.PI * cutoff) / SR);
  let y = 0;
  for (let i = 0; i < input.length; i++) out[i] = y += k * (input[i] - y);
  return out;
};

// Cheap room tail: a few feedback delays mixed in.
const reverb = (input, mix = 0.25, extra = 0.6) => {
  const len = input.length + Math.floor(extra * SR);
  const out = new Float32Array(len);
  out.set(input);
  for (const [ms, fb] of [[29, 0.5], [37, 0.45], [43, 0.4], [53, 0.35]]) {
    const d = Math.floor((ms / 1000) * SR);
    const buf = new Float32Array(len);
    for (let i = 0; i < len; i++) buf[i] = (i < input.length ? input[i] : 0) + (i >= d ? buf[i - d] * fb : 0);
    for (let i = 0; i < len; i++) out[i] += (buf[i] * mix) / 4;
  }
  return out;
};

const make = (secs, fn) => {
  const a = new Float32Array(Math.floor(secs * SR));
  for (let i = 0; i < a.length; i++) a[i] = fn(i / SR, i);
  return a;
};

const env = (t, attack, decay) => (t < attack ? t / attack : Math.exp(-(t - attack) / decay));

const write = (name, data, peakDb = -3) => {
  let peak = 0;
  for (const v of data) peak = Math.max(peak, Math.abs(v));
  const gain = peak ? 10 ** (peakDb / 20) / peak : 1;
  const buf = Buffer.alloc(44 + data.length * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + data.length * 2, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(data.length * 2, 40);
  // 5 ms fade-out to avoid clicks.
  const fade = Math.floor(0.005 * SR);
  data.forEach((v, i) => {
    const f = i > data.length - fade ? (data.length - i) / fade : 1;
    buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(v * gain * f * 32767))), 44 + i * 2);
  });
  fs.writeFileSync(path.join(OUT, `${name}.wav`), buf);
  console.log(`${name}.wav  ${(data.length / SR).toFixed(2)}s`);
};

// Whoosh: noise through a band-pass sweeping up then down.
const whoosh = (secs, lo, hi) => {
  const n = make(secs, () => noise());
  const f = bandpass(n, (t) => lo + (hi - lo) * Math.sin((Math.PI * t) / secs), 1.4);
  return f.map((v, i) => v * Math.sin((Math.PI * i) / f.length) ** 2);
};
write('whoosh', whoosh(0.45, 300, 4200), -6);
write('whoosh-soft', lowpass(whoosh(0.32, 250, 2500), 3000), -12);

// Pop: sine with fast pitch drop.
write('pop', make(0.14, (t) => {
  const f = 300 + 700 * Math.exp(-t / 0.02);
  return Math.sin(2 * Math.PI * f * t) * env(t, 0.002, 0.035) + noise() * 0.15 * env(t, 0.001, 0.004);
}), -8);

// Tick: tiny click for counters and checklist rows.
write('tick', make(0.05, (t) => Math.sin(2 * Math.PI * 2400 * t) * env(t, 0.0005, 0.008)), -14);

// Impact: sub thump + noise slap + tail.
write('impact', reverb(make(1.1, (t) => {
  const f = 32 + 40 * Math.exp(-t / 0.08);
  return Math.sin(2 * Math.PI * f * t) * env(t, 0.003, 0.35) + lowpass([noise()], 1)[0] * 0 + noise() * 0.35 * env(t, 0.001, 0.03);
}), 0.3, 0.5), -2);

// Stamp: short punchy thud for "HALTED"-style slams.
write('stamp', make(0.4, (t) => {
  const f = 70 + 120 * Math.exp(-t / 0.03);
  return Math.sin(2 * Math.PI * f * t) * env(t, 0.002, 0.09) + noise() * 0.5 * env(t, 0.001, 0.012);
}), -3);

// Riser: noise sweeping up plus a rising tone, building to the end.
{
  const secs = 1.4;
  const n = bandpass(make(secs, () => noise()), (t) => 300 * (20 ** (t / secs)), 2);
  write('riser', n.map((v, i) => {
    const t = i / SR;
    return (v * 0.8 + Math.sin(2 * Math.PI * (180 * t + 220 * t * t)) * 0.2) * (t / secs) ** 2;
  }), -8);
}

// Ding: bright confirmation tone.
write('ding', reverb(make(0.7, (t) => (Math.sin(2 * Math.PI * 1320 * t) + 0.5 * Math.sin(2 * Math.PI * 1980 * t) + 0.25 * Math.sin(2 * Math.PI * 2640 * t)) * env(t, 0.003, 0.18)), 0.2, 0.3), -10);

// Error: two low detuned buzzes.
write('error', make(0.38, (t) => {
  const on = t < 0.14 || (t > 0.2 && t < 0.34);
  if (!on) return 0;
  const tt = t < 0.14 ? t : t - 0.2;
  const sq = (f) => Math.sign(Math.sin(2 * Math.PI * f * t)) * 0.5 + Math.sin(2 * Math.PI * f * t) * 0.5;
  return lowpass([0], 1)[0] + (sq(196) + sq(199)) * 0.4 * env(tt, 0.004, 0.06);
}), -10);

// Beep: clean medical-monitor tone.
write('beep', make(0.16, (t) => (Math.sin(2 * Math.PI * 1046 * t) + 0.3 * Math.sin(2 * Math.PI * 2092 * t)) * (t < 0.12 ? Math.min(1, t / 0.004) : Math.exp(-(t - 0.12) / 0.01))), -12);

// Heartbeat: lub-dub low thumps.
write('heartbeat', make(0.75, (t) => {
  const thump = (t0, f, a) => (t >= t0 ? Math.sin(2 * Math.PI * f * (t - t0)) * a * env(t - t0, 0.004, 0.06) : 0);
  return thump(0, 55, 1) + thump(0.24, 48, 0.75);
}), -4);
