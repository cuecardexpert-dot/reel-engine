import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {Logo} from './Logo';
import {SAFE, headingStyle, kickerStyle, tone, useTheme, type Tone} from './theme';

export type RankItem = {name: string; value: number; display: string; logo?: string; sub?: string; color?: Tone | string};

type Props = {
  title?: string;
  headline?: string;
  // Already sorted, #1 first.
  items: RankItem[];
  // Index to spotlight (e.g. the Indian company in a global list).
  highlight?: number;
  // 'countdown' reveals the last place first and #1 last (best for suspense).
  reveal?: 'top-down' | 'countdown';
  // Show the logo instead of the name when the library has one.
  logos?: boolean;
  delay?: number;
  stagger?: number;
};

const W = 1080 - SAFE.side * 2;

// Ranked list (top 5 unicorns, richest Indians, biggest IPOs) with proportional bars.
// Countdown mode builds suspense: #5 → #1, and #1 gets a crown.
export const Leaderboard: React.FC<Props> = ({title, headline, items, highlight, reveal = 'countdown', logos = true, delay = 6, stagger = 14}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const max = Math.max(...items.map((i) => i.value)) || 1;
  const n = items.length;
  const rowH = Math.min(170, (1330 - SAFE.top - 220) / n);
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: SAFE.top + 10}}>
      {title && <div style={{...fadeUp(progress(frame, 0, 12)), ...kickerStyle(t), textAlign: 'center'}}>{title}</div>}
      {headline && <div style={{...fadeUp(progress(frame, 3, 12)), ...headingStyle(t, 60), textAlign: 'center', maxWidth: W, marginTop: 12}}>{headline}</div>}
      <div style={{width: W, marginTop: 34, display: 'flex', flexDirection: 'column', gap: 16}}>
        {items.map((it, i) => {
          const order = reveal === 'countdown' ? n - 1 - i : i;
          const at = delay + order * stagger;
          const p = progress(frame, at, 16);
          const bar = progress(frame, at + 4, 22);
          const hot = highlight === i || (highlight == null && i === 0);
          const c = tone(t, it.color ?? (hot ? 'accent' : 'muted'));
          return (
            <div
              key={it.name}
              style={{
                position: 'relative', height: rowH - 16, display: 'flex', alignItems: 'center', gap: 22, padding: '0 26px',
                borderRadius: Math.min(t.radius, 24), background: hot ? `${c}1f` : t.panel, border: `${t.hard ? 4 : 2}px solid ${hot ? c : t.hard ? t.text : t.line}`,
                boxShadow: t.hard ? `6px 6px 0 ${t.text}` : hot && t.glow ? `0 0 40px ${c}33` : undefined,
                opacity: p, transform: `translateX(${(1 - p) * 120}px)`, overflow: 'hidden',
              }}
            >
              <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${(it.value / max) * 100 * bar}%`, background: `${c}${t.dark ? '26' : '1c'}`}} />
              <div style={{position: 'relative', width: 70, fontFamily: t.display, fontWeight: 900, fontSize: 56, color: hot ? c : t.muted, textAlign: 'center'}}>
                {i === 0 && <span style={{position: 'absolute', top: -34, left: 18, fontSize: 30, opacity: progress(frame, at + 14, 8)}}>👑</span>}
                {i + 1}
              </div>
              <div style={{position: 'relative', flex: 1, minWidth: 0}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
                  {logos && it.logo && <Logo name={it.logo} height={Math.min(46, rowH * 0.32)} maxWidth={170} />}
                  <div style={{...headingStyle(t, 42), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{it.name}</div>
                </div>
                {it.sub && <div style={{fontFamily: t.body, fontSize: 26, fontWeight: 600, color: t.muted, marginTop: 4, whiteSpace: 'nowrap'}}>{it.sub}</div>}
              </div>
              <div style={{position: 'relative', fontFamily: t.display, fontWeight: 900, fontSize: 50, color: hot ? c : t.text, letterSpacing: -1, whiteSpace: 'nowrap'}}>{it.display}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
