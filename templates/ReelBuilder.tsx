import React from 'react';
import {AbsoluteFill, Easing, Html5Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Grain} from './Background';
import {Captions, timeWords, type CapWord, type Timing} from './Captions';
import {FaceBubble, type BubbleCorner} from './FaceBubble';
import {VoiceContext} from './voiceContext';
import {Fit, type FitT} from './fit';
import {SceneTag} from './Overlays';
import {FPS, ThemeProvider, sec, useTheme, type ThemeName} from './theme';

// Shared assembly for a reel: lays scenes end to end, adds captions, grain,
// transitions, camera drift on graphics, an optional face bubble, SFX and music.
// `line` drives captions (`*x*` = emphasis); `dur` and sfx `at` are in seconds.
// With `opts.voice`, each scene plays its voiceover clip and its length comes from the clip
// (manifest written by scripts/voiceover.mjs); music then ducks under the voice automatically.

export type Kind = 'A' | 'V' | 'S';
export type Transition = 'cut' | 'whip' | 'zoom' | 'flash';
export type Sfx = 'whoosh' | 'whoosh-soft' | 'pop' | 'tick' | 'impact' | 'stamp' | 'riser' | 'ding' | 'error' | 'beep' | 'heartbeat';
export type Scene = {
  id: string;
  kind: Kind;
  // Seconds. Ignored when the scene has a voiceover clip (its length wins).
  dur?: number;
  line: string;
  render: (d: number) => React.ReactNode;
  // Face bubble corner during a full-graphic scene (keeps you on screen).
  pip?: BubbleCorner;
  transition?: Transition;
  sfx?: {at: number; name: Sfx; volume?: number}[];
};
// `music` / `musicVolume` override the reel's default track per render, e.g.
// --props='{"theme":"midnight","music":"music/night-pulse.wav"}'. Use ~0.3 with no voice, ~0.12 under a voiceover.
export type SceneInfo = {id: string; kind: Kind; from: number; dur: number; line: string; pip?: BubbleCorner};
// noFit: render without the auto-fit (the QA probe measures raw layouts with it).
export type ReelProps = {showSceneIds?: boolean; theme?: ThemeName; music?: string; musicVolume?: number; noFit?: boolean};
export type ReelOptions = {
  theme?: ThemeName;
  music?: {src: string; volume?: number};
  // dir under assets/ holding <SceneId>.wav; manifest maps SceneId → seconds.
  voice?: {dir: string; manifest: Record<string, unknown>; pad?: number};
  // Caption timing model (see Captions.tsx). Pass the same value to wordAt() for synced beats.
  timing?: Timing;
  // Auto-fit per graphic scene, written by reel:build (projects/<reel>/fit.json). See fit.tsx.
  fit?: Record<string, FitT | null | undefined>;
  // Frames the visuals run ahead of the cut, so a scene opens on content instead of an empty entrance (voice/SFX timing unchanged).
  lead?: number;
};

const VO_LEAD = 4; // frames of breath before each line starts
const DUCK = 0.35; // music level under the voice, relative to its base volume

const KIND_LABEL: Record<Kind, string> = {A: 'A-ROLL', V: 'VISUAL', S: 'SPLIT'};
const SFX_VOLUME: Record<Sfx, number> = {whoosh: 0.45, 'whoosh-soft': 0.4, pop: 0.6, tick: 0.7, impact: 0.8, stamp: 0.85, riser: 0.5, ding: 0.5, error: 0.55, beep: 0.35, heartbeat: 0.8};

// Default transition from the kind change: graphics whip in, A-roll zooms back in.
const autoTransition = (prev: Kind | undefined, cur: Kind): Transition => {
  if (!prev || prev === cur) return 'cut';
  return cur === 'A' ? 'zoom' : 'whip';
};

const Enter: React.FC<{type: Transition; drift: boolean; dur: number; children: React.ReactNode}> = ({type, drift, dur, children}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 6], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const push = drift ? interpolate(frame, [0, dur], [1, 1.035]) : 1;
  const dy = drift ? interpolate(frame, [0, dur], [0, -12]) : 0;
  let transform = `translateY(${dy}px) scale(${push * (1 + 0.035 * (1 - p))})`;
  let filter: string | undefined;
  if (type === 'whip') {
    transform = `translateX(${(1 - p) * 140}px) ${transform}`;
    filter = p < 1 ? `blur(${(1 - p) * 6}px)` : undefined;
  } else if (type === 'zoom') {
    transform = `translateY(${dy}px) scale(${push * (1 + 0.12 * (1 - p))})`;
    filter = p < 1 ? `blur(${(1 - p) * 5}px)` : undefined;
  }
  const flash = type === 'flash' ? interpolate(frame, [0, 6], [0.85, 0], {extrapolateRight: 'clamp'}) : 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform, filter}}>{children}</AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{background: t.dark ? '#FFFFFF' : t.accent, opacity: flash}} />}
    </AbsoluteFill>
  );
};

