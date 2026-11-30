import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {kickerStyle, tone, useTheme, type Tone} from './theme';

export type Bar = {label: string; value: number; display: string; color: Tone | string};

type Props = {
  title: string;
  bars: Bar[];
  max: number;
  badge?: string;
  delay?: number;
  // Height available for the bars themselves.
  barArea?: number;
  top?: number;
};

// Side-by-side vertical bars with an optional multiplier badge between them.
export const BarCompare: React.FC<Props> = ({title, bars, max, badge, delay = 6, barArea = 420, top = 230}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const badgeIn = progress(frame, delay + 10 + bars.length * 10, 10);
  const paper = t.hard;
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: top}}>
      <div style={{...fadeUp(progress(frame, 0, 12)), ...kickerStyle(t), marginBottom: 30, textAlign: 'center'}}>{title}</div>
      <div style={{position: 'relative', display: 'flex', alignItems: 'flex-end', gap: 170, height: barArea + 150}}>
        {bars.map((b, i) => {
          const c = tone(t, b.color);
          const p = progress(frame, delay + i * 10, 24);
          const h = (b.value / max) * barArea * p;
          return (
            <div key={b.label} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', width: 220}}>
              <div style={{fontFamily: t.display, fontSize: 80, fontWeight: 900, color: c, opacity: p, marginBottom: 14, letterSpacing: -2}}>{b.display}</div>
              <div
                style={{
                  width: 220, height: h,
                  borderRadius: paper ? 0 : `${Math.min(24, t.radius)}px ${Math.min(24, t.radius)}px 6px 6px`,
                  background: paper ? c : `linear-gradient(180deg, ${c}, ${c}66)`,
                  border: paper ? `4px solid ${t.text}` : undefined,
                  boxShadow: paper ? `8px 0 0 ${t.text}` : t.glow ? `0 0 40px ${c}44` : '0 20px 40px rgba(15,23,42,0.12)',
                }}
              />
              <div style={{fontFamily: t.body, fontSize: 32, fontWeight: 700, color: t.text, marginTop: 18}}>{b.label}</div>
            </div>
          );
        })}
        {badge && (
          <div
            style={{
              position: 'absolute', left: '50%', top: '42%', transform: `translate(-50%, -50%) scale(${badgeIn})`,
              width: 130, height: 130, borderRadius: 65, background: t.dark ? t.text : t.accent, color: t.dark ? t.bg : t.onAccent,
              fontFamily: t.display, fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: paper ? `4px solid ${t.text}` : undefined,
            }}
          >
            {badge}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
