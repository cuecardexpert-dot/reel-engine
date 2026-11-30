import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {Logo} from './Logo';
import {SAFE, headingStyle, kickerStyle, tone, useTheme, type Tone} from './theme';

export type Segment = {
  name: string;
  value: number;
  display: string; // "₹2.9L Cr"
  color?: Tone | string;
  // Year-on-year change, e.g. "+18%" / "−4%".
  growth?: string;
  // Margin / profit note on the right ("EBITDA 26%").
  note?: string;
  logo?: string;
};

type Props = {
  title?: string;
  company?: string; // logo-library name shown above the total
  total: string; // "₹9.7 lakh crore"
  totalLabel?: string; // "FY26 revenue"
  segments: Segment[];
  // Segment to spotlight (the surprise: "Jio makes the profit").
  focus?: number;
  delay?: number;
};

const PALETTE: (Tone | string)[] = ['accent', 'blue', 'good', 'bad', 'muted'];
const W = 1080 - SAFE.side * 2;

// Where the money comes from: total on top, a tall stacked column that fills segment by segment,
// and a row per segment with share, growth arrow and an optional note. Reliance, Tata, Adani, Big Tech.
export const RevenueBreakdown: React.FC<Props> = ({title, company, total, totalLabel = 'Revenue', segments, focus, delay = 4}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const sum = segments.reduce((s, x) => s + x.value, 0) || 1;
  const COL_H = 760;
  const appear = progress(frame, 0, 14);
  let acc = 0;
  const segs = segments.map((s, i) => {
    const start = acc / sum;
    acc += s.value;
    return {s, i, start, share: s.value / sum, c: tone(t, s.color ?? PALETTE[i % PALETTE.length]), at: delay + 18 + i * 14};
  });
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: SAFE.top + 10}}>
      {title && <div style={{...fadeUp(appear), ...kickerStyle(t), textAlign: 'center'}}>{title}</div>}
      <div style={{display: 'flex', alignItems: 'center', gap: 24, marginTop: 16, ...fadeUp(progress(frame, delay, 14))}}>
        {company && <Logo name={company} height={60} maxWidth={280} />}
        <div>
          <div style={{fontFamily: t.body, fontSize: 28, fontWeight: 700, color: t.muted}}>{totalLabel}</div>
          <div style={{...headingStyle(t, 72), lineHeight: 1}}>{total}</div>
        </div>
      </div>
      <div style={{width: W, marginTop: 40, display: 'flex', gap: 40}}>
        <div style={{width: 150, height: COL_H, display: 'flex', flexDirection: 'column-reverse', borderRadius: t.hard ? 0 : 28, overflow: 'hidden', border: t.hard ? `5px solid ${t.text}` : undefined, background: t.dark ? '#ffffff0d' : '#0000000a', boxShadow: t.hard ? `8px 8px 0 ${t.text}` : undefined}}>
          {segs.map(({s, i, share, c, at}) => {
            const p = progress(frame, at, 18);
            const hot = focus === i;
            return <div key={s.name} style={{height: COL_H * share * p, background: c, opacity: focus == null || hot ? 1 : 0.5, borderTop: i ? `4px solid ${t.hard ? t.text : t.bg}` : undefined, boxShadow: hot && t.glow ? `0 0 40px ${c}` : undefined}} />;
          })}
        </div>
        <div style={{flex: 1, height: COL_H, display: 'flex', flexDirection: 'column-reverse', justifyContent: 'space-between', gap: 14}}>
          {segs.map(({s, i, share, c, at}) => {
            const p = progress(frame, at + 6, 14);
            const hot = focus === i;
            const down = s.growth && /^[−-]/.test(s.growth);
            return (
              <div
                key={s.name}
                style={{
                  ...fadeUp(p, 20), flex: 1, maxHeight: 220, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '14px 24px',
                  borderRadius: Math.min(t.radius, 22), background: hot ? `${c}22` : t.panel, borderLeft: `10px solid ${c}`,
                  border: t.hard ? `3px solid ${t.text}` : undefined, borderLeftWidth: 10, borderLeftColor: c, borderLeftStyle: 'solid',
                }}
              >
                <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
                  {s.logo ? <Logo name={s.logo} height={38} maxWidth={200} /> : <span style={{fontFamily: t.body, fontSize: 34, fontWeight: 800, color: t.text}}>{s.name}</span>}
                  <span style={{marginLeft: 'auto', fontFamily: t.display, fontSize: 44, fontWeight: 900, color: c}}>{Math.round(share * 100 * p)}%</span>
                </div>
                <div style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 4, fontFamily: t.body, fontSize: 28, fontWeight: 600, color: t.muted}}>
                  <span style={{color: t.text, fontWeight: 700}}>{s.display}</span>
                  {s.growth && <span style={{color: down ? t.bad : t.good, fontFamily: t.mono, fontWeight: 800}}>{down ? '▼' : '▲'} {s.growth}</span>}
                  {s.note && <span style={{marginLeft: 'auto'}}>{s.note}</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
