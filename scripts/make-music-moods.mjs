// Original, royalty-free music beds by mood — fully synthesised here, no samples.
// Usage: node scripts/make-music-moods.mjs [mood|all] [seconds=120]
// Moods: news · hype · serious · uplift · tech · luxe   (night-pulse = scripts/make-music.mjs, dark ambient)
// Output: assets/music/<mood>.m4a (AAC 192k, small enough for the bundle) — WAV is written to a temp file first.
// Use: buildReel(scenes, {music: {src: 'music/news.m4a'}}) or --props='{"music":"music/hype.m4a"}'.
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const SR = 44100;
const [moodArg = 'all', secArg = '120'] = process.argv.slice(2);
const SECS = Number(secArg);
const OUT = path.resolve('assets/music');
fs.mkdirSync(OUT, {recursive: true});

const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const saw = (ph) => 2 * (ph % 1) - 1;
const sq = (ph) => (ph % 1 < 0.5 ? 1 : -1);
const tri = (ph) => 1 - 4 * Math.abs((ph % 1) - 0.5);
const sin = (ph) => Math.sin(2 * Math.PI * ph);

// Chord = [bass root, ...chord tones] as MIDI notes.
const C = (s) => s.split(' ').map(Number);
const MOODS = {
  // Breaking news / investigations: tense D minor pulse, 16th ticks, low drone, a hit every 2 bars.
  news: {bpm: 100, bars: 2, chords: [C('38 62 65 69'), C('34 58 62 65'), C('36 60 64 67'), C('33 57 61 64')], kick: '1000000010000000', snare: '', hat: '1111111111111111', hatLevel: 0.05, bass: 'pulse8', lead: 'stab', pad: 0.035, hit: true, swing: 0, bright: 1200},
  // Big wins, launches, IPO pops: F major pop, four-on-the-floor, claps, bright pluck arp.
  hype: {bpm: 124, bars: 1, chords: [C('41 65 69 72'), C('36 60 64 67'), C('38 62 65 69'), C('34 58 62 65')], kick: '1000100010001000', snare: '0000100000001000', hat: '0010001000100010', hatLevel: 0.07, bass: 'offbeat', lead: 'arp16', pad: 0.03, hit: false, swing: 0, bright: 3200},
  // Layoffs, crashes, health, policy: slow C minor, soft piano chords, warm pad, no drums.
  serious: {bpm: 72, bars: 2, chords: [C('36 60 63 67'), C('32 56 60 63'), C('39 58 63 67'), C('34 58 62 65')], kick: '', snare: '', hat: '', hatLevel: 0, bass: 'long', lead: 'piano', pad: 0.05, hit: false, swing: 0, bright: 900},
  // Make in India, comebacks, founders: hopeful G major, piano arpeggio, soft kick + shaker.
  uplift: {bpm: 108, bars: 1, chords: [C('43 67 71 74'), C('38 62 66 69'), C('40 64 67 71'), C('36 60 64 67')], kick: '1000000010100000', snare: '0000100000001000', hat: '1011101110111011', hatLevel: 0.035, bass: 'root8', lead: 'arp8', pad: 0.04, hit: false, swing: 0.08, bright: 2200},
  // AI, SaaS, engineering: A minor, glitchy square 16ths, tight drums, filtered bass.
  tech: {bpm: 118, bars: 1, chords: [C('45 69 72 76'), C('41 65 69 72'), C('43 67 71 74'), C('40 64 67 71')], kick: '1000001010000010', snare: '0000100000001001', hat: '1111111111111111', hatLevel: 0.04, bass: 'pulse16', lead: 'glitch', pad: 0.025, hit: false, swing: 0, bright: 2600},
  // Billionaires, luxury, wealth: lounge maj7 electric piano, brushed hats, deep bass, swing.
  luxe: {bpm: 90, bars: 1, chords: [C('41 64 69 72 76'), C('38 65 69 72 76'), C('43 65 70 74 77'), C('36 64 67 70 74')], kick: '1000000000100000', snare: '0000100000001000', hat: '1011101110111011', hatLevel: 0.03, bass: 'walk', lead: 'rhodes', pad: 0.02, hit: false, swing: 0.16, bright: 1600},
};

let seed = 7;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32) * 2 - 1;

