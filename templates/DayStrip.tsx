import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {SAFE, headingStyle, kickerStyle, useTheme} from './theme';

type Props = {
  title?: string;
  days?: number;
  unit?: string;
  // Indices (0-based) that light up, each at its own frame.
  valid: {index: number; at: number}[];
  big: string;
  sub: string;
  icon?: 'moon' | 'sun';
};

const Moon: React.FC<{color: string; bg: string}> = ({color, bg}) => (
  <svg width="56" height="56" viewBox="-30 -30 60 60">
    <circle r={22} fill={color} />
    <circle r={20} cx={10} cy={-8} fill={bg} />
  </svg>
);

// A row of days/nights where a few qualify (e.g. "2 valid nights within 10 days").
export const DayStrip: React.FC<Props> = ({title, days = 10, unit = 'NIGHT', valid, big, sub, icon = 'moon'}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const lastAt = Math.max(...valid.map((v) => v.at));
  const result = progress(frame, lastAt + 12, 14);
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: SAFE.top + 40}}>
      {title && <div style={{...fadeUp(progress(frame, 0, 12)), ...kickerStyle(t), marginBottom: 44}}>{title}</div>}
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(5, 164px)', gap: 22}}>
        {Array.from({length: days}, (_, i) => {
          const appear = progress(frame, 2 + i * 2, 10);
          const v = valid.find((x) => x.index === i);
          const on = v ? progress(frame, v.at, 8) : 0;
          return (
            <div
              key={i}
              style={{
                ...t.card,
                height: 200, borderRadius: Math.min(t.radius, 24), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10,
                opacity: appear * (v ? 1 : 0.55 + 0.45 * (1 - result)), transform: `translateY(${(1 - appear) * 30}px) scale(${1 + on * 0.06})`,
                ...(on > 0.5 ? {background: t.accent, borderColor: t.hard ? t.text : t.accent} : {}),
              }}
            >
              {icon === 'moon' ? <Moon color={on > 0.5 ? t.onAccent : t.muted} bg={on > 0.5 ? t.accent : t.panel} /> : null}
              <div style={{fontFamily: t.mono, fontSize: 26, fontWeight: 800, letterSpacing: 2, color: on > 0.5 ? t.onAccent : t.muted}}>
                {unit} {i + 1}
              </div>
              {on > 0.5 && <div style={{fontFamily: t.body, fontSize: 26, fontWeight: 800, color: t.onAccent}}>✓ valid</div>}
            </div>
          );
        })}
      </div>
      <div style={{...fadeUp(result), marginTop: 56, textAlign: 'center'}}>
        <div style={{...headingStyle(t, 120), color: t.accent, lineHeight: 1}}>{big}</div>
        <div style={{fontFamily: t.body, fontSize: 42, fontWeight: 700, color: t.text, marginTop: 10}}>{sub}</div>
      </div>
    </AbsoluteFill>
  );
};
