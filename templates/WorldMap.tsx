import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import world from '../assets/maps/world.json';
import {fadeUp, progress} from './anim';
import {SAFE, kickerStyle, tone, useTheme, type Tone} from './theme';

// World map (Natural Earth, India point of view — India's official borders; built by scripts/build-maps.mjs).
// Equal Earth projection. Countries by ISO-3 code ("IND", "USA", "ARE") or name.

type Country = {name: string; d: string; cx: number; cy: number};
const MAP = world as unknown as {viewBox: string; width: number; height: number; countries: Record<string, Country>};

// Same projection as the build script (keep in sync).
const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, M = Math.sqrt(3) / 2;
const ee = (lon: number, lat: number) => {
  const l = (lon * Math.PI) / 180;
  const th = Math.asin(M * Math.sin((lat * Math.PI) / 180));
  const t2 = th * th, t6 = t2 * t2 * t2;
  return [(2 * Math.sqrt(3) * l * Math.cos(th)) / (3 * (9 * A4 * t6 * t2 + 7 * A3 * t6 + 3 * A2 * t2 + A1)), th * (A1 + A2 * t2 + t6 * (A3 + A4 * t2))];
};
const EX = ee(180, 0)[0];
const WS = MAP.width / (2 * EX);
const YTOP = ee(0, 84)[1];
export const projectWorld = (lat: number, lon: number) => {
  const [x, y] = ee(lon, lat);
  return {x: (x + EX) * WS, y: (YTOP - y) * WS};
};

const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, '');
const ALIAS: Record<string, string> = {us: 'USA', usa: 'USA', america: 'USA', unitedstates: 'USA', uk: 'GBR', britain: 'GBR', uae: 'ARE', dubai: 'ARE', russia: 'RUS', china: 'CHN', india: 'IND', southkorea: 'KOR', korea: 'KOR'};
export const countryCode = (s: string): string | undefined => {
  if (MAP.countries[s.toUpperCase()]) return s.toUpperCase();
  const n = norm(s);
  if (ALIAS[n]) return ALIAS[n];
  return Object.keys(MAP.countries).find((k) => norm(MAP.countries[k].name) === n);
};

export type WorldHighlight = {country: string; color?: Tone | string; at?: number; label?: string; value?: string};
export type WorldPin = {name: string; lat: number; lon: number; at?: number; color?: Tone | string; label?: string};
export type WorldArc = {from: string; to: string; at?: number; color?: Tone | string; label?: string};

type Props = {
  title?: string;
  headline?: string;
  highlight?: WorldHighlight[];
  pins?: WorldPin[];
  // Great-circle-ish curved routes between pins (by name): trade routes, expansion, data flows.
  arcs?: WorldArc[];
  // Zoom box in degrees: [west, south, east, north]. Default: whole world (which is tiny in 9:16).
  region?: [number, number, number, number];
  // Preset regions, used when `region` is not given.
  preset?: 'world' | 'asia' | 'india-middle-east' | 'india-us' | 'europe' | 'americas';
  width?: number;
  top?: number;
  delay?: number;
};

const PRESETS: Record<NonNullable<Props['preset']>, [number, number, number, number]> = {
  world: [-170, -56, 190, 80],
  asia: [40, -12, 150, 58],
  'india-middle-east': [30, 0, 100, 42],
  'india-us': [-130, 0, 100, 62],
  europe: [-15, 33, 45, 70],
  americas: [-130, -56, -30, 60],
};

