import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import globe from '../assets/maps/globe.json';
import {fadeUp, progress} from './anim';
import {SAFE, kickerStyle, tone, useTheme, type Tone} from './theme';
import {countryCode} from './WorldMap';

// 3D-looking globe (orthographic projection) for long-distance stories in 9:16: it starts on the first pin and
// turns to follow each route as it draws ("Indian company enters the US", export routes, undersea cables).
// Country shapes: Natural Earth, India point of view (official Indian borders); built by scripts/build-maps.mjs.

type GeoCountry = {name: string; rings: number[][]; lon: number; lat: number};
const GEO = globe as unknown as {countries: Record<string, GeoCountry>};

export type GlobeHighlight = {country: string; color?: Tone | string; at?: number; label?: string};
export type GlobePin = {name: string; lat: number; lon: number; at?: number; color?: Tone | string; label?: string};
export type GlobeArc = {from: string; to: string; at?: number; color?: Tone | string; frames?: number};

type Props = {
  title?: string;
  headline?: string;
  highlight?: GlobeHighlight[];
  pins?: GlobePin[];
  arcs?: GlobeArc[];
  // Fixed view centre [lat, lon]; by default the camera follows the pins/arcs.
  center?: [number, number];
  // Slow idle spin in degrees per second (0 = none).
  spin?: number;
  size?: number;
  top?: number;
  delay?: number;
};

const rad = Math.PI / 180;
type V3 = [number, number, number];
const toV = (lat: number, lon: number): V3 => [Math.cos(lat * rad) * Math.cos(lon * rad), Math.cos(lat * rad) * Math.sin(lon * rad), Math.sin(lat * rad)];
const toLL = ([x, y, z]: V3): [number, number] => [Math.atan2(z, Math.hypot(x, y)) / rad, Math.atan2(y, x) / rad];
// Spherical interpolation between two lat/lon points.
const slerp = (a: [number, number], b: [number, number], f: number): [number, number] => {
  const A = toV(...a);
  const B = toV(...b);
  const d = Math.acos(Math.min(1, Math.max(-1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2])));
  if (d < 1e-6) return a;
  const s = Math.sin(d);
  const ka = Math.sin((1 - f) * d) / s;
  const kb = Math.sin(f * d) / s;
  return toLL([A[0] * ka + B[0] * kb, A[1] * ka + B[1] * kb, A[2] * ka + B[2] * kb]);
};