const render = (name, m) => {
  seed = name.length * 97 + 11;
  const N = Math.floor(SECS * SR);
  const L = new Float32Array(N);
  const R = new Float32Array(N);
  const beat = 60 / m.bpm;
  const six = beat / 4;
  const chordLen = beat * 4 * m.bars;
  const intro = chordLen; // drums enter after the first chord
  const outro = SECS - 6;
  let lpL = 0, lpR = 0, bassLp = 0, hatHp = 0, hatPrev = 0;
  const delay = new Float32Array(Math.floor(SR * beat * 0.75));
  let di = 0;

  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const ci = Math.floor(t / chordLen) % m.chords.length;
    const [root, ...tones] = m.chords[ci];
    const inChord = t % chordLen;
    // Swing pushes every second 16th later.
    const s16raw = t / six;
    const s16 = Math.floor(s16raw);
    const swingOff = s16 % 2 === 1 ? m.swing * six : 0;
    const since16 = t - s16 * six - swingOff;
    const step = s16 % 16;
    const drums = t >= intro && t < outro;
    const sinceBeat = t % beat;
    const duck = drums && m.kick ? 1 - 0.4 * Math.exp(-sinceBeat / 0.12) : 1;
    const env = Math.min(1, t / 3) * Math.min(1, (SECS - t) / 4);

    // Pad: detuned saws through a slowly breathing low-pass.
    let pl = 0, pr = 0;
    for (const n of tones) {
      const f = hz(n);
      pl += saw(f * 0.996 * t) + saw(f * 1.003 * t);
      pr += saw(f * 1.004 * t) + saw(f * 0.997 * t);
    }
    const cut = m.bright * (0.55 + 0.25 * Math.sin(t * 0.21));
    const k = 1 - Math.exp((-2 * Math.PI * cut) / SR);
    lpL += k * (pl - lpL);
    lpR += k * (pr - lpR);
    const swell = Math.min(1, inChord / 0.8);
    let l = lpL * m.pad * swell * duck;
    let r = lpR * m.pad * swell * duck;

    // Bass.
    const bf = hz(root - 12);
    let bass = 0;
    if (m.bass === 'long') bass = sin(bf * t) * 0.3 * Math.min(1, inChord / 0.5);
    else if (m.bass === 'pulse8') bass = (s16 % 2 === 0 && since16 < six * 1.6 ? 1 : 0) * saw(bf * t) * 0.22 * Math.exp(-since16 / 0.18);
    else if (m.bass === 'pulse16') bass = saw(bf * t) * 0.18 * Math.exp(-since16 / 0.07);
    else if (m.bass === 'offbeat') bass = (step % 4 === 2 ? 1 : 0.15) * (sin(bf * t) + 0.3 * saw(bf * t)) * 0.3 * Math.exp(-since16 / 0.2);
    else if (m.bass === 'root8') bass = sin(bf * t) * 0.3 * Math.exp(-((t % (beat / 2)) / 0.3));
    else if (m.bass === 'walk') {
      const walk = [0, 7, 12, 10][Math.floor(t / beat) % 4];
      bass = sin(hz(root - 12 + walk) * t) * 0.32 * Math.exp(-sinceBeat / 0.45);
    }
    const bk = 1 - Math.exp((-2 * Math.PI * 260) / SR);
    bassLp += bk * (bass - bassLp);
    bass = bassLp * (m.kick ? duck : 1);

    // Lead / chords.
    let lead = 0;
    const tone = (n, j) => tones[(n + j) % tones.length];
    if (m.lead === 'arp16' && t >= intro / 2) {
      const n = tone([0, 1, 2, 3, 2, 1, 3, 0][step % 8], 0) + 12;
      lead = (saw(hz(n) * t) * 0.5 + sq(hz(n) * 1.005 * t) * 0.3) * 0.07 * Math.exp(-since16 / 0.06);
    } else if (m.lead === 'arp8') {
      const n = tone([0, 1, 2, 3, 2, 1][Math.floor(t / (beat / 2)) % 6], 0) + 12;
      const se = t % (beat / 2);
      lead = (sin(hz(n) * t) + 0.35 * sin(2 * hz(n) * t) + 0.12 * sin(3 * hz(n) * t)) * 0.08 * Math.exp(-se / 0.35);
    } else if (m.lead === 'piano') {
      // Chord struck at the start of each bar, sustained with a piano-ish decay.
      const se = t % (beat * 4);
      for (const n of tones) lead += (sin(hz(n) * t) + 0.4 * sin(2 * hz(n) * t) + 0.15 * sin(3 * hz(n) * t)) * Math.exp(-se / 1.6);
      lead *= 0.035;
    } else if (m.lead === 'stab') {
      // Staccato string stab on beats 1 and the "and" of 2.
      const hitStep = step === 0 || step === 6 || step === 10;
      if (hitStep) for (const n of tones) lead += saw(hz(n) * t) * Math.exp(-since16 / 0.09);
      lead *= 0.03;
    } else if (m.lead === 'glitch' && t >= intro / 2) {
      const pattern = [0, 2, 1, 3, 0, 3, 2, 1, 0, 1, 3, 2, 0, 2, 3, 1];
      const on = (step * 7 + Math.floor(t / chordLen)) % 5 !== 0;
      const n = tone(pattern[step], 0) + 12;
      lead = on ? sq(hz(n) * t) * 0.045 * Math.exp(-since16 / 0.04) : 0;
    } else if (m.lead === 'rhodes') {
      // FM electric piano, chord on 1 and the "and" of 3.
      const se = (t % (beat * 4)) % (beat * 2.5);
      for (const n of tones) {
        const f = hz(n);
        lead += Math.sin(2 * Math.PI * f * t + 1.2 * Math.exp(-se / 0.4) * Math.sin(2 * Math.PI * f * 2 * t)) * Math.exp(-se / 1.4);
      }
      lead *= 0.03 * (1 + 0.15 * Math.sin(t * 2 * Math.PI * 4.5)); // tremolo
    }

    // Drums.
    let kick = 0, snare = 0, hat = 0;
    if (drums) {
      if (m.kick[step] === '1' && since16 < six) {
        const f = 48 + 90 * Math.exp(-since16 / 0.025);
        kick = Math.sin(2 * Math.PI * f * since16) * Math.exp(-since16 / 0.15) * 0.6;
      }
      if (m.snare[step] === '1') snare = (rnd() * 0.7 + Math.sin(2 * Math.PI * 190 * since16) * 0.5) * Math.exp(-since16 / 0.09) * 0.2;
      if (m.hat[step] === '1') {
        const nz = rnd();
        hatHp = 0.85 * (hatHp + nz - hatPrev);
        hatPrev = nz;
        hat = hatHp * Math.exp(-since16 / (m.swing ? 0.05 : 0.025)) * m.hatLevel * (step % 4 === 2 ? 1.3 : 1);
      }
      if (m.hit && step === 0 && Math.floor(t / (beat * 4)) % 2 === 0) {
        // Low "boom" every two bars.
        const f = 40 + 30 * Math.exp(-since16 / 0.05);
        kick += Math.sin(2 * Math.PI * f * since16) * Math.exp(-since16 / 0.6) * 0.5;
      }
    }

    // Stereo: lead through a ping-pong-ish delay for space.
    const d = delay[di];
    delay[di] = lead + d * 0.35;
    di = (di + 1) % delay.length;
    l += bass + kick + snare + hat * 0.8 + lead + d * 0.22;
    r += bass + kick + snare * 0.9 + hat * 1.2 + lead * 0.85 + d * 0.32;
    L[i] = l * env;
    R[i] = r * env;
  }

  // Master: soft clip, normalise to −1 dBFS.
  let peak = 0;
  for (let i = 0; i < N; i++) {
    L[i] = Math.tanh(L[i] * 1.4);
    R[i] = Math.tanh(R[i] * 1.4);
    peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  }
  const g = 0.89 / (peak || 1);
  const buf = Buffer.alloc(44 + N * 4);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + N * 4, 4);
  buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) {
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * g)) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * g)) * 32767), 46 + i * 4);
  }
  const wav = path.join(os.tmpdir(), `reel-music-${name}.wav`);
  fs.writeFileSync(wav, buf);
  const out = path.join(OUT, `${name}.m4a`);
  const r = spawnSync('npx', ['remotion', 'ffmpeg', '-y', '-loglevel', 'error', '-i', `"${wav}"`, '-c:a', 'aac', '-b:a', '192k', '-f', 'mp4', `"${out}"`], {shell: true, encoding: 'utf8'});
  fs.rmSync(wav, {force: true});
  if (r.status !== 0) throw new Error(`ffmpeg failed for ${name}: ${r.stderr}`);
  console.log(`${path.relative(process.cwd(), out)} · ${m.bpm} BPM · ${SECS}s · ${(fs.statSync(out).size / 1e6).toFixed(1)} MB`);
};

const list = moodArg === 'all' ? Object.keys(MOODS) : [moodArg];
for (const name of list) {
  if (!MOODS[name]) {
    console.error(`Unknown mood "${name}". Moods: ${Object.keys(MOODS).join(', ')}`);
    process.exit(1);
  }
  render(name, MOODS[name]);
}
