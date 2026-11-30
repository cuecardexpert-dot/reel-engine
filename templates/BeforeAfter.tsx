import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {progress} from './anim';
import {SAFE, headingStyle, useTheme} from './theme';

type Side = {label: string; title: string; items: string[]};

type Props = {
  before: Side;
  after: Side;
  // Frame the "after" card arrives; the "before" card dims.
  switchAt: number;
};

// Two stacked cards: what it was → what it's becoming, with an arrow between.
export const BeforeAfter: React.FC<Props> = ({before, after, switchAt}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const b = progress(frame, 0, 14);
  const a = progress(frame, switchAt, 14);
  const arrow = progress(frame, switchAt - 8, 10);

  const card = (side: Side, p: number, active: boolean, dim: number) => (
    <div
      style={{
        ...t.card,
        width: 1080 - SAFE.side * 2, padding: '34px 40px', borderRadius: Math.min(t.radius, 32),
        opacity: p * (1 - dim * 0.5), transform: `translateY(${(1 - p) * 60}px) scale(${1 - dim * 0.04})`,
        ...(active ? {borderColor: t.hard ? t.text : t.accent, borderWidth: t.hard ? undefined : 3, borderStyle: 'solid'} : {}),
        boxShadow: active && t.glow ? `0 0 60px ${t.accent}44` : t.card.boxShadow,
      }}
    >
      <div style={{fontFamily: t.mono, fontSize: 26, fontWeight: 800, letterSpacing: 3, color: active ? t.accent : t.muted}}>{side.label}</div>
      <div style={{...headingStyle(t, 58), marginTop: 6, color: active ? t.text : t.muted}}>{side.title}</div>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 22}}>
        {side.items.map((it, i) => (
          <div
            key={it}
            style={{
              padding: '12px 22px', borderRadius: Math.min(t.radius, 999), fontFamily: t.body, fontSize: 30, fontWeight: 700,
              background: active ? (t.dark ? `${t.accent}22` : t.highlight) : t.panel2, color: active && !t.dark ? t.onHighlight : t.text,
              opacity: progress(frame, (active ? switchAt : 0) + 8 + i * 5, 8),
            }}
          >
            {it}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: SAFE.top + 20}}>
      {card(before, b, false, a)}
      <svg width="90" height="110" viewBox="0 0 90 110" style={{opacity: arrow, margin: '10px 0'}}>
        <line x1="45" y1="8" x2="45" y2={8 + 70 * arrow} stroke={t.accent} strokeWidth="10" strokeLinecap="round" />
        <path d="M20 70 L45 98 L70 70" fill="none" stroke={t.accent} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {card(after, a, true, 0)}
    </AbsoluteFill>
  );
};