// Countries lighting up, city pins and animated routes. "Indian company enters the US", export routes,
// global data centres. In 9:16 the full world is small, so zoom with `preset` / `region`.
export const WorldMap: React.FC<Props> = ({title, headline, highlight = [], pins = [], arcs = [], region, preset = 'world', width = 1000, top = SAFE.top + 140, delay = 4}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const appear = progress(frame, delay, 18);
  const [w, s, e, n] = region ?? PRESETS[preset];
  // Bounds in projected space (sample the box edges; Equal Earth bends meridians).
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i <= 8; i++) {
    for (const [lat, lon] of [[s, w + ((e - w) * i) / 8], [n, w + ((e - w) * i) / 8], [s + ((n - s) * i) / 8, w], [s + ((n - s) * i) / 8, e]]) {
      const p = projectWorld(lat, lon);
      x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y);
    }
  }
  const vb = [x0, y0, x1 - x0, y1 - y0];
  const height = Math.min(1060, width * (vb[3] / vb[2]));
  const unit = vb[2] / width;
  const land = t.dark ? t.panel2 : t.panel2;
  const stroke = t.hard ? t.text : t.dark ? '#ffffff22' : '#00000022';
  const hl = highlight.map((h, i) => ({...h, code: countryCode(h.country), at: h.at ?? delay + 14 + i * 8}));
  const pinsAt = pins.map((p, i) => ({...p, at: p.at ?? delay + 18 + i * 8, ...projectWorld(p.lat, p.lon)}));
  const byName = Object.fromEntries(pinsAt.map((p) => [p.name, p]));
  const screen = (x: number, y: number) => ({sx: ((x - vb[0]) / vb[2]) * width, sy: ((y - vb[1]) / vb[3]) * height});

  return (
    <AbsoluteFill style={{alignItems: 'center'}}>
      {title && <div style={{position: 'absolute', top: SAFE.top, ...kickerStyle(t), ...fadeUp(progress(frame, 0, 12))}}>{title}</div>}
      {headline && <div style={{position: 'absolute', top: SAFE.top + 50, fontFamily: t.display, fontWeight: t.displayWeight, fontSize: 60, color: t.text, textAlign: 'center', maxWidth: 936, ...fadeUp(progress(frame, 3, 12))}}>{headline}</div>}
      <div style={{position: 'absolute', top, width, height, overflow: 'hidden', borderRadius: Math.min(t.radius, 28), opacity: appear}}>
        <svg width={width} height={height} viewBox={vb.join(' ')} preserveAspectRatio="xMidYMid slice">
          {Object.entries(MAP.countries).map(([code, c]) => {
            const h = hl.find((x) => x.code === code);
            const p = h ? progress(frame, h.at!, 14) : 0;
            const col = h ? tone(t, h.color ?? 'accent') : land;
            return (
              <g key={code}>
                <path d={c.d} fill={land} stroke={stroke} strokeWidth={1.2 * unit} strokeLinejoin="round" />
                {p > 0 && <path d={c.d} fill={col} opacity={p * 0.92} style={{filter: t.glow ? `drop-shadow(0 0 ${10 * unit}px ${col})` : undefined}} />}
              </g>
            );
          })}
          {arcs.map((a, i) => {
            const A = byName[a.from];
            const B = byName[a.to];
            if (!A || !B) return null;
            const p = progress(frame, a.at ?? Math.max(A.at, B.at) + 6, 26);
            const dist = Math.hypot(B.x - A.x, B.y - A.y);
            const mx = (A.x + B.x) / 2;
            const my = (A.y + B.y) / 2 - dist * 0.28;
            const len = dist * 1.25;
            const c = tone(t, a.color ?? 'accent');
            // Travelling dot at the arc tip.
            const q = p;
            const tx = (1 - q) * (1 - q) * A.x + 2 * (1 - q) * q * mx + q * q * B.x;
            const ty = (1 - q) * (1 - q) * A.y + 2 * (1 - q) * q * my + q * q * B.y;
            return (
              <g key={i}>
                <path d={`M${A.x} ${A.y}Q${mx} ${my} ${B.x} ${B.y}`} fill="none" stroke={c} strokeWidth={5 * unit} strokeLinecap="round" strokeDasharray={`${len * p} ${len}`} style={{filter: t.glow ? `drop-shadow(0 0 ${8 * unit}px ${c})` : undefined}} />
                {p > 0 && p < 1 && <circle cx={tx} cy={ty} r={9 * unit} fill={c} />}
              </g>
            );
          })}
          {pinsAt.map((p) => {
            const q = progress(frame, p.at, 12);
            if (q <= 0) return null;
            const c = tone(t, p.color ?? 'bad');
            const ring = ((frame - p.at) % 40) / 40;
            return (
              <g key={p.name} transform={`translate(${p.x} ${p.y})`} opacity={q}>
                <circle r={12 * unit * (1 + ring * 2.2)} fill="none" stroke={c} strokeWidth={3 * unit} opacity={1 - ring} />
                <circle r={12 * unit} fill={c} stroke={t.hard ? t.text : '#fff'} strokeWidth={4 * unit} />
              </g>
            );
          })}
        </svg>
        {hl.map((h) => {
          const c = h.code ? MAP.countries[h.code] : undefined;
          if (!c || !h.label) return null;
          const {sx, sy} = screen(c.cx, c.cy);
          const p = progress(frame, h.at! + 6, 12);
          return (
            <div key={h.country} style={{position: 'absolute', left: sx, top: sy, transform: 'translate(-50%,-50%)', opacity: p, padding: '6px 14px', borderRadius: t.hard ? 2 : 10, background: t.dark ? '#000000aa' : '#ffffffdd', fontFamily: t.body, fontSize: 26, fontWeight: 800, color: t.text, whiteSpace: 'nowrap', border: t.hard ? `2px solid ${t.text}` : undefined}}>
              {h.label}
              {h.value && <span style={{marginLeft: 10, color: tone(t, h.color ?? 'accent')}}>{h.value}</span>}
            </div>
          );
        })}
        {pinsAt.map((p) => {
          const {sx, sy} = screen(p.x, p.y);
          const q = progress(frame, p.at + 4, 12);
          const right = sx < width * 0.62;
          return (
            <div key={p.name} style={{position: 'absolute', left: sx + (right ? 22 : -22), top: sy, transform: `translate(${right ? 0 : -100}%, -50%)`, opacity: q, whiteSpace: 'nowrap', fontFamily: t.body, fontSize: 28, fontWeight: 800, color: t.text, textShadow: t.dark ? '0 2px 10px #000' : '0 1px 6px #fff, 0 0 2px #fff'}}>
              {p.label ?? p.name}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
