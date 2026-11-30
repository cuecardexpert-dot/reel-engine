import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {fadeUp, useEnter} from './anim';
import {Logo} from './Logo';
import {CAPTION_TOP, SAFE, kickerStyle, tone, useTheme, type Tone} from './theme';

// Full-frame face-off: the screen splits into two coloured halves (left / right), each with a logo or name, one big
// value and a short label; a VS badge slams into the seam and, at `winnerAt`, the winning side glows and the other dims.
// For rivalries, before/after, "you vs the company". Fills the whole band above the captions.
type Side = {name: string; logo?: string; value: string; label?: string; color?: Tone | string; at?: number};
type Props = {left: Side; right: Side; kicker?: string; winner?: 'left' | 'right'; winnerAt?: number; vsAt?: number};

export const VersusSplit: React.FC<Props> = ({left, right, kicker, winner, winnerAt = 60, vsAt = 10}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const k = useEnter(0);
  const vs = spring({frame: frame - vsAt, fps, config: {damping: 10, stiffness: 240}});
  const win = winner ? spring({frame: frame - winnerAt, fps, config: {damping: 200}}) : 0;
  const top = SAFE.top + (kicker ? 90 : 0);
  const h = CAPTION_TOP - 40 - top;

  const half = (s: Side, side: 'left' | 'right') => {
    const c = tone(t, s.color ?? (side === 'left' ? 'blue' : 'bad'));
    const slide = spring({frame: frame - (s.at ?? (side === 'left' ? 0 : 5)), fps, config: {damping: 18}});
    const val = useEnterLocal(frame, (s.at ?? (side === 'left' ? 0 : 5)) + 10, fps);
    const isWin = winner === side;
    const dimmed = winner && !isWin ? win : 0;
    const len = Math.max(3, s.value.length);
    const size = Math.min(190, (880 / len) * (0.64 / Math.max(0.64, t.displayWidth)));
    return (
      <div
        style={{
          position: 'absolute', top, height: h, width: 500, [side]: 20, borderRadius: 28, overflow: 'hidden',
          background: `linear-gradient(180deg, ${c}${t.dark ? '33' : '22'} 0%, ${c}${t.dark ? '14' : '0d'} 100%)`,
          border: `${t.hard ? 6 : 3}px solid ${c}${isWin ? '' : '88'}`,
          boxShadow: isWin ? `0 0 ${80 * win}px ${c}66` : t.hard ? `10px 10px 0 ${t.text}` : 'none',
          transform: `translateX(${(1 - slide) * (side === 'left' ? -560 : 560)}px) scale(${1 + 0.03 * (isWin ? win : 0)})`,
          opacity: 1 - 0.55 * dimmed, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 30, textAlign: 'center',
        }}
      >
        <div style={{height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          {s.logo ? <Logo name={s.logo} height={100} maxWidth={380} /> : <div style={{fontFamily: t.display, fontWeight: 800, fontSize: 64, color: t.text}}>{s.name}</div>}
        </div>
        {s.logo && <div style={{marginTop: 14, fontFamily: t.body, fontWeight: 700, fontSize: 36, color: t.muted}}>{s.name}</div>}
        <div style={{...fadeUp(val, 50), marginTop: 60, fontFamily: t.display, fontWeight: 900, fontSize: size, lineHeight: 1, color: c, letterSpacing: -4, whiteSpace: 'nowrap'}}>{s.value}</div>
        {s.label && <div style={{...fadeUp(val), marginTop: 26, fontFamily: t.body, fontWeight: 700, fontSize: 40, lineHeight: 1.2, color: t.text}}>{s.label}</div>}
      </div>
    );
  };

  return (
    <AbsoluteFill>
      {kicker && <div style={{...fadeUp(k), ...kickerStyle(t), position: 'absolute', top: SAFE.top, left: 0, right: 0, textAlign: 'center'}}>{kicker}</div>}
      {half(left, 'left')}
      {half(right, 'right')}
      <div data-qa="overlay-ok"
        style={{
          position: 'absolute', top: top + h / 2 - 85, left: 540 - 85, width: 170, height: 170, borderRadius: 85,
          background: t.text, color: t.bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: t.display, fontWeight: 900, fontSize: 76, letterSpacing: -2,
          transform: `scale(${vs}) rotate(${(1 - vs) * -40}deg)`, boxShadow: `0 0 0 14px ${t.bg}`,
        }}
      >
        VS
      </div>
    </AbsoluteFill>
  );
};

const useEnterLocal = (frame: number, delay: number, fps: number) => spring({frame: frame - delay, fps, config: {damping: 200}});
