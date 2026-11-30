import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {SAFE, headingStyle, kickerStyle, tone, useTheme, type Tone} from './theme';

export type Stat = {kicker: string; value: string; sub?: string; color?: Tone | string; trend?: 'up' | 'down'; at: number};

type Props = {top: Stat; bottom: Stat; divider?: {text: string; at: number}};

// Two contrasting numbers stacked (e.g. GDP 7% ↑ vs inflation 6.09% ↑) with an optional "BUT…" divider.
export const StatPair: React.FC<Props> = ({top, bottom, divider}) => {
  const t = useTheme();
  const frame = useCurrentFrame();

  const block = (s: Stat) => {
    const p = progress(frame, s.at, 14);
    const c = tone(t, s.color ?? 'accent');
    const pop = interpolate(progress(frame, s.at, 8), [0, 0.7, 1], [0.7, 1.06, 1]);
    return (
      <div
        style={{
          ...t.card, ...fadeUp(p, 50), width: 1080 - SAFE.side * 2, padding: '36px 44px', borderRadius: Math.min(t.radius, 32),
          borderLeft: `12px solid ${c}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={kickerStyle(t)}>{s.kicker}</div>
          <div style={{...headingStyle(t, 170), color: c, lineHeight: 1, letterSpacing: -4, transform: `scale(${pop})`, transformOrigin: 'left center', marginTop: 8}}>{s.value}</div>
          {s.sub && <div style={{fontFamily: t.body, fontSize: 32, fontWeight: 600, color: t.muted, marginTop: 8}}>{s.sub}</div>}
        </div>
        {s.trend && (
          <svg width="130" height="130" viewBox="0 0 100 100" style={{opacity: p, transform: `translateY(${(1 - p) * (s.trend === 'up' ? 30 : -30)}px)`}}>
            <circle cx="50" cy="50" r="46" fill={`${c}22`} />
            <path d={s.trend === 'up' ? 'M50 24 L74 54 H58 V76 H42 V54 H26 Z' : 'M50 76 L74 46 H58 V24 H42 V46 H26 Z'} fill={c} />
          </svg>
        )}
      </div>
    );
  };

  const d = divider ? progress(frame, divider.at, 10) : 0;
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: SAFE.top + 30}}>
      {block(top)}
      <div style={{height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        {divider && (
          <div
            style={{
              fontFamily: t.display, fontWeight: 900, fontSize: 64, letterSpacing: 2, color: t.onAccent, background: t.accent,
              padding: '8px 36px', borderRadius: Math.min(t.radius, 999), opacity: d, transform: `scale(${interpolate(d, [0, 1], [1.6, 1])}) rotate(-3deg)`,
              border: t.hard ? `4px solid ${t.text}` : undefined, boxShadow: t.hard ? `6px 6px 0 ${t.text}` : undefined,
            }}
          >
            {divider.text}
          </div>
        )}
      </div>
      {block(bottom)}
    </AbsoluteFill>
  );
};
