import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {SAFE, kickerStyle, tone, useTheme, type Tone} from './theme';

type Props = {
  title?: string;
  tags: {text: string; at: number}[];
  color?: Tone | string;
  top?: number;
};

// Sticker-like tags that pop in one by one (symptoms, features, reasons...).
export const TagStack: React.FC<Props> = ({title, tags, color = 'accent', top = SAFE.top + 60}) => {
  const t = useTheme();
  const c = tone(t, color);
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: top}}>
      {title && <div style={{...fadeUp(progress(frame, 0, 12)), ...kickerStyle(t), marginBottom: 46}}>{title}</div>}
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 26, width: 940}}>
        {tags.map((tag, i) => {
          const p = progress(frame, tag.at, 10);
          const pop = interpolate(p, [0, 0.7, 1], [0.4, 1.12, 1]);
          return (
            <div
              key={tag.text}
              style={{
                ...t.card,
                opacity: p,
                transform: `scale(${pop}) rotate(${i % 2 ? 2.5 : -2.5}deg)`,
                borderRadius: Math.min(t.radius, 999),
                padding: '26px 40px',
                fontFamily: t.display, fontWeight: t.displayWeight, fontSize: 56, letterSpacing: t.displaySpacing / 2, color: t.text,
                borderColor: t.hard ? t.text : c,
                borderWidth: t.hard ? undefined : 3,
                borderStyle: 'solid',
              }}
            >
              {tag.text}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
