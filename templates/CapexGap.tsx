import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {Logo} from './Logo';
import {SAFE, headingStyle, kickerStyle, tone, useTheme, type Tone} from './theme';

type Props = {
  kicker?: string;
  title: string;
  logo?: string;
  // One column per period. `cost` = full column (outline), `revenue` = fill inside it. Same units, any scale.
  periods: {label: string; cost: number; revenue: number}[];
  // Frame the first column lands; the rest follow every `stagger` frames. Negative = already drawn (continue across scenes).
  at?: number;
  stagger?: number;
  // Hatched "gap" labels inside the columns (cost not yet covered by revenue).
  gap?: {text: string; at: number};
  // Tower / asset that triggers the cost (top-left), with a pulse.
  asset?: {text: string; at: number};
  // Question / verdict badge over the last column ("Breakeven?").
  end?: {text: string; at: number; tone?: Tone | string};
  costLabel?: string;
  revenueLabel?: string;
  // Small print under the chart, e.g. "Illustrative, not BSNL data".
  note?: string;
};

// Hero: "costs arrive before revenue". Each period shows the full cost as an outlined column (lands at once, every
// period) and revenue as a fill that grows slowly inside it; the uncovered part is hatched as the gap (the loss).
// Telecom towers, factories, new stores, quick-commerce dark stores, EV plants: any capex-first business.
export const CapexGap: React.FC<Props> = ({
  kicker, title, logo, periods, at = 10, stagger = 10, gap, asset, end,
  costLabel = 'Cost (depreciation + network)', revenueLabel = 'Revenue', note,
}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const bad = tone(t, 'bad');
  const good = tone(t, 'good');
  const headIn = progress(frame, 0, 14);

  const L = 130, R = 950, TOP = 760, BOT = 1210;
  const n = periods.length;
  const slot = (R - L) / n;
  const w = Math.min(120, slot * 0.68);
  const max = Math.max(...periods.map((p) => Math.max(p.cost, p.revenue))) * 1.08;
  const H = (v: number) => (v / max) * (BOT - TOP);

  const gapP = gap ? progress(frame, gap.at, 14) : 0;
  const assetP = asset ? progress(frame, asset.at, 12) : 0;
  const endP = end ? progress(frame, end.at, 10) : 0;
  const endPop = interpolate(endP, [0, 0.7, 1], [0.4, 1.12, 1]);
  const pulse = (Math.sin(frame / 6) + 1) / 2;
  const hatchId = `capex-hatch`;

  return (
    <AbsoluteFill>
      {/* Header */}
      <div style={{position: 'absolute', top: SAFE.top + 30, left: SAFE.side, right: SAFE.side, ...fadeUp(headIn)}}>
        {kicker && <div style={kickerStyle(t)}>{kicker}</div>}
        <div style={{display: 'flex', alignItems: 'center', gap: 24, marginTop: 12}}>
          {logo && <Logo name={logo} height={70} />}
          <div style={{...headingStyle(t, 70), lineHeight: 1.05}}>{title}</div>
        </div>
        {/* Legend */}
        <div style={{display: 'flex', gap: 34, marginTop: 26, fontFamily: t.body, fontSize: 28, fontWeight: 700, color: t.text}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
            <div style={{width: 30, height: 30, border: `5px solid ${bad}`, borderRadius: t.hard ? 0 : 6}} />{costLabel}
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
            <div style={{width: 30, height: 30, background: good, borderRadius: t.hard ? 0 : 6}} />{revenueLabel}
          </div>
        </div>
      </div>

      {/* Asset chip: what triggers the cost */}
      {asset && (
        <div style={{position: 'absolute', left: SAFE.side, top: TOP - 150, display: 'flex', alignItems: 'center', gap: 18, opacity: assetP, transform: `translateY(${(1 - assetP) * 30}px)`}}>
          <svg width={86} height={110} viewBox="0 0 86 110">
            {[0, 1, 2].map((k) => (
              <path key={k} d={`M${43 - 14 - k * 11},${26 - k * 3} A${16 + k * 11},${16 + k * 11} 0 0 1 ${43 + 14 + k * 11},${26 - k * 3}`}
                fill="none" stroke={tone(t, 'accent')} strokeWidth={5} strokeLinecap="round" opacity={0.35 + 0.65 * ((pulse + k / 3) % 1)} />
            ))}
            <circle cx={43} cy={30} r={6} fill={tone(t, 'accent')} />
            <path d="M43 34 L24 106 M43 34 L62 106 M30 82 H56 M34 62 H52 M28 96 L58 70 M58 96 L28 70" stroke={t.text} strokeWidth={5} strokeLinecap="round" fill="none" />
          </svg>
          <div style={{padding: '12px 22px', borderRadius: t.hard ? 4 : 999, background: t.panel, border: `3px solid ${t.hard ? t.text : t.line}`,
            fontFamily: t.body, fontSize: 32, fontWeight: 800, color: t.text, boxShadow: t.hard ? `5px 5px 0 ${t.text}` : undefined}}>{asset.text}</div>
        </div>
      )}

      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs>
          <pattern id={hatchId} width={18} height={18} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={18} height={18} fill={`${bad}14`} />
            <line x1={0} y1={0} x2={0} y2={18} stroke={bad} strokeWidth={6} opacity={0.45} />
          </pattern>
        </defs>
        <line x1={L - 30} x2={R + 30} y1={BOT} y2={BOT} stroke={t.line} strokeWidth={4} opacity={headIn} />
        {periods.map((p, i) => {
          const start = at + i * stagger;
          const cP = progress(frame, start, 12);
          // Revenue grows a beat later and slower than the cost.
          const rP = progress(frame, start + 8, 22);
          const x = L + slot * i + (slot - w) / 2;
          const ch = H(p.cost) * cP;
          const rh = H(p.revenue) * rP;
          const hatchH = Math.max(0, ch - rh);
          return (
            <g key={i}>
              {gapP > 0 && hatchH > 0 && <rect x={x} y={BOT - ch} width={w} height={hatchH} fill={`url(#${hatchId})`} opacity={gapP} />}
              <rect x={x} y={BOT - rh} width={w} height={rh} fill={good} rx={t.hard ? 0 : 6}
                style={{filter: t.glow ? `drop-shadow(0 0 12px ${good})` : undefined}} />
              <rect x={x} y={BOT - ch} width={w} height={ch} fill="none" stroke={bad} strokeWidth={6} rx={t.hard ? 0 : 6} opacity={cP ? 1 : 0}
                style={{filter: t.glow ? `drop-shadow(0 0 10px ${bad})` : undefined}} />
            </g>
          );
        })}
      </svg>

      {/* Period labels */}
      {periods.map((p, i) => (
        <div key={i} style={{position: 'absolute', left: L + slot * i + slot / 2, top: BOT + 22, transform: 'translateX(-50%)', whiteSpace: 'nowrap',
          fontFamily: t.body, fontSize: 28, fontWeight: 700, color: t.muted, opacity: Math.max(0.4 * headIn, progress(frame, at + i * stagger, 10))}}>{p.label}</div>
      ))}

      {/* Gap label above the first column (the biggest gap), pointing into the hatch */}
      {gap && (() => {
        const p0 = periods[0];
        const x = L + slot / 2;
        const yTop = BOT - H(p0.cost) - 18;
        return (
          <div style={{position: 'absolute', left: x - w / 2, top: yTop, transform: `translateY(-100%) scale(${0.8 + 0.2 * gapP})`, transformOrigin: 'left bottom', opacity: gapP,
            padding: '10px 20px', borderRadius: t.hard ? 4 : 14, background: bad, color: '#fff', fontFamily: t.display, fontWeight: 900, fontSize: 38, whiteSpace: 'nowrap',
            border: t.hard ? `3px solid ${t.text}` : undefined, boxShadow: t.hard ? `5px 5px 0 ${t.text}` : '0 12px 26px rgba(0,0,0,0.2)'}}>
            {gap.text} ↓
          </div>
        );
      })()}

      {end && (() => {
        const last = periods[n - 1];
        const x = L + slot * (n - 1) + slot / 2;
        return (
          <div style={{position: 'absolute', left: Math.min(x, R - 60), top: BOT - H(last.cost) - 40, transform: `translate(-70%, -100%) scale(${endPop}) rotate(-4deg)`, opacity: endP,
            padding: '14px 26px', borderRadius: t.hard ? 4 : 999, background: tone(t, end.tone ?? 'accent'), color: t.dark ? '#fff' : t.onAccent,
            fontFamily: t.display, fontWeight: 900, fontSize: 48, whiteSpace: 'nowrap', border: t.hard ? `4px solid ${t.text}` : undefined,
            boxShadow: t.hard ? `6px 6px 0 ${t.text}` : '0 16px 34px rgba(0,0,0,0.22)'}}>
            {end.text}
          </div>
        );
      })()}

      {note && (
        <div style={{position: 'absolute', left: SAFE.side, right: SAFE.side, top: BOT + 74, textAlign: 'center', fontFamily: t.body, fontSize: 26, fontWeight: 600, color: t.muted, opacity: headIn}}>{note}</div>
      )}
    </AbsoluteFill>
  );
};
