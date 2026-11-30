import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {fadeUp, progress, useEnter} from './anim';
import {Logo} from './Logo';
import {SAFE, headingStyle, kickerStyle, tone, useTheme, type Tone} from './theme';

type Props = {
  company: string;
  // Logo-library name if different from `company`.
  logo?: string;
  round: string; // "Series C", "IPO", "Pre-seed"
  amount: string; // "$350M" / "₹2,900 Cr"
  valuation?: string; // "$5B"
  // Change vs last round ("2x since 2024", "down-round −40%").
  valuationNote?: string;
  investors?: string[];
  // Investors that led; highlighted and placed first.
  leads?: string[];
  date?: string;
  // Extra line: what the money is for.
  use?: string;
  color?: Tone | string;
  delay?: number;
};

const W = 1080 - SAFE.side * 2;

// One card for a funding/IPO round: logo, round pill, amount slamming in, valuation row and investor chips.
// Investors use the logo library when available, text chips otherwise.
export const FundingRound: React.FC<Props> = ({company, logo, round, amount, valuation, valuationNote, investors = [], leads = [], date, use, color = 'good', delay = 2}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const c = tone(t, color);
  const card = useEnter(delay);
  const slam = useEnter(delay + 14, 10);
  const ordered = [...leads, ...investors.filter((i) => !leads.includes(i))];
  const down = valuationNote && /down|−|-\d/.test(valuationNote);

  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 230}}>
      <div style={{width: W, padding: 52, borderRadius: t.radius, ...t.card, opacity: card, transform: `translateY(${(1 - card) * 120}px)`}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
            <Logo name={logo ?? company} height={70} maxWidth={360} />
          </div>
          <div style={{padding: '10px 22px', borderRadius: t.hard ? 4 : 999, background: c, color: t.onAccent, fontFamily: t.kicker, fontSize: 28, fontWeight: 800, letterSpacing: 2, textTransform: 'uppercase', whiteSpace: 'nowrap', border: t.hard ? `3px solid ${t.text}` : undefined}}>
            {round}
          </div>
        </div>

        <div style={{marginTop: 40, ...kickerStyle(t)}}>{date ? `Raised · ${date}` : 'Raised'}</div>
        <div
          style={{
            fontFamily: t.display, fontWeight: 900, fontSize: Math.min(190, 1300 / amount.length), lineHeight: 1, letterSpacing: -4, color: c,
            marginTop: 8, transform: `scale(${1.4 - 0.4 * slam})`, transformOrigin: 'left center', opacity: slam,
            textShadow: t.glow ? `0 0 60px ${c}66` : t.hard ? `5px 5px 0 ${t.text}` : undefined,
          }}
        >
          {amount}
        </div>
        {use && <div style={{...fadeUp(progress(frame, delay + 26, 12), 16), fontFamily: t.body, fontSize: 34, fontWeight: 600, color: t.text, marginTop: 14}}>{use}</div>}

        {valuation && (
          <div style={{...fadeUp(progress(frame, delay + 30, 12), 16), display: 'flex', alignItems: 'baseline', gap: 18, marginTop: 34, paddingTop: 28, borderTop: `2px solid ${t.hard ? t.text : t.line}`}}>
            <span style={{fontFamily: t.body, fontSize: 32, fontWeight: 600, color: t.muted}}>Valuation</span>
            <span style={{...headingStyle(t, 64)}}>{valuation}</span>
            {valuationNote && <span style={{marginLeft: 'auto', fontFamily: t.mono, fontSize: 26, fontWeight: 800, color: down ? t.bad : t.good}}>{down ? '▼' : '▲'} {valuationNote}</span>}
          </div>
        )}

        {ordered.length > 0 && (
          <div style={{marginTop: 34}}>
            <div style={{...kickerStyle(t), fontSize: 26, marginBottom: 16, opacity: progress(frame, delay + 36, 10)}}>Investors</div>
            <div style={{display: 'flex', flexWrap: 'wrap', gap: 14}}>
              {ordered.map((name, i) => {
                const p = progress(frame, delay + 40 + i * 5, 10);
                const lead = leads.includes(name);
                return (
                  <div
                    key={name}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10, padding: '10px 20px', borderRadius: t.hard ? 4 : 999,
                      background: lead ? `${c}22` : t.panel2, border: `2px solid ${lead ? c : t.hard ? t.text : t.line}`,
                      fontFamily: t.body, fontSize: 30, fontWeight: 700, color: t.text, opacity: p, transform: `scale(${0.8 + 0.2 * p})`,
                    }}
                  >
                    {name}
                    {lead && <span style={{fontFamily: t.mono, fontSize: 26, fontWeight: 800, color: c, letterSpacing: 1}}>LEAD</span>}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
