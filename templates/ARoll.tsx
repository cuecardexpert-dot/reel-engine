import React from 'react';
import {AbsoluteFill, OffthreadVideo, interpolate, useCurrentFrame} from 'remotion';
import {Presenter} from './Presenter';
import {useTheme} from './theme';

type Props = {
  dur: number;
  framing?: string;
  // Base zoom (1.1 = 110% punch-in). A slow 4% push is added on top.
  punch?: number;
  // When set, plays the real talking-head clip; otherwise the stand-in cartoon host (Presenter) speaks the line.
  src?: string;
  trimBefore?: number;
  // Stand-in host framing when there's no clip: 'full' (default) or 'split' (Split's lower half).
  host?: 'full' | 'split';
  children?: React.ReactNode;
};

export const ARoll: React.FC<Props> = ({dur, framing = 'MCU', punch = 1, src, trimBefore = 0, host = 'full', children}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const scale = punch * interpolate(frame, [0, dur], [1, 1.04]);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: t.bg}}>
      <AbsoluteFill style={{transform: `scale(${scale})`}}>
        {src ? (
          <OffthreadVideo src={src} trimBefore={trimBefore} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        ) : (
          <Presenter mode={host} />
        )}
      </AbsoluteFill>
      {children}
    </AbsoluteFill>
  );
};
