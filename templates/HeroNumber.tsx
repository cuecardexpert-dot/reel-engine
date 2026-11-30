import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {fadeUp, progress, useEnter} from './anim';
import {Logo} from './Logo';
import {CAPTION_TOP, SAFE, kickerStyle, tone, useTheme, type Tone} from './theme';

// Full-frame hero number: one figure as big as the frame allows, slammed in with a shake, a faint giant echo of it
// drifting behind, a kicker above and one line of context under it. Fills the band between the top safe zone and the
// captions — never a small card. Use for the hook number or the one figure the story turns on.
type Props = {
  value: string; // as shown: "₹570 Cr", "+25.4%", "3×"
  kicker?: string;
  context?: string;
  color?: Tone | string;
  logo?: string;
  // Count up to the number inside `value` (keeps prefix/suffix), e.g. {to: 570}.
  count?: {to: number; from?: number; decimals?: number; frames?: number};
  stamp?: {text: string; at: number; color?: Tone | string};
  at?: number; // frame the number lands
};

export const HeroNumber: React.FC<Props> = ({value, kicker, context, color = 'accent', logo, count, stamp, at = 2}) => {
  const t = useTheme();
  const {fps} = useVideoConfig();
  const frame = useCurrentFrame();
  const c = tone(t, color);
  const slam = spring({frame: frame - at, fps, config: {damping: 13, stiffness: 180}});
  const shake = frame >= at && frame < at + 8 ? Math.sin((frame - at) * 2.6) * (8 - (frame - at)) * 1.6 : 0;
  const kick = useEnter(Math.max(0, at - 6));
  const ctx = useEnter(at + 10);
  const stampIn = stamp ? spring({frame: frame - stamp.at, fps, config: {damping: 11, stiffness: 220}}) : 0;

  let shown = value;
  if (count) {
    const m = value.match(/^(.*?)([\d,.]+)(.*)$/);
    if (m) {
      const p = progress(frame, at, count.frames ?? 26);
      const v = (count.from ?? 0) + (count.to - (count.from ?? 0)) * p;
      shown = `${m[1]}${v.toLocaleString('en-IN', {minimumFractionDigits: count.decimals ?? 0, maximumFractionDigits: count.decimals ?? 0})}${m[3]}`;
    }
  }
  const len = Math.max(3, value.length);
  const size = Math.min(430, ((1850 / len) * 0.64) / Math.max(0.64, t.displayWidth));
  const band = CAPTION_TOP - SAFE.top;
  const drift = interpolate(frame, [0, 300], [0, -90]);

  return (
    <AbsoluteFill>
      {/* Echo: the same figure, huge and faint, drifting */}
      <div
        style={{
          position: 'absolute', top: SAFE.top + band * 0.18, left: -60 + drift, whiteSpace: 'nowrap',
          fontFamily: t.display, fontWeight: 900, fontSize: size * 1.9, lineHeight: 1, color: 'transparent',
          WebkitTextStroke: `3px ${c}`, opacity: 0.09 * slam, letterSpacing: -8,
        }}
      >
        {value}
      </div>
      <AbsoluteFill style={{top: SAFE.top, bottom: undefined, height: band, alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: `0 ${SAFE.side}px`}}>
        {logo && (
          <div style={{...fadeUp(kick), marginBottom: 34}}>
            <Logo name={logo} height={96} />
          </div>
        )}
        {kicker && <div style={{...fadeUp(kick), ...kickerStyle(t), marginBottom: 26, maxWidth: 900}}>{kicker}</div>}
        <div
          style={{
            fontFamily: t.display, fontWeight: 900, fontSize: size, lineHeight: 0.95, color: c, letterSpacing: -6,
            whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums',
            transform: `translateX(${shake}px) scale(${1.35 - 0.35 * slam})`, opacity: Math.min(1, slam * 1.4),
            textShadow: t.glow ? `0 0 90px ${c}66` : t.hard ? `10px 10px 0 ${t.text}` : `0 24px 60px ${c}33`,
          }}
        >
          {shown}
        </div>
        {context && (
          <div style={{...fadeUp(ctx), marginTop: 34, fontFamily: t.body, fontSize: 50, fontWeight: 700, color: t.text, lineHeight: 1.2, maxWidth: 900}}>
            {context}
          </div>
        )}
        {stamp && (
          <div
            style={{
              marginTop: 40, padding: '14px 30px', border: `6px solid ${tone(t, stamp.color ?? 'bad')}`, color: tone(t, stamp.color ?? 'bad'),
              fontFamily: t.display, fontWeight: 900, fontSize: 64, letterSpacing: 4, textTransform: 'uppercase',
              transform: `rotate(-6deg) scale(${2 - stampIn})`, opacity: stampIn, borderRadius: 10,
            }}
          >
            {stamp.text}
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
