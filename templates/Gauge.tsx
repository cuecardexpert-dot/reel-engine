import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {SAFE, headingStyle, kickerStyle, tone, useTheme, type Tone} from './theme';

type Band = {from: number; to: number; color: Tone | string; label?: string};
type Step = {value: number; label: string; at: number};

type Props = {
  title?: string;
  min: number;
  max: number;
  bands: Band[];
  marks?: {value: number; label: string}[];
  // Needle positions over time: sweeps to each value at its frame.
  steps: Step[];
  suffix?: string;
  decimals?: number;
};

const CX = 540;
const CY = 640;
const R = 380;

// Semicircular meter (inflation vs target band, utilisation, scores…). The needle moves through `steps`.
export const Gauge: React.FC<Props> = ({title, min, max, bands, marks = [], steps, suffix = '%', decimals = 2}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const angle = (v: number) => Math.PI * (1 - (Math.min(max, Math.max(min, v)) - min) / (max - min)); // left = min, right = max
  const pt = (v: number, r: number) => [CX + r * Math.cos(angle(v)), CY - r * Math.sin(angle(v))];
  const arc = (a: number, b: number, r: number) => {
    const [x1, y1] = pt(a, r);
    const [x2, y2] = pt(b, r);
    return `M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}`;
  };

  // Current needle value: ease from the previous step to the next at each step's frame.
  // The needle springs slightly past its target; the readout eases without overshoot so it never shows a wrong number.
  let value = min;
  let readout = min;
  let active: Step | undefined;
  for (const s of steps) {
    const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
    const p = interpolate(frame, [s.at, s.at + 24], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.3))});
    const q = interpolate(frame, [s.at, s.at + 24], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
    if (frame >= s.at) active = s;
    value = value + (s.value - value) * p;
    readout = readout + (s.value - readout) * q;
  }
  const band = bands.find((b) => value >= b.from && value <= b.to);
  const needleColor = tone(t, band?.color ?? 'accent');
  const [nx, ny] = pt(value, R - 70);
  const appear = progress(frame, 0, 14);

  return (
    <AbsoluteFill style={{alignItems: 'center'}}>
      {title && <div style={{position: 'absolute', top: SAFE.top + 20, ...kickerStyle(t), ...fadeUp(appear)}}>{title}</div>}
      {/* Band legend (labels on the arc collide with its ends and the frame edge). */}
      <div style={{position: 'absolute', top: SAFE.top + 80, display: 'flex', gap: 28, ...fadeUp(appear)}}>
        {bands
          .filter((b) => b.label)
          .map((b) => (
            <div key={b.from} style={{display: 'flex', alignItems: 'center', gap: 10, fontFamily: t.body, fontSize: 26, fontWeight: 700, color: t.text}}>
              <span style={{width: 18, height: 18, borderRadius: 5, background: tone(t, b.color)}} />
              {b.label}
            </div>
          ))}
      </div>
      <svg width={1080} height={900} viewBox="0 0 1080 900" style={{position: 'absolute', top: SAFE.top + 60, opacity: appear}}>
        <path d={arc(min, max, R)} fill="none" stroke={t.dark ? '#ffffff14' : '#00000010'} strokeWidth={70} />
        {bands.map((b) => (
          <path key={b.from} d={arc(b.from, b.to, R)} fill="none" stroke={tone(t, b.color)} strokeWidth={70} opacity={0.85} />
        ))}
        {[min, ...bands.map((b) => b.to)].map((v) => {
          const [x, y] = pt(v, R - 62);
          return (
            <text key={`t${v}`} x={x} y={y + 10} textAnchor="middle" fill={t.muted} fontFamily={t.mono} fontSize={26} fontWeight={700}>
              {v}
            </text>
          );
        })}
        {marks.map((m) => {
          const [x1, y1] = pt(m.value, R + 40);
          const [x2, y2] = pt(m.value, R - 40);
          const [lx, ly] = pt(m.value, R - 110);
          return (
            <g key={m.label}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={t.text} strokeWidth={6} strokeLinecap="round" />
              <text x={lx} y={ly} textAnchor="middle" fill={t.text} fontFamily={t.body} fontSize={28} fontWeight={800}>
                {m.label}
              </text>
            </g>
          );
        })}
        <line x1={CX} y1={CY} x2={nx} y2={ny} stroke={needleColor} strokeWidth={14} strokeLinecap="round" />
        <circle cx={CX} cy={CY} r={30} fill={needleColor} />
        <circle cx={CX} cy={CY} r={12} fill={t.bg} />
      </svg>
      <div style={{position: 'absolute', top: SAFE.top + 60 + CY + 70, textAlign: 'center', ...fadeUp(appear)}}>
        <div style={{...headingStyle(t, 150), color: needleColor, lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>
          {readout.toFixed(decimals)}
          {suffix}
        </div>
        {active && <div style={{fontFamily: t.body, fontSize: 36, fontWeight: 700, color: t.text, marginTop: 6}}>{active.label}</div>}
      </div>
    </AbsoluteFill>
  );
};
