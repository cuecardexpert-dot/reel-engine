import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import india from '../assets/maps/india.json';
import {fadeUp, progress} from './anim';
import {SAFE, kickerStyle, tone, useTheme, type Tone} from './theme';

// Official Indian boundaries (Natural Earth, India point of view; built by scripts/build-maps.mjs).
// J&K includes PoK; Ladakh is drawn as the official outline minus every other state inside the Kashmir box,
// so it includes Gilgit-Baltistan, Aksai Chin, Siachen and Shaksgam. Never crop or redraw the outline.

type StateData = {name: string; type: string; d: string; cx: number; cy: number};
const MAP = india as unknown as {
  viewBox: string; width: number; height: number; outline: string;
  projection: {lon0: number; lat1: number; k: number; scale: number};
  kashmirBox: {x: number; y: number; w: number; h: number};
  states: Record<string, StateData>;
};

const norm = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z]/g, '');
// Accepts "Assam", "IN-AS", "AS", "Tamil Nadu", "J&K", "Delhi".
const ALIASES: Record<string, string> = {jandk: 'IN-JK', jk: 'IN-JK', jammukashmir: 'IN-JK', nct: 'IN-DL', newdelhi: 'IN-DL', orissa: 'IN-OR', pondicherry: 'IN-PY', uttaranchal: 'IN-UT', andaman: 'IN-AN'};
export const stateCode = (s: string): string | undefined => {
  if (MAP.states[s]) return s;
  if (MAP.states[`IN-${s.toUpperCase()}`]) return `IN-${s.toUpperCase()}`;
  const n = norm(s);
  if (ALIASES[n]) return ALIASES[n];
  return Object.keys(MAP.states).find((k) => norm(MAP.states[k].name) === n || norm(MAP.states[k].name).startsWith(n));
};
export const projectIndia = (lat: number, lon: number) => {
  const p = MAP.projection;
  return {x: (lon - p.lon0) * p.k * p.scale, y: (p.lat1 - lat) * p.scale};
};

export type MapHighlight = {state: string; color?: Tone | string; at?: number; label?: string; value?: string};
export type MapPin = {name: string; lat: number; lon: number; at?: number; color?: Tone | string; label?: string; big?: boolean};
export type MapArc = {from: string; to: string; at?: number; color?: Tone | string};

type Props = {
  title?: string;
  headline?: string;
  highlight?: MapHighlight[];
  pins?: MapPin[];
  // Curved links between pins (by pin name): supply routes, expansion.
  arcs?: MapArc[];
  // Zoom to a state/region: a state name or a list of them (fits their bounds). Default: all India.
  focus?: string | string[];
  // Map width on screen.
  width?: number;
  top?: number;
  delay?: number;
  // Label highlighted states with their names.
  labels?: boolean;
};

const boundsOf = (codes: string[]) => {
  // Rough bounds from each state's path numbers (cheap; good enough for framing).
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const c of codes) {
    const nums = MAP.states[c]?.d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
    for (let i = 0; i + 1 < nums.length; i += 2) {
      x0 = Math.min(x0, nums[i]); x1 = Math.max(x1, nums[i]);
      y0 = Math.min(y0, nums[i + 1]); y1 = Math.max(y1, nums[i + 1]);
    }
  }
  return {x0, y0, x1, y1};
};

