import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {fadeUp, progress, useEnter} from './anim';
import {Logo} from './Logo';
import {SAFE, headingStyle, kickerStyle, tone, useTheme, type Tone} from './theme';

export type EarningsMetric = {
  label: string; // "Revenue", "Net profit", "EBITDA margin"
  value: string; // "₹2.4 lakh Cr", "18.2%"
  // Comparison value shown small ("vs ₹2.1 lakh Cr").
  prev?: string;
  // Change chip ("+14% YoY", "−32% YoY", "−180 bps").
  change?: string;
  // Override the chip colour; default: green if the change is positive, red if negative.
  // Pass 'bad' for "up is bad" metrics (losses, costs, debt).
  color?: Tone | string;
};

type Props = {
  company: string;
  logo?: string;
  period: string; // "Q2 FY27"
  kicker?: string; // "Quarterly results"
  headline?: string;
  metrics: EarningsMetric[];
  // Index of the metric that carries the story (pops + glows).
  focus?: number;
  // Bottom line that names the contradiction ("Sales up. Profit down. Why?").
  verdict?: string;
  verdictColor?: Tone | string;
  source: string; // "Company filing to NSE, 14 Nov 2026"
  delay?: number;
};

const W = 1080 - SAFE.side * 2;

const signOf = (s?: string) => {
  if (!s) return 0;
  const m = s.trim().match(/^[+\-−▲▼]/);
  if (!m) return 0;
  return m[0] === '+' || m[0] === '▲' ? 1 : -1;
};

// Results card: company + period, metrics land row by row with YoY chips, the `focus` row pops,
// and a verdict bar names the tension. Values are strings so filings' exact units stay intact.
export const EarningsCard: React.FC<Props> = ({company, logo, period, kicker = 'Results', headline, metrics, focus, verdict, verdictColor = 'accent', source, delay = 2}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const card = useEnter(delay);
  const rowStart = delay + 14;
  const rowGap = 9;
  const verdictIn = useEnter(rowStart + metrics.length * rowGap + 10, 14);
  const vc = tone(t, verdictColor);
  const big = metrics.length <= 3;

  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: SAFE.top + 10}}>
      <div style={{width: W, padding: '44px 46px 36px', boxSizing: 'border-box', borderRadius: t.radius, ...t.card, opacity: card, transform: `translateY(${(1 - card) * 100}px)`}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20}}>
          <Logo name={logo ?? company} height={60} maxWidth={320} />
          <div
            style={{
              padding: '8px 20px', borderRadius: t.hard ? 4 : 999, background: t.text, color: t.bg, fontFamily: t.mono, fontSize: 28, fontWeight: 800,
              letterSpacing: 1, whiteSpace: 'nowrap', border: t.hard ? `3px solid ${t.text}` : undefined,
            }}
          >
            {period}
          </div>
        </div>
        <div style={{...kickerStyle(t), marginTop: 30, opacity: progress(frame, delay + 6, 10)}}>{kicker}</div>
        {headline && <div style={{...fadeUp(progress(frame, delay + 8, 12), 16), ...headingStyle(t, 58), marginTop: 8}}>{headline}</div>}

        <div style={{marginTop: 22}}>
          {metrics.map((m, i) => {
            const p = progress(frame, rowStart + i * rowGap, 12);
            const chipP = progress(frame, rowStart + i * rowGap + 8, 10);
            const sgn = signOf(m.change);
            const cc = tone(t, m.color ?? (sgn >= 0 ? 'good' : 'bad'));
            const isFocus = focus === i;
            const focusP = isFocus ? progress(frame, rowStart + metrics.length * rowGap, 12) : 0;
            return (
              <div
                key={m.label}
                style={{
                  ...fadeUp(p, 24), display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20,
                  padding: big ? '26px 22px' : '18px 22px', margin: '0 -22px', borderRadius: Math.min(18, t.radius),
                  borderTop: i && !isFocus ? `2px solid ${t.hard ? t.text : t.line}` : '2px solid transparent',
                  background: isFocus ? `${cc}${t.dark ? '22' : '18'}` : undefined,
                  outline: isFocus ? `3px solid ${cc}` : undefined, outlineOffset: -3,
                  transform: `${fadeUp(p, 24).transform} scale(${1 + 0.03 * focusP})`,
                  boxShadow: isFocus && t.glow ? `0 0 ${40 * focusP}px ${cc}55` : undefined,
                }}
              >
                <div style={{minWidth: 0}}>
                  <div style={{fontFamily: t.body, fontSize: big ? 36 : 32, fontWeight: 700, color: t.muted}}>{m.label}</div>
                  {m.prev && <div style={{fontFamily: t.mono, fontSize: 26, fontWeight: 600, color: t.muted, marginTop: 4, opacity: 0.85}}>vs {m.prev}</div>}
                </div>
                <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10}}>
                  <div style={{fontFamily: t.display, fontWeight: 900, fontSize: big ? 72 : 60, lineHeight: 1, letterSpacing: -2, color: isFocus ? cc : t.text, whiteSpace: 'nowrap'}}>{m.value}</div>
                  {m.change && (
                    <div
                      style={{
                        padding: '5px 14px', borderRadius: t.hard ? 4 : 999, background: `${cc}${t.dark ? '2a' : '1f'}`, border: `2px solid ${cc}`, color: cc,
                        fontFamily: t.mono, fontSize: 26, fontWeight: 800, whiteSpace: 'nowrap', opacity: chipP, transform: `scale(${0.7 + 0.3 * chipP})`, transformOrigin: 'right center',
                      }}
                    >
                      {sgn > 0 ? '▲ ' : sgn < 0 ? '▼ ' : ''}{m.change.replace(/^[+\-−▲▼]\s*/, sgn ? (sgn > 0 ? '+' : '−') : '')}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {verdict && (
          <div
            style={{
              marginTop: 26, padding: '20px 26px', borderRadius: Math.min(16, t.radius), background: vc, color: t.onAccent, fontFamily: t.display, fontWeight: 800,
              fontSize: 44, lineHeight: 1.15, opacity: verdictIn, transform: `translateY(${(1 - verdictIn) * 30}px)`, border: t.hard ? `3px solid ${t.text}` : undefined,
              boxShadow: t.hard ? `6px 6px 0 ${t.text}` : t.glow ? `0 0 40px ${vc}66` : undefined,
            }}
          >
            {verdict}
          </div>
        )}

        <div style={{...fadeUp(progress(frame, delay + 20, 12), 12), display: 'flex', alignItems: 'center', gap: 12, marginTop: 24, fontFamily: t.mono, fontSize: 26, fontWeight: 700, color: t.muted, letterSpacing: 1}}>
          <span style={{padding: '4px 12px', borderRadius: 6, background: t.text, color: t.bg, letterSpacing: 2}}>SOURCE</span>
          {source}
        </div>
      </div>
    </AbsoluteFill>
  );
};
