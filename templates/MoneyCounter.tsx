import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress, useEnter} from './anim';
import {autoDecimals, inrUnits, num, shortUnits, type InrUnit, type ShortUnit} from './format';
import {SAFE, kickerStyle, tone, useTheme, type Tone} from './theme';

type Props = {
  // Full amount in the currency's base unit: 42_000_000_000 (₹4,200 crore), 1.5e9 ($1.5 billion).
  amount: number;
  currency?: '₹' | '$' | '€' | '£';
  // ₹ → crore/lakh; other currencies → million/billion. 'none' prints the full number.
  unit?: InrUnit | ShortUnit;
  decimals?: number;
  kicker?: string;
  sub?: string;
  // Small comparison chip under the number ("≈ 3x Zomato's annual profit").
  compare?: string;
  color?: Tone | string;
  delay?: number;
  countFrames?: number;
};

// Money counting up with Indian units (₹4,200 crore) or short scale ($1.5 billion),
// a stack of notes rising behind it and a flash when it lands. Funding, deals, fines, revenue.
export const MoneyCounter: React.FC<Props> = ({
  amount, currency = '₹', unit = 'auto', decimals, kicker, sub, compare, color = 'good', delay = 4, countFrames = 46,
}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const c = tone(t, color);
  const {value, unit: word} = currency === '₹' ? inrUnits(amount, unit as InrUnit) : shortUnits(amount, unit as ShortUnit);
  const dec = decimals ?? autoDecimals(value);
  const p = interpolate(frame, [delay, delay + countFrames], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.exp)});
  const landed = frame >= delay + countFrames;
  const flash = landed ? Math.max(0, 1 - (frame - delay - countFrames) / 12) : 0;
  const enter = useEnter(delay);
  const wordIn = useEnter(delay + countFrames - 8, 12);
  const shown = `${num(landed ? value : value * p, dec)}`;
  const size = Math.min(250, 1500 / (shown.length + 1.2));

  // Note stack: 14 bills that slide up and settle as the count rises.
  const BILLS = 14;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 220}}>
      <div style={{position: 'absolute', top: SAFE.top + 520, width: 620, height: 420, opacity: (t.dark ? 0.5 : 0.6) * enter}}>
        {Array.from({length: BILLS}, (_, i) => {
          const bp = progress(frame, delay + i * (countFrames / BILLS), 14, Easing.out(Easing.back(1.4)));
          const rot = ((i * 37) % 11) - 5;
          return (
            <div
              key={i}
              style={{
                position: 'absolute', left: 60 + ((i * 53) % 40), bottom: i * 14, width: 500, height: 200,
                borderRadius: t.hard ? 4 : 18, background: t.dark ? `${c}22` : `${c}1f`, border: `3px solid ${c}${t.hard ? '' : '66'}`,
                transform: `translateY(${(1 - bp) * 300}px) rotate(${rot}deg)`, opacity: bp,
                boxShadow: t.hard ? `4px 4px 0 ${t.text}` : undefined,
              }}
            >
              <div style={{position: 'absolute', inset: 14, borderRadius: t.hard ? 2 : 12, border: `2px dashed ${c}55`}} />
              <div style={{position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: 90, height: 90, borderRadius: 45, border: `3px solid ${c}55`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: t.display, fontWeight: 900, fontSize: 52, color: `${c}88`}}>
                {currency}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{position: 'relative', textAlign: 'center', zIndex: 2}}>
        {kicker && <div style={{...fadeUp(enter), ...kickerStyle(t), marginBottom: 18}}>{kicker}</div>}
        <div
          style={{
            display: 'inline-flex', alignItems: 'baseline', gap: 6, fontFamily: t.display, fontWeight: 900, fontSize: size, lineHeight: 1,
            letterSpacing: -4, color: c, fontVariantNumeric: 'tabular-nums', opacity: enter,
            transform: `scale(${(0.86 + 0.14 * enter) * (1 + flash * 0.06)})`,
            textShadow: t.glow ? `0 0 ${60 + flash * 60}px ${c}77` : t.hard ? `6px 6px 0 ${t.text}` : `0 12px 40px ${c}33`,
          }}
        >
          <span style={{fontSize: size * 0.7}}>{currency}</span>
          {shown}
        </div>
        {word && (
          <div style={{fontFamily: t.display, fontWeight: t.displayWeight, fontSize: 92, color: t.text, marginTop: 6, letterSpacing: -1, opacity: wordIn, transform: `translateY(${(1 - wordIn) * 30}px)`, textTransform: 'uppercase'}}>
            {word}
          </div>
        )}
        {sub && <div style={{...fadeUp(progress(frame, delay + countFrames, 14)), fontFamily: t.body, fontSize: 40, fontWeight: 600, color: t.text, marginTop: 18}}>{sub}</div>}
        {compare && (
          <div
            style={{
              ...fadeUp(progress(frame, delay + countFrames + 10, 14)), display: 'inline-block', marginTop: 26, padding: '12px 26px',
              borderRadius: t.hard ? 4 : 999, background: t.panel, border: `2px solid ${t.hard ? t.text : t.line}`,
              fontFamily: t.body, fontSize: 32, fontWeight: 700, color: t.text, boxShadow: t.hard ? `5px 5px 0 ${t.text}` : undefined,
            }}
          >
            {compare}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