// India with states lighting up, city pins dropping in and arcs between them.
// New plants (Sun Pharma in Assam), quick-commerce cities, state-wise data, policy rollouts.
export const IndiaMap: React.FC<Props> = ({title, headline, highlight = [], pins = [], arcs = [], focus, width = 900, top = SAFE.top + 30, delay = 4, labels = true}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const appear = progress(frame, delay, 18);
  const hl = highlight.map((h, i) => ({...h, code: stateCode(h.state), at: h.at ?? delay + 14 + i * 8}));
  const pinsAt = pins.map((p, i) => ({...p, at: p.at ?? delay + 20 + i * 8, ...projectIndia(p.lat, p.lon)}));
  const byName = Object.fromEntries(pinsAt.map((p) => [p.name, p]));

  // Framing: full country, or zoom to the focus states with padding.
  const focusCodes = (Array.isArray(focus) ? focus : focus ? [focus] : []).map(stateCode).filter(Boolean) as string[];
  const b = focusCodes.length ? boundsOf(focusCodes) : {x0: 0, y0: 0, x1: MAP.width, y1: MAP.height};
  const pad = focusCodes.length ? 0.35 * Math.max(b.x1 - b.x0, b.y1 - b.y0) : 20;
  const vw = b.x1 - b.x0 + pad * 2;
  const vh = b.y1 - b.y0 + pad * 2;
  const zoomIn = progress(frame, delay, 30);
  const vb = focusCodes.length
    ? [b.x0 - pad, b.y0 - pad, vw, vh].map((v, i) => [0, 0, MAP.width, MAP.height][i] + (v - [0, 0, MAP.width, MAP.height][i]) * zoomIn)
    : [-20, -20, MAP.width + 40, MAP.height + 40];
  const unit = vb[2] / width; // viewBox units per screen px (keeps strokes/text a constant on-screen size)
  const height = width * (vb[3] / vb[2]);

  const land = t.dark ? t.panel2 : t.panel;
  const stroke = t.hard ? t.text : t.dark ? '#ffffff2a' : '#0000002a';
  const others = Object.keys(MAP.states).filter((k) => k !== 'IN-LA');
  const {x, y, w, h} = MAP.kashmirBox;

  const placed: {x: number; y: number}[] = [];
  const fillFor = (code: string) => {
    const h = hl.find((x) => x.code === code);
    if (!h) return {fill: land, on: 0, c: land};
    const p = progress(frame, h.at!, 14);
    const c = tone(t, h.color ?? 'accent');
    return {fill: c, on: p, c};
  };

  return (
    <AbsoluteFill style={{alignItems: 'center'}}>
      {title && <div style={{position: 'absolute', top: SAFE.top, ...kickerStyle(t), ...fadeUp(progress(frame, 0, 12))}}>{title}</div>}
      {headline && <div style={{position: 'absolute', top: SAFE.top + 50, fontFamily: t.display, fontWeight: t.displayWeight, fontSize: 60, color: t.text, textAlign: 'center', maxWidth: 936, ...fadeUp(progress(frame, 3, 12))}}>{headline}</div>}
      <svg width={width} height={height} viewBox={vb.join(' ')} style={{position: 'absolute', top: top + (headline ? 120 : title ? 40 : 0), opacity: appear, overflow: 'visible'}}>
        <defs>
          <clipPath id="im-kashmir"><rect x={x} y={y} width={w} height={h} /></clipPath>
          <mask id="im-ladakh" maskUnits="userSpaceOnUse" x={x} y={y} width={w} height={h}>
            <rect x={x} y={y} width={w} height={h} fill="#fff" />
            {others.map((k) => <path key={k} d={MAP.states[k].d} fill="#000" />)}
          </mask>
        </defs>
        {/* Official outline: base land + soft shadow. */}
        <path d={MAP.outline} fill={land} stroke={t.hard ? t.text : 'none'} strokeWidth={4 * unit} transform={t.hard ? `translate(${8 * unit} ${8 * unit})` : undefined} opacity={t.hard ? 1 : 0} />
        <path d={MAP.outline} fill={land} style={{filter: t.hard ? undefined : `drop-shadow(0 ${14 * unit}px ${24 * unit}px rgba(0,0,0,${t.dark ? 0.5 : 0.12}))`}} />
        {Object.entries(MAP.states).map(([code, s]) => {
          const f = fillFor(code);
          return (
            <g key={code}>
              <path d={s.d} fill={land} stroke={stroke} strokeWidth={1.6 * unit} strokeLinejoin="round" />
              {f.on > 0 && <path d={s.d} fill={f.c} opacity={f.on * 0.92} style={{filter: t.glow ? `drop-shadow(0 0 ${12 * unit}px ${f.c})` : undefined}} />}
            </g>
          );
        })}
        {/* Ladakh per the official map (fills Gilgit-Baltistan, Aksai Chin, Siachen, Shaksgam). */}
        {(() => {
          const f = fillFor('IN-LA');
          return (
            <g clipPath="url(#im-kashmir)">
              <path d={MAP.outline} mask="url(#im-ladakh)" fill={f.on > 0 ? f.c : land} opacity={f.on > 0 ? 0.3 + 0.62 * f.on : 1} />
            </g>
          );
        })()}
        <path d={MAP.outline} fill="none" stroke={t.hard ? t.text : t.dark ? '#ffffff55' : '#00000044'} strokeWidth={(t.hard ? 4 : 2.4) * unit} strokeLinejoin="round" />

        {arcs.map((a, i) => {
          const A = byName[a.from];
          const B = byName[a.to];
          if (!A || !B) return null;
          const p = progress(frame, a.at ?? Math.max(A.at, B.at) + 6, 22);
          const mx = (A.x + B.x) / 2;
          const my = (A.y + B.y) / 2 - Math.hypot(B.x - A.x, B.y - A.y) * 0.3;
          const len = Math.hypot(B.x - A.x, B.y - A.y) * 1.25;
          const c = tone(t, a.color ?? 'accent');
          return <path key={i} d={`M${A.x} ${A.y}Q${mx} ${my} ${B.x} ${B.y}`} fill="none" stroke={c} strokeWidth={5 * unit} strokeLinecap="round" strokeDasharray={`${len * p} ${len}`} />;
        })}

        {pinsAt.map((p) => {
          const q = progress(frame, p.at, 12);
          if (q <= 0) return null;
          const c = tone(t, p.color ?? 'bad');
          const r = (p.big ? 16 : 11) * unit;
          const ring = ((frame - p.at) % 40) / 40;
          return (
            <g key={p.name} transform={`translate(${p.x} ${p.y - (1 - q) * 40 * unit})`} opacity={q}>
              <circle r={r * (1 + ring * 2.4)} fill="none" stroke={c} strokeWidth={3 * unit} opacity={1 - ring} />
              <circle r={r} fill={c} stroke={t.hard ? t.text : '#fff'} strokeWidth={4 * unit} />
            </g>
          );
        })}
      </svg>

      {/* Labels in screen space so text stays crisp and readable at any zoom. */}
      <div style={{position: 'absolute', top: top + (headline ? 120 : title ? 40 : 0), width, height, pointerEvents: 'none'}}>
        {labels &&
          hl.map((h, hi) => {
            const s = h.code ? MAP.states[h.code] : undefined;
            if (!s) return null;
            const p = progress(frame, h.at! + 6, 12);
            const sx = ((s.cx - vb[0]) / vb[2]) * width;
            let sy = ((s.cy - vb[1]) / vb[3]) * height;
            // Keep clear of pin labels: drop below any pin that sits on the state label.
            for (const p of pinsAt) {
              const px = ((p.x - vb[0]) / vb[2]) * width;
              const py = ((p.y - vb[1]) / vb[3]) * height;
              if (Math.abs(px - sx) < 200 && Math.abs(py - sy) < 46) sy = py + 58;
            }
            // ...and clear of earlier state labels.
            for (const prev of placed) if (Math.abs(prev.x - sx) < 260 && Math.abs(prev.y - sy) < 48) sy = prev.y + 52;
            placed[hi] = {x: sx, y: sy};
            return (
              <div key={h.state} style={{position: 'absolute', left: sx, top: sy, transform: `translate(-50%, -50%) scale(${0.8 + 0.2 * p})`, opacity: p, textAlign: 'center', whiteSpace: 'nowrap'}}>
                <div style={{padding: '6px 14px', borderRadius: t.hard ? 2 : 10, background: t.dark ? '#000000aa' : '#ffffffdd', fontFamily: t.body, fontSize: 26, fontWeight: 800, color: t.text, border: t.hard ? `2px solid ${t.text}` : undefined}}>
                  {h.label ?? s.name}
                  {h.value && <span style={{marginLeft: 10, color: tone(t, h.color ?? 'accent')}}>{h.value}</span>}
                </div>
              </div>
            );
          })}
        {pinsAt.map((p) => {
          const q = progress(frame, p.at + 4, 12);
          const sx = ((p.x - vb[0]) / vb[2]) * width;
          const sy = ((p.y - vb[1]) / vb[3]) * height;
          const right = sx < width * 0.62;
          return (
            <div key={p.name} style={{position: 'absolute', left: sx + (right ? 22 : -22), top: sy, transform: `translate(${right ? 0 : -100}%, -50%)`, opacity: q, whiteSpace: 'nowrap', fontFamily: t.body, fontSize: p.big ? 32 : 26, fontWeight: 800, color: t.text, textShadow: t.dark ? '0 2px 10px #000' : '0 1px 6px #fff, 0 0 2px #fff'}}>
              {p.label ?? p.name}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
