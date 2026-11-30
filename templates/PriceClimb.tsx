import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {Logo} from './Logo';
import {SAFE, headingStyle, kickerStyle, tone, useTheme, type Tone} from './theme';

export type PriceStep = {
  // Axis label under the step, e.g. "Before" / "Oct 2025".
  label: string;
  price: number;
  // Text on the tag (defaults to prefix + price).
  display?: string;
  // Frame the tag lands (the stair to it draws in the ~14 frames before).
  at: number;
  tone?: Tone | string;
};

type Props = {
  kicker?: string;
  product: string;
  logo?: string;
  steps: PriceStep[];
  prefix?: string;
  // Ghost line of what "should" happen (prices falling with age); struck out at `strikeAt`.
  expected?: {label: string; at: number; strikeAt?: number};
  badge?: {text: string; at: number; tone?: Tone | string};
  source?: string;
  yMin?: number;
  yMax?: number;
};

// Hero: a price tag climbing a staircase of price hikes, against a dashed "expected: cheaper with age" line
// that gets struck out. Console / phone / subscription price hikes, inflation on one product, "pay more for old tech".
export const PriceClimb: React.FC<Props> = ({kicker, product, logo, steps, prefix = '$', expected, badge, source, yMin, yMax}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const bad = tone(t, 'bad');

  // Chart box (stays above the caption band).
  const L = 150, R = 930, TOP = 700, BOT = 1180;
  const prices = steps.map((s) => s.price);
  const lo = yMin ?? Math.min(...prices) * 0.82;
  const hi = yMax ?? Math.max(...prices) * 1.04;
  const X = (i: number) => (steps.length === 1 ? (L + R) / 2 : L + (i * (R - L)) / (steps.length - 1));
  const Y = (p: number) => BOT - ((p - lo) / (hi - lo)) * (BOT - TOP);

  const headIn = progress(frame, 0, 14);

  // Stair path: horizontal run to the next x, then a riser up to the next price.
  const segs = steps.slice(1).map((s, k) => {
    const i = k + 1;
    const x0 = X(i - 1), y0 = Y(steps[i - 1].price), x1 = X(i), y1 = Y(s.price);
    const p = progress(frame, s.at - 16, 16);
    const run = Math.min(1, p * 1.6);
    const rise = Math.max(0, (p - 0.6) / 0.4);
    const xr = x0 + (x1 - x0) * run;
    const d = rise > 0 ? `M${x0},${y0} H${x1} V${y0 + (y1 - y0) * rise}` : `M${x0},${y0} H${xr}`;
    return <path key={i} d={d} fill="none" stroke={bad} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round"
      style={{filter: t.glow ? `drop-shadow(0 0 14px ${bad})` : undefined}} />;
  });

  const exp = expected ? progress(frame, expected.at, 22) : 0;
  const strike = expected?.strikeAt != null ? progress(frame, expected.strikeAt, 10) : 0;
  const ex0 = X(0), ey0 = Y(steps[0].price), ex1 = R, ey1 = BOT - 30;
  const badgeP = badge ? progress(frame, badge.at, 10) : 0;
  const badgePop = badge ? interpolate(badgeP, [0, 0.7, 1], [0.4, 1.12, 1]) : 1;

  return (
    <AbsoluteFill>
      {/* Header */}
      <div style={{position: 'absolute', top: SAFE.top + 40, left: SAFE.side, right: SAFE.side, ...fadeUp(headIn)}}>
        {kicker && <div style={kickerStyle(t)}>{kicker}</div>}
        <div style={{display: 'flex', alignItems: 'center', gap: 28, marginTop: 14}}>
          {logo && <Logo name={logo} height={78} />}
          <div style={{...headingStyle(t, 76), lineHeight: 1.05}}>{product}</div>
        </div>
      </div>

      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {/* baseline */}
        <line x1={L - 40} x2={R + 40} y1={BOT + 40} y2={BOT + 40} stroke={t.line} strokeWidth={3} opacity={headIn} />
        {expected && (
          <g opacity={exp * (1 - strike * 0.55)}>
            <path d={`M${ex0},${ey0} L${ex0 + (ex1 - ex0) * exp},${ey0 + (ey1 - ey0) * exp}`} stroke={t.muted} strokeWidth={6} strokeDasharray="4 18" strokeLinecap="round" fill="none" />
          </g>
        )}
        {segs}
      </svg>

      {/* Expected label, struck out */}
      {expected && (
        <div style={{position: 'absolute', left: L + 120, top: (ey0 + ey1) / 2 + 40, opacity: exp, transform: `rotate(${Math.atan2(ey1 - ey0, ex1 - ex0) * 57.3 * 0.6}deg)`}}>
          <div style={{position: 'relative', fontFamily: t.body, fontSize: 32, fontWeight: 700, color: t.muted}}>
            {expected.label}
            <div style={{position: 'absolute', left: -8, right: -8, top: '52%', height: 6, background: bad, transform: `scaleX(${strike})`, transformOrigin: 'left', borderRadius: 3}} />
          </div>
        </div>
      )}

      {/* Price tags + axis labels */}
      {steps.map((s, i) => {
        const p = progress(frame, s.at, 10);
        const pop = interpolate(p, [0, 0.7, 1], [0.5, 1.1, 1]);
        const last = i === steps.length - 1;
        const c = tone(t, s.tone ?? (i === 0 ? 'text' : last ? 'bad' : 'accent'));
        const txt = s.display ?? `${prefix}${s.price}`;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: X(i), top: Y(s.price), transform: `translate(-50%, -50%) scale(${p ? 1 : 0})`, width: 26, height: 26, borderRadius: 13,
              background: c, boxShadow: t.glow ? `0 0 20px ${c}` : undefined}} />
            {/* Edge tags anchor inwards so they never leave the frame. */}
            <div style={{position: 'absolute', left: X(i), top: Y(s.price) - 44, opacity: p,
              transform: `translate(${steps.length > 1 && i === 0 ? -22 : steps.length > 1 && last ? -82 : -50}%, -100%) scale(${pop}) rotate(${last ? -4 : 0}deg)`}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: last ? '16px 26px' : '12px 20px', borderRadius: 14,
                background: last ? c : t.panel, border: `3px solid ${c}`, boxShadow: t.hard ? `6px 6px 0 ${t.text}` : t.glow ? `0 0 30px ${c}66` : '0 14px 30px rgba(0,0,0,0.18)'}}>
                <div style={{width: 14, height: 14, borderRadius: 7, border: `3px solid ${last ? t.onAccent : c}`}} />
                <div style={{fontFamily: t.display, fontWeight: 900, fontSize: last ? 64 : 48, letterSpacing: -1, color: last ? (t.dark ? '#fff' : t.onAccent) : t.text, whiteSpace: 'nowrap'}}>{txt}</div>
              </div>
            </div>
            <div style={{position: 'absolute', left: X(i), top: BOT + 64, transform: 'translateX(-50%)', opacity: Math.max(headIn * 0.6, p),
              fontFamily: t.body, fontSize: 30, fontWeight: 700, color: p > 0.5 ? t.text : t.muted, whiteSpace: 'nowrap'}}>{s.label}</div>
          </React.Fragment>
        );
      })}

      {badge && (
        <div style={{position: 'absolute', right: SAFE.side + 10, top: TOP - 250, transform: `scale(${badgePop}) rotate(6deg)`, opacity: badgeP,
          padding: '18px 34px', borderRadius: 999, background: tone(t, badge.tone ?? 'bad'), color: '#fff',
          fontFamily: t.display, fontWeight: 900, fontSize: 72, letterSpacing: -1, boxShadow: t.glow ? `0 0 50px ${tone(t, badge.tone ?? 'bad')}` : '0 20px 40px rgba(0,0,0,0.25)',
          border: t.hard ? `4px solid ${t.text}` : undefined}}>
          {badge.text}
        </div>
      )}

      {source && (
        <div style={{position: 'absolute', left: SAFE.side, top: BOT + 130, fontFamily: t.body, fontSize: 26, fontWeight: 600, color: t.muted, opacity: headIn}}>{source}</div>
      )}
    </AbsoluteFill>
  );
};
