import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {SAFE, headingStyle, kickerStyle, tone, useTheme, type Tone} from './theme';

export type WaterfallStep = {
  // Row label, e.g. "Taxes & cess".
  label: string;
  // Amount in ₹ crore (any unit works if `format` is passed).
  value: number;
  // Text on the bar (defaults to "+" + format(value)).
  display?: string;
  sub?: string;
  // Frame the row lands (the bar grows over ~14 frames).
  at: number;
  tone?: Tone | string;
  // Hatched, outlined bar: a part nobody has itemised / explained.
  unknown?: boolean;
};

type Props = {
  kicker?: string;
  title: string;
  // The starting estimate (full bar from zero).
  base: {label: string; value: number; display?: string; at?: number};
  steps: WaterfallStep[];
  // Final total row (full bar). `value` defaults to base + steps.
  total?: {label: string; value?: number; display?: string; at: number; stamp?: string};
  // Running counter in the header (₹ crore → "₹1.08 lakh cr" by default).
  format?: (v: number) => string;
  counterLabel?: string;
  note?: string;
};

const lakhCr = (v: number) => `₹${(v / 100000).toFixed(2)} lakh cr`;

// Hero: cost escalation as a waterfall. The first estimate is one bar; every add-on (taxes, land, inflation…)
// lands as a floating bar that starts where the last one ended, a running counter ticks up in the header,
// an unexplained remainder can be hatched, and the total bar slams in with a stamp. Projects, budgets, bills.
export const CostWaterfall: React.FC<Props> = ({kicker, title, base, steps, total, format = lakhCr, counterLabel = 'Running total', note}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const headIn = progress(frame, 0, 14);
  const sumAll = base.value + steps.reduce((a, s) => a + s.value, 0);
  const totalValue = total?.value ?? sumAll;
  const max = Math.max(totalValue, sumAll);

  const L = SAFE.side + 8, R = 1080 - SAFE.side - 8, TOP = 540;
  const rows = 1 + steps.length + (total ? 1 : 0);
  const ROW = Math.min(124, Math.floor((1200 - TOP) / rows));
  const BAR = Math.round(ROW * 0.36);
  const X = (v: number) => L + (v / max) * (R - L);

  // Running counter: eases between landed rows.
  let running = base.value * progress(frame, base.at ?? 0, 14);
  for (const s of steps) running += s.value * progress(frame, s.at, 14);
  const totalP = total ? progress(frame, total.at, 12) : 0;
  if (total) running = running + (totalValue - running) * totalP;
  const stampP = total?.stamp ? progress(frame, total.at + 14, 10) : 0;
  const stampPop = interpolate(stampP, [0, 0.7, 1], [1.8, 0.92, 1]);

  const bad = tone(t, 'bad');

  const Row: React.FC<{i: number; label: string; sub?: string; from: number; to: number; at: number; color: string; text: string; unknown?: boolean; strong?: boolean}> =
    ({i, label, sub, from, to, at, color, text, unknown, strong}) => {
      const p = progress(frame, at, 14);
      const y = TOP + i * ROW;
      const x0 = X(from), x1 = X(from + (to - from) * p);
      const w = Math.max(0, x1 - x0);
      const id = `hatch-${i}`;
      return (
        <div style={{position: 'absolute', left: 0, top: y, width: 1080, height: ROW, opacity: p > 0 ? 1 : 0.16}}>
          {/* label line: name on the left, amount on the right */}
          <div style={{position: 'absolute', top: 0, left: L, right: 1080 - R, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', ...fadeUp(Math.max(0.3, p), 12)}}>
            <div style={{fontFamily: t.body, fontSize: strong ? 34 : 30, fontWeight: 800, color: p > 0.4 ? t.text : t.muted, whiteSpace: 'nowrap'}}>
              {label}{sub && <span style={{color: t.muted, fontWeight: 600}}> · {sub}</span>}
            </div>
            <div style={{fontFamily: t.display, fontWeight: 900, fontSize: strong ? 46 : 36, letterSpacing: -0.5, whiteSpace: 'nowrap', opacity: p,
              color: unknown ? t.muted : color}}>{text}</div>
          </div>
          {/* track */}
          <div style={{position: 'absolute', top: ROW - BAR - 8, left: L, width: R - L, height: BAR, borderRadius: 8, background: t.line, opacity: 0.25}} />
          {/* bar */}
          <svg width={1080} height={ROW} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
            <defs>
              <pattern id={id} width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="18" height="18" fill="transparent" />
                <rect width="7" height="18" fill={color} opacity={0.55} />
              </pattern>
            </defs>
            <rect x={x0} y={ROW - BAR - 8} width={w} height={BAR} rx={8}
              fill={unknown ? `url(#${id})` : color} stroke={unknown ? color : 'none'} strokeWidth={unknown ? 4 : 0} strokeDasharray={unknown ? '10 8' : undefined}
              style={{filter: t.glow && !unknown ? `drop-shadow(0 0 12px ${color})` : undefined}} />
            {/* start marker: where the previous row ended */}
            {i > 0 && !strong && <line x1={x0} x2={x0} y1={ROW - BAR - 18} y2={ROW + 2} stroke={t.muted} strokeWidth={3} strokeDasharray="4 6" opacity={p} />}
          </svg>
        </div>
      );
    };

  let cursor = base.value;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: SAFE.top + 30, left: SAFE.side, right: SAFE.side, ...fadeUp(headIn)}}>
        {kicker && <div style={kickerStyle(t)}>{kicker}</div>}
        <div style={{...headingStyle(t, 70), lineHeight: 1.05, marginTop: 12}}>{title}</div>
      </div>

      {/* Running counter */}
      <div style={{position: 'absolute', top: TOP - 120, left: SAFE.side, right: SAFE.side, display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', opacity: headIn}}>
        <div style={{fontFamily: t.body, fontSize: 28, fontWeight: 700, color: t.muted, textTransform: 'uppercase', letterSpacing: 2}}>{counterLabel}</div>
        <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 64, letterSpacing: -1, color: totalP > 0.5 ? bad : t.text}}>{format(running)}</div>
      </div>

      <Row i={0} label={base.label} from={0} to={base.value} at={base.at ?? 0} color={tone(t, 'muted')} text={base.display ?? format(base.value)} />
      {steps.map((s, k) => {
        const from = cursor;
        cursor += s.value;
        return <Row key={k} i={k + 1} label={s.label} sub={s.sub} from={from} to={cursor} at={s.at} color={tone(t, s.tone ?? (s.unknown ? 'muted' : 'accent'))}
          text={s.display ?? `+${format(s.value)}`} unknown={s.unknown} />;
      })}
      {total && <Row i={rows - 1} label={total.label} from={0} to={totalValue} at={total.at} color={bad} text={total.display ?? format(totalValue)} strong />}

      {total?.stamp && (
        <div style={{position: 'absolute', right: SAFE.side + 10, top: TOP + (rows - 1) * ROW - 120, opacity: stampP, transform: `scale(${stampPop}) rotate(-7deg)`,
          padding: '12px 26px', border: `6px solid ${bad}`, borderRadius: 12, color: bad, fontFamily: t.display, fontWeight: 900, fontSize: 52, letterSpacing: 3,
          background: t.dark ? 'rgba(0,0,0,0.35)' : 'rgba(255,255,255,0.7)'}}>
          {total.stamp}
        </div>
      )}

      {note && (
        <div style={{position: 'absolute', left: SAFE.side, right: SAFE.side, top: TOP + rows * ROW + 16, fontFamily: t.body, fontSize: 26, fontWeight: 600, color: t.muted, opacity: headIn, lineHeight: 1.3}}>{note}</div>
      )}
    </AbsoluteFill>
  );
};