export const Globe: React.FC<Props> = ({title, headline, highlight = [], pins = [], arcs = [], center, spin = 0, size = 900, top = SAFE.top + 150, delay = 4}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const R = size / 2 - 20;
  const C = size / 2;
  const appear = progress(frame, delay, 20);

  const pinsAt = pins.map((p, i) => ({...p, at: p.at ?? delay + 12 + i * 10}));
  const byName = Object.fromEntries(pinsAt.map((p) => [p.name, p]));
  const arcsAt = arcs.map((a, i) => {
    const A = byName[a.from];
    const B = byName[a.to];
    const at = a.at ?? (A && B ? Math.max(A.at, B.at) + 10 : delay + 20) + i * 50;
    return {...a, A, B, at, len: a.frames ?? 60};
  });

  // Camera: fixed, or follow the arcs (start on the first pin, track each arc tip, settle on its end).
  let view: [number, number] = center ?? (pinsAt[0] ? [pinsAt[0].lat, pinsAt[0].lon] : [20, 78]);
  if (!center) {
    for (const a of arcsAt) {
      if (!a.A || !a.B) continue;
      const f = interpolate(frame, [a.at, a.at + a.len + 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
      if (frame >= a.at) view = slerp([a.A.lat, a.A.lon], [a.B.lat, a.B.lon], f);
    }
  }
  const lat0 = Math.max(-50, Math.min(50, view[0] * 0.7)) * rad; // keep a slight tilt, never look straight down a pole
  const lon0 = (view[1] + (spin * frame) / 30) * rad;
  const sl0 = Math.sin(lat0);
  const cl0 = Math.cos(lat0);

  // Orthographic projection; points behind the globe are pushed onto the horizon so filled shapes stay closed.
  const proj = (lat: number, lon: number, lift = 0) => {
    const p = lat * rad;
    const l = lon * rad - lon0;
    const cp = Math.cos(p);
    let x = cp * Math.sin(l);
    let y = cl0 * Math.sin(p) - sl0 * cp * Math.cos(l);
    const front = sl0 * Math.sin(p) + cl0 * cp * Math.cos(l);
    const k = 1 + lift;
    if (front < 0 && lift === 0) {
      const n = Math.hypot(x, y) || 1;
      x /= n;
      y /= n;
    }
    return {x: C + R * x * k, y: C - R * y * k, front};
  };
  const ringPath = (r: number[]) => {
    let d = '';
    let any = false;
    for (let i = 0; i < r.length; i += 2) {
      const q = proj(r[i + 1], r[i]);
      if (q.front > 0) any = true;
      d += `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
    }
    return any ? d + 'Z' : '';
  };

  const hl = highlight.map((h, i) => ({...h, code: countryCode(h.country), at: h.at ?? delay + 10 + i * 8}));
  const land = t.dark ? '#2A3242' : '#CBD5E1';
  const ocean = t.dark ? '#0B1220' : '#EAF2FB';
  const accent = tone(t, 'accent');

  // Graticule: meridians every 30°, parallels every 30°.
  const grat: string[] = [];
  for (let lon = -180; lon < 180; lon += 30) {
    let d = '';
    let pen = false;
    for (let lat = -80; lat <= 80; lat += 4) {
      const q = proj(lat, lon);
      if (q.front > 0) {
        d += `${pen ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
        pen = true;
      } else pen = false;
    }
    grat.push(d);
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    let d = '';
    let pen = false;
    for (let lon = -180; lon <= 180; lon += 4) {
      const q = proj(lat, lon);
      if (q.front > 0) {
        d += `${pen ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
        pen = true;
      } else pen = false;
    }
    grat.push(d);
  }

  return (
    <AbsoluteFill style={{alignItems: 'center'}}>
      {title && <div style={{position: 'absolute', top: SAFE.top, ...kickerStyle(t), ...fadeUp(progress(frame, 0, 12))}}>{title}</div>}
      {headline && <div style={{position: 'absolute', top: SAFE.top + 50, fontFamily: t.display, fontWeight: t.displayWeight, fontSize: 60, color: t.text, textAlign: 'center', maxWidth: 936, ...fadeUp(progress(frame, 3, 12))}}>{headline}</div>}
      <div style={{position: 'absolute', top, width: size, height: size, opacity: appear, transform: `scale(${0.9 + 0.1 * appear})`}}>
        <svg width={size} height={size} style={{overflow: 'visible'}}>
          <defs>
            <radialGradient id="gl-ocean" cx="40%" cy="35%" r="70%">
              <stop offset="0%" stopColor={t.dark ? '#16233A' : '#FFFFFF'} />
              <stop offset="100%" stopColor={ocean} />
            </radialGradient>
            <radialGradient id="gl-shade" cx="35%" cy="30%" r="75%">
              <stop offset="55%" stopColor="#000" stopOpacity={0} />
              <stop offset="100%" stopColor="#000" stopOpacity={t.dark ? 0.55 : 0.18} />
            </radialGradient>
            <clipPath id="gl-disc"><circle cx={C} cy={C} r={R} /></clipPath>
          </defs>
          {/* Atmosphere */}
          <circle cx={C} cy={C} r={R + 14} fill="none" stroke={accent} strokeOpacity={t.dark ? 0.25 : 0.18} strokeWidth={16} style={{filter: `blur(8px)`}} />
          <circle cx={C} cy={C} r={R} fill="url(#gl-ocean)" stroke={t.hard ? t.text : 'none'} strokeWidth={5} />
          <g clipPath="url(#gl-disc)">
            {grat.map((d, i) => <path key={i} d={d} fill="none" stroke={t.dark ? '#ffffff12' : '#0000000f'} strokeWidth={1.5} />)}
            {Object.entries(GEO.countries).map(([code, c]) => {
              const d = c.rings.map(ringPath).join('');
              if (!d) return null;
              const h = hl.find((x) => x.code === code);
              const p = h ? progress(frame, h.at!, 14) : 0;
              const col = h ? tone(t, h.color ?? 'accent') : land;
              return (
                <g key={code}>
                  <path d={d} fill={land} stroke={t.dark ? '#0B1220' : '#F8FAFC'} strokeWidth={1.2} strokeLinejoin="round" />
                  {p > 0 && <path d={d} fill={col} opacity={p} />}
                </g>
              );
            })}
            <circle cx={C} cy={C} r={R} fill="url(#gl-shade)" />
          </g>

          {arcsAt.map((a, i) => {
            if (!a.A || !a.B) return null;
            const p = interpolate(frame, [a.at, a.at + a.len], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
            if (p <= 0) return null;
            const c = tone(t, a.color ?? 'accent');
            const N = 60;
            let d = '';
            let pen = false;
            let tip = {x: 0, y: 0, front: -1};
            for (let k = 0; k <= Math.round(N * p); k++) {
              const s = k / N;
              const [la, lo] = slerp([a.A.lat, a.A.lon], [a.B.lat, a.B.lon], s);
              const q = proj(la, lo, 0.12 * Math.sin(Math.PI * s));
              tip = q;
              if (q.front > 0) {
                d += `${pen ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
                pen = true;
              } else pen = false;
            }
            return (
              <g key={i}>
                <path d={d} fill="none" stroke={c} strokeWidth={7} strokeLinecap="round" style={{filter: t.glow ? `drop-shadow(0 0 10px ${c})` : undefined}} />
                {p < 1 && tip.front > 0 && <circle cx={tip.x} cy={tip.y} r={11} fill="#fff" stroke={c} strokeWidth={5} />}
              </g>
            );
          })}

          {pinsAt.map((p) => {
            const q = proj(p.lat, p.lon);
            const s = progress(frame, p.at, 12);
            if (s <= 0 || q.front <= 0.05) return null;
            const c = tone(t, p.color ?? 'bad');
            const ring = ((frame - p.at) % 40) / 40;
            return (
              <g key={p.name} opacity={s * Math.min(1, q.front * 4)}>
                <circle cx={q.x} cy={q.y} r={13 * (1 + ring * 2.2)} fill="none" stroke={c} strokeWidth={3} opacity={1 - ring} />
                <circle cx={q.x} cy={q.y} r={13} fill={c} stroke={t.hard ? t.text : '#fff'} strokeWidth={4} />
              </g>
            );
          })}
        </svg>
        {pinsAt.map((p) => {
          const q = proj(p.lat, p.lon);
          const s = progress(frame, p.at + 4, 12);
          if (q.front <= 0.15) return null;
          const right = q.x < size * 0.6;
          return (
            <div key={p.name} style={{position: 'absolute', left: q.x + (right ? 24 : -24), top: q.y, transform: `translate(${right ? 0 : -100}%, -50%)`, opacity: s * Math.min(1, (q.front - 0.15) * 4), whiteSpace: 'nowrap', padding: '6px 14px', borderRadius: t.hard ? 2 : 10, background: t.dark ? '#000000b0' : '#ffffffe6', fontFamily: t.body, fontSize: 30, fontWeight: 800, color: t.text, border: t.hard ? `2px solid ${t.text}` : undefined}}>
              {p.label ?? p.name}
            </div>
          );
        })}
        {hl.map((h) => {
          const c = h.code ? GEO.countries[h.code] : undefined;
          if (!c || !h.label) return null;
          const q = proj(c.lat, c.lon);
          if (q.front <= 0.2) return null;
          const p = progress(frame, h.at! + 6, 12);
          return (
            <div key={h.country} style={{position: 'absolute', left: q.x, top: q.y, transform: 'translate(-50%,-50%)', opacity: p * Math.min(1, (q.front - 0.2) * 4), fontFamily: t.display, fontWeight: 900, fontSize: 34, color: '#fff', textShadow: '0 2px 12px rgba(0,0,0,0.7)', letterSpacing: 1, textTransform: 'uppercase'}}>
              {h.label}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
