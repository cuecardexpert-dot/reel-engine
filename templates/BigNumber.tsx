import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {fadeUp, progress, useEnter} from './anim';
import {kickerStyle, tone, useTheme, type Tone} from './theme';

type Props = {
  to: number;
  from?: number;
  prefix?: string;
  suffix?: string;
  kicker?: string;
  sub?: string;
  color?: Tone | string;
  // en-IN gives lakh/crore grouping (30,00,000).
  locale?: string;
  decimals?: number;
  delay?: number;
  countFrames?: number;
  size?: number;
};

export const BigNumber: React.FC<Props> = ({
  to,
  from = 0,
  prefix = '',
  suffix = '',
  kicker,
  sub,
  color = 'accent',
  locale = 'en-IN',
  decimals = 0,
  delay = 4,
  countFrames = 40,
  size,
}) => {
  const t = useTheme();
  const c = tone(t, color);
  const frame = useCurrentFrame();
  const enter = useEnter(delay);
  const p = progress(frame, delay, countFrames);
  const subIn = useEnter(delay + 14);
  const fmt = (v: number) => `${prefix}${v.toLocaleString(locale, {minimumFractionDigits: decimals, maximumFractionDigits: decimals})}${suffix}`;
  // Wide display faces (neon's Syne, displayWidth 0.8) shrink so long numbers stay on screen; 0.64 themes unchanged.
  const fontSize = size ?? Math.min(300, (1550 / fmt(to).length) * (0.64 / Math.max(0.64, t.displayWidth)));
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', textAlign: 'center'}}>
      {kicker && <div style={{...fadeUp(enter), ...kickerStyle(t), marginBottom: 20}}>{kicker}</div>}
      <div
        style={{
          fontFamily: t.display,
          fontSize,
          fontWeight: 900,
          color: c,
          lineHeight: 1,
          letterSpacing: -4,
          fontVariantNumeric: 'tabular-nums',
          textShadow: t.glow ? `0 0 70px ${c}55` : t.hard ? `6px 6px 0 ${t.text}` : undefined,
          transform: `scale(${0.85 + 0.15 * enter})`,
          opacity: enter,
        }}
      >
        {fmt(from + (to - from) * p)}
      </div>
      <div style={{width: 260 * p, height: 8, borderRadius: 4, background: c, marginTop: 28, opacity: 0.8}} />
      {sub && <div style={{...fadeUp(subIn), fontFamily: t.body, fontSize: 44, fontWeight: 600, color: t.text, marginTop: 28}}>{sub}</div>}
    </AbsoluteFill>
  );
};
