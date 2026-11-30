import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {SAFE, headingStyle, kickerStyle, tone, useTheme, type Tone} from './theme';

// US tile-grid map (one equal square per state, 11×8 grid). Not a geographic outline,
// so every state is equally visible in 9:16 and nothing is redrawn. Codes are USPS (CA, TX, WI…).
// Good for "all 50 states", state-by-state law/rollout trackers, per-state counts.

const GRID: Record<string, [number, number]> = {
  AK: [0, 0], ME: [10, 0],
  VT: [9, 1], NH: [10, 1],
  WA: [0, 2], ID: [1, 2], MT: [2, 2], ND: [3, 2], MN: [4, 2], IL: [5, 2], WI: [6, 2], MI: [7, 2], NY: [8, 2], RI: [9, 2], MA: [10, 2],
  OR: [0, 3], NV: [1, 3], WY: [2, 3], SD: [3, 3], IA: [4, 3], IN: [5, 3], OH: [6, 3], PA: [7, 3], NJ: [8, 3], CT: [9, 3],
  CA: [0, 4], UT: [1, 4], CO: [2, 4], NE: [3, 4], MO: [4, 4], KY: [5, 4], WV: [6, 4], VA: [7, 4], MD: [8, 4], DE: [9, 4],
  AZ: [1, 5], NM: [2, 5], KS: [3, 5], AR: [4, 5], TN: [5, 5], NC: [6, 5], SC: [7, 5],
  OK: [3, 6], LA: [4, 6], MS: [5, 6], AL: [6, 6], GA: [7, 6],
  HI: [0, 7], TX: [3, 7], FL: [8, 7],
};
export const US_STATES = Object.keys(GRID);

export type TileLayer = {
  // 'all' = every state not in `hold`, swept in a diagonal wave (west → east).
  states: string[] | 'all';
  at: number;
  // Frames between tiles (default 1.1 for 'all', 5 for lists).
  stagger?: number;
  color?: Tone | string;
  // Frame this layer fades back to a tint (so a later layer stands out).
  dimAt?: number;
};

type Props = {
  kicker?: string;
  layers: TileLayer[];
  // States left out of 'all' layers (e.g. the last state, lit by its own layer).
  hold?: string[];
  // Big live count of lit tiles in `layer`, e.g. "49 / 50".
  counter?: {layer: number | number[]; label: string; total?: number};
  pulse?: {state: string; at: number; color?: Tone | string}[];
  stamp?: {text: string; at: number; color?: Tone | string};
  legend?: {text: string; color?: Tone | string; at: number}[];
  top?: number;
};

const COLS = 11;
const TILE = 78;
const GAP = 8;
const W = COLS * TILE + (COLS - 1) * GAP;

