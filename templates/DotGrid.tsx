import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, useEnter} from './anim';
import {kickerStyle, useTheme} from './theme';

type Props = {
  kicker: string;
  value: string;
  label: string;
  lit: number[];
  total?: number;
  cols?: number;
  litAt?: number;
};

// "X out of 100" unit chart. Cells ripple in, then the highlighted ones light up.
export const DotGrid: React.FC<Props> = ({kicker, value, label, lit, total = 100, cols = 10, litAt = 40}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const size = 56;
  const gap = 16;
  const head = useEnter(0);
  const result = useEnter(litAt + 6, 14);
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 270}}>
      <div style={{...fadeUp(head), ...kickerStyle(t), marginBottom: 44}}>{kicker}</div>
      <div style={{display: 'grid', gridTemplateColumns: `repeat(${cols}, ${size}px)`, gap}}>
        {Array.from({length: total}, (_, i) => {
          const row = Math.floor(i / cols);
          const col = i % cols;
          const appear = interpolate(frame, [(row + col) * 1.2, (row + col) * 1.2 + 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          const on = lit.includes(i) ? interpolate(frame, [litAt, litAt + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
          return (
            <div
              key={i}
              style={{
                width: size,
                height: size,
                borderRadius: Math.min(14, t.radius / 2),
                opacity: appear,
                transform: `scale(${0.5 + 0.5 * appear + on * 0.12})`,
                background: on ? t.accent : t.panel2,
                border: `2px solid ${on ? t.accent : t.dark ? '#29303C' : t.line}`,
                boxShadow: on && t.glow ? `0 0 ${30 * on}px ${t.accent}` : on && t.hard ? `4px 4px 0 ${t.text}` : 'none',
              }}
            />
          );
        })}
      </div>
      <div style={{...fadeUp(result), display: 'flex', alignItems: 'center', gap: 28, marginTop: 46}}>
        <div style={{fontFamily: t.display, fontSize: 150, fontWeight: 900, color: t.accent, letterSpacing: -4, lineHeight: 1}}>{value}</div>
        <div style={{fontFamily: t.body, fontSize: 46, fontWeight: 700, color: t.text, lineHeight: 1.15, maxWidth: 420}}>{label}</div>
      </div>
    </AbsoluteFill>
  );
};
