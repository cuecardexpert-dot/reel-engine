import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {SAFE, headingStyle, useTheme} from './theme';

type Icon = 'shield' | 'market' | 'export';

type Props = {
  lead: string;
  struck: string;
  strikeAt?: number;
  items: {title: string; icon: Icon; at: number}[];
};

const icons: Record<Icon, React.ReactNode> = {
  shield: <path d="M50 8 L86 22 V50 C86 72 70 87 50 93 C30 87 14 72 14 50 V22 Z" fill="none" strokeWidth="8" strokeLinejoin="round" />,
  market: (
    <g fill="none" strokeWidth="8">
      <circle cx="50" cy="50" r="38" />
      <circle cx="50" cy="50" r="20" />
      <circle cx="50" cy="50" r="4" fill="currentColor" />
    </g>
  ),
  export: <path d="M18 82 L80 20 M80 20 H42 M80 20 V58" fill="none" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />,
};

// Takeaway stack: a struck-out misconception followed by numbered pillars.
export const Pillars: React.FC<Props> = ({lead, struck, strikeAt = 12, items}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const s = progress(frame, strikeAt, 10);
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: SAFE.top + 30}}>
      <div style={{...fadeUp(progress(frame, 0, 12)), textAlign: 'center', marginBottom: 50}}>
        <div style={headingStyle(t, 54)}>{lead}</div>
        <div style={{...headingStyle(t, 66), position: 'relative', display: 'inline-block', color: s > 0.5 ? t.muted : t.text, marginTop: 6}}>
          {struck}
          <div style={{position: 'absolute', left: -10, right: -10, top: '52%', height: 9, borderRadius: 5, background: t.bad, transformOrigin: 'left', transform: `scaleX(${s})`}} />
        </div>
      </div>
      {items.map((it, i) => {
        const p = progress(frame, it.at, 12);
        return (
          <div
            key={it.title}
            style={{
              ...t.card,
              ...fadeUp(p, 50),
              width: 900, display: 'flex', alignItems: 'center', gap: 32, padding: '30px 36px', marginBottom: 26,
              borderRadius: Math.min(t.radius, 30),
              ...(p > 0.9 && !t.hard ? {borderColor: t.good} : {}),
            }}
          >
            <div style={{width: 100, height: 100, borderRadius: Math.min(24, t.radius), background: t.hard ? t.highlight : `${t.good}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: t.hard ? t.text : t.good}}>
              <svg width="64" height="64" viewBox="0 0 100 100" stroke="currentColor">
                {icons[it.icon]}
              </svg>
            </div>
            <div>
              <div style={{fontFamily: t.mono, fontSize: 26, fontWeight: 800, color: t.hard ? t.accent : t.good, letterSpacing: 3}}>0{i + 1}</div>
              <div style={{...headingStyle(t, 50)}}>{it.title}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
