import React from 'react';
import {AbsoluteFill, OffthreadVideo} from 'remotion';
import {useEnter} from './anim';
import {Presenter} from './Presenter';
import {CAPTION_TOP, SAFE, useTheme} from './theme';

export type BubbleCorner = 'tl' | 'tr' | 'bl' | 'br';

const SIZE = 210;

// Small circular talking-head shown over full-graphic scenes so the viewer keeps a face.
// Without `src` the stand-in cartoon host (Presenter) speaks in the bubble.
export const FaceBubble: React.FC<{corner: BubbleCorner; src?: string; trimBefore?: number}> = ({corner, src, trimBefore}) => {
  const t = useTheme();
  const p = useEnter(4, 14);
  const top = corner.startsWith('t') ? SAFE.top + 20 : CAPTION_TOP - SIZE - 30;
  const side = corner.endsWith('l') ? {left: SAFE.side} : {right: SAFE.side};
  const ring = t.hard ? t.text : t.accent;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute', top, ...side, width: SIZE, height: SIZE, borderRadius: SIZE / 2, overflow: 'hidden',
          border: `6px solid ${ring}`, background: t.dark ? '#1B212C' : '#D5DAE4',
          boxShadow: t.hard ? `8px 8px 0 ${t.text}` : t.glow ? `0 0 40px ${ring}66` : '0 20px 50px rgba(15,23,42,0.25)',
          transform: `scale(${p})`,
        }}
      >
        {src ? (
          <OffthreadVideo src={src} trimBefore={trimBefore} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        ) : (
          <Presenter mode="bubble" />
        )}
      </div>
    </AbsoluteFill>
  );
};