const Frame: React.FC<{children: React.ReactNode}> = ({children}) => {
  const t = useTheme();
  return <AbsoluteFill style={{background: t.bg, fontFamily: t.body}}>{children}</AbsoluteFill>;
};

export const buildReel = (scenes: Scene[], opts: ReelOptions = {}) => {
  const defaultTheme = opts.theme ?? 'midnight';
  let t = 0;
  const timed = scenes.map((s, i) => {
    const from = t;
    const vo = opts.voice?.manifest[s.id];
    const voFrames = typeof vo === 'number' ? sec(vo) : 0;
    const d = voFrames ? voFrames + sec(opts.voice!.pad ?? 0.45) : sec(s.dur ?? 3);
    t += d;
    return {...s, from, d, voFrames, transition: s.transition ?? autoTransition(scenes[i - 1]?.kind, s.kind)};
  });
  const total = t;
  // Voice ranges for music ducking; lines closer than ~0.7 s are merged so the music doesn't pump between them.
  const voiceRanges: [number, number][] = [];
  for (const s of timed) {
    if (!s.voFrames) continue;
    const a = s.from + VO_LEAD;
    const b = a + s.voFrames;
    const last = voiceRanges[voiceRanges.length - 1];
    if (last && a - last[1] < 20) last[1] = b;
    else voiceRanges.push([a, b]);
  }
  const duckAt = (f: number) =>
    1 - (1 - DUCK) * Math.max(0, ...voiceRanges.map(([a, b]) => interpolate(f, [a - 10, a, b, b + 12], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})));
  const words: CapWord[] = timed.flatMap((s) => timeWords(s.line, s.from, s.d, opts.timing));
  const cues = timed.flatMap((s) => [
    ...(s.transition === 'whip' || s.transition === 'zoom' ? [{from: Math.max(0, s.from - 4), name: (s.transition === 'whip' ? 'whoosh' : 'whoosh-soft') as Sfx, volume: undefined}] : []),
    ...(s.sfx ?? []).map((c) => ({from: s.from + Math.round(c.at * FPS), name: c.name, volume: c.volume})),
  ]);

  const lead = opts.lead ?? 0;
  const Component: React.FC<ReelProps> = ({showSceneIds = true, theme = defaultTheme, music, musicVolume, noFit}) => {
    const track = music ?? opts.music?.src;
    const vol = musicVolume ?? opts.music?.volume ?? 0.12;
    return (
    <ThemeProvider name={theme}>
      <Frame>
        {timed.map((s) => (
          <Sequence key={s.id} from={s.from} durationInFrames={s.d} name={`${s.id} ${KIND_LABEL[s.kind]}`}>
            <VoiceContext.Provider value={{src: opts.voice && s.voFrames ? staticFile(`${opts.voice.dir}/${s.id}.wav`) : undefined, offset: VO_LEAD}}>
            <Enter type={s.transition} drift={s.kind === 'V'} dur={s.d}>
              <Fit fit={noFit || s.kind !== 'V' ? null : opts.fit?.[s.id]}>
                {lead && s.kind === 'V' ? (
                  <Sequence from={-lead} name="lead">
                    {s.render(s.d)}
                  </Sequence>
                ) : (
                  s.render(s.d)
                )}
              </Fit>
            </Enter>
            {s.pip && s.kind === 'V' && <FaceBubble corner={s.pip} />}
            </VoiceContext.Provider>
            {showSceneIds && <SceneTag id={s.id} kind={KIND_LABEL[s.kind]} />}
          </Sequence>
        ))}
        <Grain />
        <Captions words={words} />
        {opts.voice &&
          timed.map((s) =>
            s.voFrames ? (
              <Sequence key={`vo-${s.id}`} from={s.from + VO_LEAD} durationInFrames={s.voFrames + 6} name={`vo ${s.id}`} layout="none">
                <Html5Audio src={staticFile(`${opts.voice!.dir}/${s.id}.wav`)} />
              </Sequence>
            ) : null,
          )}
        {cues.map((c, i) => (
          <Sequence key={`sfx-${i}`} from={c.from} durationInFrames={sec(2)} name={`sfx ${c.name}`} layout="none">
            <Html5Audio src={staticFile(`sfx/${c.name}.wav`)} volume={c.volume ?? SFX_VOLUME[c.name]} />
          </Sequence>
        ))}
        {track && (
          <Html5Audio
            src={staticFile(track)}
            loop
            volume={(f) => vol * duckAt(f) * interpolate(f, [0, 15, total - 30, total], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
          />
        )}
      </Frame>
    </ThemeProvider>
    );
  };
  // Scene timing (frames) for tools: Studio scene jumps, storyboards, single-scene renders.
  const sceneInfo: SceneInfo[] = timed.map((x) => ({id: x.id, kind: x.kind, from: x.from, dur: x.d, line: x.line, ...(x.pip ? {pip: x.pip} : {})}));
  return {Component, frames: total, defaultTheme, scenes: sceneInfo};
};
