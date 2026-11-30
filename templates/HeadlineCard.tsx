import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {fadeUp, progress, useEnter} from './anim';
import {Logo} from './Logo';
import {SAFE, headingStyle, useTheme} from './theme';

type Props = {
  kicker: string;
  headline: string;
  // Phrase inside `headline` that gets a marker sweep.
  highlight?: string;
  meta?: string;
  source?: string;
  // Company name or logo-library id; pulled from assets/logos (text label if the library has no file).
  logo?: string;
};

export const HeadlineCard: React.FC<Props> = ({kicker, headline, highlight, meta, source, logo}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const card = useEnter(0);
  const hi = highlight ? headline.indexOf(highlight) : -1;
  const parts =
    hi >= 0
      ? [
          {text: headline.slice(0, hi), mark: false},
          {text: highlight!, mark: true},
          {text: headline.slice(hi + highlight!.length), mark: false},
        ]
      : [{text: headline, mark: false}];
  const sweep = progress(frame, 26, 14);
  const on = sweep >= 1;
  let w = 0;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 260}}>
      <div
        style={{
          width: 1080 - SAFE.side * 2,
          padding: 56,
          borderRadius: t.radius,
          ...t.card,
          opacity: card,
          transform: `translateY(${(1 - card) * 120}px) rotate(${t.hard ? (1 - card) * 3 - 1 : 0}deg)`,
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 24, marginBottom: 36}}>
          {logo && <Logo name={logo} height={64} />}
          <div style={{display: 'flex', alignItems: 'center', gap: 12, fontFamily: t.kicker, fontSize: 26, fontWeight: 700, letterSpacing: 3, color: t.accent, textTransform: 'uppercase'}}>
            <span style={{width: 14, height: 14, borderRadius: 7, background: t.bad}} />
            {kicker}
          </div>
        </div>
        <div style={headingStyle(t, 76)}>
          {parts.map((part, pi) =>
            part.text
              .split(/(\s+)/)
              .filter((s) => s.length)
              .map((s, si) => {
                if (/^\s+$/.test(s)) return <span key={`${pi}-${si}`} style={{background: part.mark && on ? t.highlight : undefined}}> </span>;
                const p = wordIn(frame, 6 + w++ * 2);
                return (
                  <span
                    key={`${pi}-${si}`}
                    style={{
                      display: 'inline-block',
                      ...fadeUp(p, 30),
                      color: part.mark && sweep > 0.5 ? t.onHighlight : t.text,
                      backgroundImage: part.mark ? `linear-gradient(${t.highlight}, ${t.highlight})` : undefined,
                      backgroundRepeat: 'no-repeat',
                      backgroundSize: part.mark ? `${sweep * 100}% 100%` : undefined,
                    }}
                  >
                    {s}
                  </span>
                );
              }),
          )}
        </div>
        <div style={{...fadeUp(progress(frame, 30, 14)), display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 44, paddingTop: 30, borderTop: `2px solid ${t.line}`}}>
          {meta && (
            <div style={{display: 'flex', alignItems: 'center', gap: 10, fontFamily: t.body, fontSize: 34, fontWeight: 600, color: t.text}}>
              <svg width="34" height="34" viewBox="0 0 24 24">
                <path d="M12 2C8 2 5 5 5 9c0 5 7 13 7 13s7-8 7-13c0-4-3-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z" fill={t.accent} />
              </svg>
              {meta}
            </div>
          )}
          {source && <div style={{fontFamily: t.mono, fontSize: 26, fontWeight: 500, color: t.muted}}>{source}</div>}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Per-word stagger (plain function, safe inside map).
const wordIn = (frame: number, delay: number) => progress(frame, delay, 10);