const alpha = (c: string, a: number) => (/^#[0-9a-f]{6}$/i.test(c) ? c + Math.round(a * 255).toString(16).padStart(2, '0') : c);

export const USTileMap: React.FC<Props> = ({kicker, layers, hold = [], counter, pulse = [], stamp, legend, top = 600}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const left = (1080 - W) / 2;

  // Order + start frame of each state per layer.
  const starts = layers.map((l) => {
    const list = l.states === 'all'
      ? US_STATES.filter((s) => !hold.includes(s)).sort((a, b) => GRID[a][0] + GRID[a][1] * 0.5 - (GRID[b][0] + GRID[b][1] * 0.5))
      : l.states;
    const step = l.stagger ?? (l.states === 'all' ? 1.1 : 5);
    const m = new Map<string, number>();
    list.forEach((s, i) => m.set(s, l.at + i * step));
    return m;
  });

  const ids = (l: number | number[]) => (Array.isArray(l) ? l : [l]);
  const lit = (l: number | number[]) => ids(l).reduce((n, li) => n + [...starts[li].values()].filter((f) => frame >= f + 3).length, 0);
  const lastStart = (l: number | number[]) => Math.max(...ids(l).flatMap((li) => [...starts[li].values()]));

  return (
    <AbsoluteFill>
      {kicker && <div style={{position: 'absolute', top: SAFE.top + 10, width: '100%', textAlign: 'center', ...fadeUp(progress(frame, 0, 12)), ...kickerStyle(t)}}>{kicker}</div>}

      {counter && (() => {
        const n = lit(counter.layer);
        const total = counter.total ?? 50;
        // Colour + pop once every tile in the counted layers is lit (e.g. "7 / 50" lands green).
        const size = ids(counter.layer).reduce((k, li) => k + starts[li].size, 0);
        const done = n >= size;
        const pop = done ? interpolate(frame - (lastStart(counter.layer) + 3), [0, 5, 12], [1.18, 1.18, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
        const c = tone(t, layers[ids(counter.layer)[0]].color ?? 'accent');
        return (
          <div style={{position: 'absolute', top: SAFE.top + (kicker ? 70 : 0), width: '100%', textAlign: 'center', ...fadeUp(progress(frame, 2, 12))}}>
            <div style={{...headingStyle(t, 200), lineHeight: 1, transform: `scale(${pop})`, color: done ? c : t.text, textShadow: t.glow && done ? `0 0 40px ${c}` : undefined}}>
              {n}<span style={{color: t.muted, fontSize: '0.45em'}}> / {total}</span>
            </div>
            <div style={{...kickerStyle(t), color: t.text, marginTop: 14}}>{counter.label}</div>
          </div>
        );
      })()}

      {legend && (
        <div style={{position: 'absolute', top: top - 100, width: '100%', display: 'flex', justifyContent: 'center', gap: 22}}>
          {legend.map((g) => {
            const c = tone(t, g.color ?? 'accent');
            return (
              <div key={g.text} style={{...fadeUp(progress(frame, g.at, 12), 20), display: 'flex', alignItems: 'center', gap: 14, fontFamily: t.body, fontWeight: 700, fontSize: 32, color: t.text}}>
                <div style={{width: 34, height: 34, borderRadius: Math.min(t.radius, 8), background: c, border: t.hard ? `3px solid ${t.line}` : undefined, boxShadow: t.glow ? `0 0 16px ${c}` : undefined}} />
                {g.text}
              </div>
            );
          })}
        </div>
      )}

      <div style={{position: 'absolute', left, top, width: W, height: 8 * TILE + 7 * GAP}}>
        {US_STATES.map((s) => {
          const [cx, cy] = GRID[s];
          // Topmost layer that has reached this tile.
          let li = -1;
          for (let i = layers.length - 1; i >= 0; i--) {
            const f = starts[i].get(s);
            if (f !== undefined && frame >= f) { li = i; break; }
          }
          const enter = progress(frame, 0, 10);
          let bg = t.dark ? t.panel2 : t.panel2;
          let fg = t.muted;
          let border = t.hard ? alpha(t.line, 0.35) : t.line;
          let scale = 0.9 + 0.1 * enter;
          let shadow: string | undefined;
          if (li >= 0) {
            const L = layers[li];
            const c = tone(t, L.color ?? 'accent');
            const f = starts[li].get(s)!;
            const p = progress(frame, f, 8);
            const dim = L.dimAt !== undefined ? progress(frame, L.dimAt, 12) : 0;
            const prevBg = bg;
            const full = dim > 0.5 ? alpha(c, t.dark ? 0.3 : 0.25) : c;
            bg = p > 0.35 ? full : prevBg;
            fg = dim > 0.5 ? t.text : t.onAccent;
            border = t.hard ? t.line : dim > 0.5 ? alpha(c, 0.5) : c;
            scale = interpolate(p, [0, 0.5, 1], [0.7, 1.12, 1]);
            if (dim <= 0.5) shadow = t.hard ? `4px 4px 0 ${t.line}` : t.glow ? `0 0 22px ${alpha(c, 0.7)}` : `0 8px 20px ${alpha(c, 0.35)}`;
          }
          return (
            <div
              key={s}
              style={{
                position: 'absolute', left: cx * (TILE + GAP), top: cy * (TILE + GAP), width: TILE, height: TILE,
                borderRadius: Math.min(t.radius, 14), background: bg, border: `${t.hard ? 3 : 2}px solid ${border}`, boxSizing: 'border-box',
                display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${scale})`, opacity: enter, boxShadow: shadow,
                fontFamily: t.mono, fontWeight: 800, fontSize: 28, color: fg,
              }}
            >
              {s}
            </div>
          );
        })}

        {pulse.map((pp) => {
          const [cx, cy] = GRID[pp.state];
          const c = tone(t, pp.color ?? 'accent');
          return [0, 14].map((off) => {
            const p = progress(frame, pp.at + off, 26);
            if (p <= 0 || p >= 1) return null;
            return (
              <div key={pp.state + off} style={{
                position: 'absolute', left: cx * (TILE + GAP) + TILE / 2, top: cy * (TILE + GAP) + TILE / 2, width: TILE, height: TILE,
                marginLeft: -TILE / 2, marginTop: -TILE / 2, borderRadius: '50%', border: `5px solid ${c}`,
                transform: `scale(${1 + p * 2.6})`, opacity: 1 - p,
              }} />
            );
          });
        })}
      </div>

      {stamp && (() => {
        const p = progress(frame, stamp.at, 8);
        const c = tone(t, stamp.color ?? 'accent');
        return (
          <div style={{position: 'absolute', top: top + 250, width: '100%', display: 'flex', justifyContent: 'center', opacity: p}}>
            <div style={{
              transform: `rotate(-6deg) scale(${interpolate(p, [0, 1], [1.8, 1])})`, padding: '14px 40px', border: `8px solid ${c}`, borderRadius: Math.min(t.radius, 16),
              background: t.dark ? alpha(t.bg, 0.85) : alpha(t.panel, 0.92), ...headingStyle(t, 110), color: c, lineHeight: 1,
              boxShadow: t.glow ? `0 0 40px ${alpha(c, 0.6)}` : t.hard ? `10px 10px 0 ${t.line}` : '0 20px 60px rgba(0,0,0,0.2)',
            }}>
              {stamp.text}
            </div>
          </div>
        );
      })()}
    </AbsoluteFill>
  );
};
