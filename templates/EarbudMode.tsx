import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {Logo} from './Logo';
import {SAFE, kickerStyle, tone, useTheme, type Tone} from './theme';

type Props = {
  kicker?: string;
  // Optional real logo badge above the bud (logo library id).
  logo?: string;
  // Mode labels before / after the switch.
  from?: string;
  to?: string;
  // Frame the toggle flips. Before: music notes float out. After: speech waves come in and get amplified.
  switchAt: number;
  // Pills that pop in under the bud.
  chips?: {text: string; at: number; color?: Tone | string}[];
  stamp?: {text: string; at: number; color?: Tone | string};
  // If true, start already in the "to" mode (continue across scenes).
  settled?: boolean;
};

const W = 1080;
const CX = 540;
const CY = 390;
const NOTES = Array.from({length: 6}, (_, i) => ({dx: ((i * 137) % 260) - 130, ph: i * 13, s: 0.8 + (i % 3) * 0.2}));

// Hero: a generic (unbranded) wireless earbud with a mode toggle. Before the switch, music notes drift out;
// after it, incoming speech waves hit the bud and leave as bigger, brighter waves (amplification).
// Hearing features, audio launches, "your gadget can now do X".
export const EarbudMode: React.FC<Props> = ({kicker, logo, from = 'Music', to = 'Hearing Aid', switchAt, chips = [], stamp, settled}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const enter = progress(frame, 0, 18);
  const sw = settled ? 1 : progress(frame, switchAt, 14);
  const glow = t.accent;
  const shell = t.dark ? ['#F2F4F8', '#B9C0CC'] : ['#FFFFFF', '#D3D8E2'];
  const bob = Math.sin(frame / 22) * 8;

  // Incoming speech waves (left) and amplified waves (right) after the switch.
  const waves = [0, 1, 2, 3].map((k) => ((frame + k * 14) % 56) / 56);

  return (
    <AbsoluteFill>
      {kicker && (
        <div style={{position: 'absolute', top: SAFE.top + 10, width: '100%', textAlign: 'center', ...kickerStyle(t), ...fadeUp(enter)}}>{kicker}</div>
      )}
      {logo && (
        <div style={{position: 'absolute', top: SAFE.top + 70, width: '100%', display: 'flex', justifyContent: 'center', ...fadeUp(enter)}}>
          <Logo name={logo} height={56} />
        </div>
      )}
      <svg width={W} height={780} viewBox={`0 0 ${W} 780`} style={{position: 'absolute', top: SAFE.top + 40, opacity: enter}}>
        <defs>
          <linearGradient id="budShell" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor={shell[0]} />
            <stop offset="100%" stopColor={shell[1]} />
          </linearGradient>
          <radialGradient id="budGlow">
            <stop offset="0%" stopColor={glow} stopOpacity={0.5} />
            <stop offset="100%" stopColor={glow} stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle cx={CX} cy={CY} r={300} fill="url(#budGlow)" opacity={0.35 + sw * 0.5} />

        {/* Music notes drifting up (fade out on switch) */}
        {NOTES.map((n, i) => {
          const p = ((frame + n.ph * 4) % 70) / 70;
          return (
            <text key={i} x={CX + n.dx} y={CY - 160 - p * 220} fontSize={64 * n.s} fill={t.muted} opacity={(1 - sw) * Math.sin(p * Math.PI) * 0.9}
              textAnchor="middle" fontFamily="sans-serif">
              {i % 2 ? '♪' : '♫'}
            </text>
          );
        })}

        {/* Speech waves coming in from the left, louder waves leaving right */}
        {waves.map((p, k) => (
          <g key={k} opacity={sw}>
            <path d={`M ${120 + p * 200} ${CY - 70} q 26 70 0 140`} stroke={t.muted} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7 * (1 - p)} />
            <path d={`M ${720 + p * 240} ${CY - 90 - p * 40} q ${40 + p * 20} ${90 + p * 40} 0 ${180 + p * 80}`} stroke={glow} strokeWidth={9}
              fill="none" strokeLinecap="round" opacity={1 - p} />
          </g>
        ))}

        {/* Earbud: round head + ear tip + short stem */}
        <g transform={`translate(0 ${bob})`}>
          <ellipse cx={CX - 120} cy={CY} rx={62} ry={78} fill={t.dark ? '#5C6574' : '#AEB6C3'} />
          <ellipse cx={CX - 135} cy={CY} rx={34} ry={46} fill={t.dark ? '#2A303A' : '#7D8694'} />
          <ellipse cx={CX} cy={CY} rx={150} ry={150} fill="url(#budShell)" stroke={t.dark ? 'none' : '#C4CAD4'} strokeWidth={3} />
          <rect x={CX + 30} y={CY + 60} width={96} height={230} rx={48} fill="url(#budShell)" transform={`rotate(-18 ${CX + 78} ${CY + 60})`} />
          <circle cx={CX + 20} cy={CY - 10} r={70} fill={t.dark ? '#1E2430' : '#2B313B'} />
          <circle cx={CX + 20} cy={CY - 10} r={16 + sw * 6} fill={glow} opacity={0.4 + sw * 0.6} />
          <circle cx={CX + 20} cy={CY - 10} r={40 + sw * 10} fill="none" stroke={glow} strokeWidth={3} opacity={sw * 0.8} />
        </g>
      </svg>

      {/* Mode toggle */}
      <div style={{position: 'absolute', top: SAFE.top + 790, width: '100%', display: 'flex', justifyContent: 'center', ...fadeUp(progress(frame, 6, 14))}}>
        <div style={{position: 'relative', display: 'flex', background: t.panel, borderRadius: 999, padding: 8, border: `2px solid ${t.line}`}}>
          <div style={{position: 'absolute', top: 8, bottom: 8, left: 8, width: 300, borderRadius: 999, background: interpolate(sw, [0, 1], [0, 1]) > 0.5 ? glow : t.muted,
            transform: `translateX(${sw * 300}px)`}} />
          {[from, to].map((label, i) => {
            const on = i === 0 ? sw < 0.5 : sw >= 0.5;
            return (
              <div key={label} style={{position: 'relative', width: 300, textAlign: 'center', padding: '22px 0', fontFamily: t.body, fontWeight: 800, fontSize: 40,
                color: on ? t.onAccent : t.muted}}>
                {label}
              </div>
            );
          })}
        </div>
      </div>

      {/* Chips */}
      <div style={{position: 'absolute', top: SAFE.top + 935, width: '100%', display: 'flex', justifyContent: 'center', gap: 20, flexWrap: 'wrap', padding: '0 80px'}}>
        {chips.map((c) => {
          const p = progress(frame, c.at, 12);
          const col = tone(t, c.color ?? 'accent');
          return (
            <div key={c.text} style={{...fadeUp(p, 24), transform: `${fadeUp(p, 24).transform} scale(${0.85 + p * 0.15})`, padding: '14px 28px', borderRadius: 999,
              border: `3px solid ${col}`, color: col, fontFamily: t.body, fontWeight: 800, fontSize: 36, background: t.panel}}>
              {c.text}
            </div>
          );
        })}
      </div>

      {stamp && (() => {
        const p = progress(frame, stamp.at, 10);
        const col = tone(t, stamp.color ?? 'good');
        return (
          <div style={{position: 'absolute', top: SAFE.top + 140, right: 90, opacity: p, transform: `rotate(-10deg) scale(${interpolate(p, [0, 1], [1.8, 1])})`,
            border: `6px solid ${col}`, color: col, padding: '12px 26px', borderRadius: 14, fontFamily: t.display, fontWeight: 900, fontSize: 52, letterSpacing: 2,
            background: t.dark ? 'rgba(0,0,0,0.35)' : 'rgba(255,255,255,0.75)'}}>
            {stamp.text}
          </div>
        );
      })()}
    </AbsoluteFill>
  );
};
