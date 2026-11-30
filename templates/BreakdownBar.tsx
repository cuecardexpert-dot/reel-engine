import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {SAFE, headingStyle, kickerStyle, tone, useTheme, type Tone} from './theme';

export type Segment = {
  label: string;
  value: number;
  display: string;
  sub?: string;
  color?: Tone | string;
  // Frame the segment lights up (negative = already lit, to continue across scenes).
  at: number;
  // Hatched + stamped as conditional from this frame.
  conditionalAt?: number;
};

type Props = {
  title?: string;
  total: string;
  segments: Segment[];
  stamp?: string;
};

const BAR_W = 1080 - SAFE.side * 2;

// One total split into proportional parts (committed vs conditional, revenue mix...).
export const BreakdownBar: React.FC<Props> = ({title, total, segments, stamp = 'CONDITIONAL'}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const sum = segments.reduce((a, s) => a + s.value, 0);
  const grow = progress(frame, -20, 18);
  let x = 0;
  return (
    <AbsoluteFill style={{paddingTop: SAFE.top + 30, paddingLeft: SAFE.side}}>
      {title && <div style={{...kickerStyle(t), ...fadeUp(progress(frame, 0, 10))}}>{title}</div>}
      <div style={{...headingStyle(t, 110), color: t.text, marginTop: 10, letterSpacing: -2}}>{total}</div>
      <div style={{position: 'relative', width: BAR_W, height: 120, marginTop: 30, borderRadius: Math.min(t.radius, 20), overflow: 'hidden', background: t.panel2, border: `2px solid ${t.line}`}}>
        {segments.map((s, i) => {
          const w = (s.value / sum) * BAR_W * grow;
          const left = x;
          x += w;
          const on = progress(frame, s.at, 10);
          const cond = s.conditionalAt !== undefined ? progress(frame, s.conditionalAt, 10) : 0;
          const c = tone(t, s.color ?? 'accent');
          return (
            <div
              key={i}
              style={{
                position: 'absolute', left, top: 0, width: w, height: '100%',
                background: cond > 0
                  ? `repeating-linear-gradient(-45deg, ${c}55 0 14px, transparent 14px 28px)`
                  : on > 0 ? c : t.dark ? '#232A36' : '#E5E7EB',
                opacity: cond > 0 ? 0.6 + 0.4 * cond : 0.35 + 0.65 * on,
                borderLeft: i > 0 ? `4px solid ${t.bg}` : undefined,
                boxShadow: on > 0.5 && !cond && t.glow ? `0 0 40px ${c}` : undefined,
              }}
            />
          );
        })}
      </div>
      <div style={{marginTop: 46, width: BAR_W}}>
        {segments.map((s, i) => {
          const on = progress(frame, s.at, 12);
          const cond = s.conditionalAt !== undefined ? progress(frame, s.conditionalAt, 8) : 0;
          const c = tone(t, s.color ?? 'accent');
          return (
            <div
              key={i}
              style={{
                ...t.card, ...fadeUp(on, 30), position: 'relative', display: 'flex', alignItems: 'center', gap: 28,
                padding: '26px 32px', marginBottom: 22, borderRadius: Math.min(t.radius, 24),
                borderLeft: `10px solid ${c}`, opacity: on > 0 ? 0.35 + 0.65 * on : 0.35,
              }}
            >
              <div style={{...headingStyle(t, 58), color: c, minWidth: 340, whiteSpace: 'nowrap'}}>{s.display}</div>
              <div>
                <div style={{fontFamily: t.body, fontSize: 34, fontWeight: 800, color: t.text}}>{s.label}</div>
                {s.sub && <div style={{fontFamily: t.body, fontSize: 26, fontWeight: 500, color: t.muted, marginTop: 4}}>{s.sub}</div>}
              </div>
              {cond > 0 && (
                <div
                  style={{
                    position: 'absolute', right: 24, top: -22, padding: '6px 16px', border: `4px solid ${t.bad}`, borderRadius: 8,
                    color: t.bad, background: t.dark ? 'rgba(10,6,8,0.9)' : '#FFFFFF', fontFamily: t.mono, fontSize: 26, fontWeight: 800, letterSpacing: 2,
                    transform: `rotate(-6deg) scale(${interpolate(cond, [0, 1], [1.8, 1])})`, opacity: cond,
                  }}
                >
                  {stamp}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
