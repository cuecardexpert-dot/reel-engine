import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {SAFE, headingStyle, kickerStyle, tone, useTheme, type Tone} from './theme';

export type TimelineItem = {date: string; title: string; sub?: string; at: number; color?: Tone | string};

type Props = {title?: string; items: TimelineItem[]};

// Vertical escalation timeline. Items appear at `at` (negative = already shown,
// so a follow-up scene can continue the same timeline). Latest item is highlighted.
export const Timeline: React.FC<Props> = ({title, items}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const shown = items.filter((it) => frame >= it.at);
  const latest = shown[shown.length - 1];
  const ROW = 200;
  const lineP = shown.length ? Math.min(1, (shown.length - 1 + progress(frame, latest.at, 14)) / Math.max(1, items.length - 1)) : 0;
  const latestColor = tone(t, latest?.color ?? 'accent');
  return (
    <AbsoluteFill style={{paddingTop: SAFE.top + 20, paddingLeft: SAFE.side}}>
      {title && <div style={{...fadeUp(progress(frame, items[0].at, 12)), ...kickerStyle(t), marginBottom: 40}}>{title}</div>}
      <div style={{position: 'relative'}}>
        <div style={{position: 'absolute', left: 22, top: 30, width: 6, height: (items.length - 1) * ROW, background: t.line, borderRadius: 3, opacity: t.hard ? 0.25 : 1}} />
        <div style={{position: 'absolute', left: 22, top: 30, width: 6, height: (items.length - 1) * ROW * lineP, background: latestColor, borderRadius: 3}} />
        {items.map((it, i) => {
          const p = progress(frame, it.at, 14);
          const active = it === latest;
          const color = tone(t, it.color ?? 'accent');
          return (
            <div key={i} style={{position: 'absolute', top: i * ROW, left: 0, display: 'flex', gap: 36, opacity: p, transform: `translateX(${(1 - p) * 60}px)`}}>
              <div
                style={{
                  width: 50, height: 50, marginTop: 8, borderRadius: t.hard ? 4 : 25,
                  background: active ? color : t.panel2, border: `5px solid ${active ? (t.hard ? t.text : color) : t.line}`,
                  boxShadow: active && t.glow ? `0 0 40px ${color}` : 'none',
                }}
              />
              <div style={{width: 760, opacity: active ? 1 : 0.5}}>
                <div style={{fontFamily: t.mono, fontSize: 26, fontWeight: 800, letterSpacing: 3, color}}>{it.date}</div>
                <div style={{...headingStyle(t, 52), marginTop: 4}}>{it.title}</div>
                {it.sub && <div style={{fontFamily: t.body, fontSize: 32, fontWeight: 500, color: t.muted, marginTop: 6}}>{it.sub}</div>}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
