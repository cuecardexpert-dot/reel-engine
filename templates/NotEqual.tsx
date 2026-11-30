import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {SAFE, headingStyle, tone, useTheme, type Tone} from './theme';

type Props = {
  left: string;
  right: string;
  // Frame the ≠ slams in.
  at: number;
  leftTone?: Tone | string;
  rightTone?: Tone | string;
  note?: string;
};

// "A ≠ B" clarifier: two terms stacked, a big ≠ slams between them.
export const NotEqual: React.FC<Props> = ({left, right, at, leftTone = 'good', rightTone = 'bad', note}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const l = progress(frame, 0, 12);
  const r = progress(frame, 8, 12);
  const s = progress(frame, at, 8);
  const shake = frame >= at + 6 && frame < at + 14 ? Math.sin(frame * 3) * (14 - (frame - at)) : 0;
  const word = (text: string, c: string, p: number) => (
    <div
      style={{
        ...t.card, ...fadeUp(p, 40), padding: '30px 50px', borderRadius: Math.min(t.radius, 30), textAlign: 'center',
        borderColor: t.hard ? t.text : c, borderWidth: t.hard ? undefined : 3, borderStyle: 'solid',
      }}
    >
      <div style={{...headingStyle(t, 84), color: c}}>{text}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: SAFE.top + 70, transform: `translateX(${shake}px)`}}>
      {word(left, tone(t, leftTone), l)}
      <div
        style={{
          fontFamily: t.display, fontSize: 240, fontWeight: 900, lineHeight: 1.15, height: 290, color: t.text, margin: '20px 0 30px',
          opacity: s, transform: `scale(${interpolate(s, [0, 1], [3, 1])}) rotate(${interpolate(s, [0, 1], [-30, 0])}deg)`,
          textShadow: t.glow ? `0 0 60px ${t.accent}88` : t.hard ? `8px 8px 0 ${t.accent}` : undefined,
        }}
      >
        ≠
      </div>
      {word(right, tone(t, rightTone), r)}
      {note && <div style={{...fadeUp(progress(frame, at + 12, 12)), marginTop: 40, fontFamily: t.body, fontSize: 34, fontWeight: 600, color: t.muted, textAlign: 'center', maxWidth: 860}}>{note}</div>}
    </AbsoluteFill>
  );
};
