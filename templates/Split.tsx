import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ARoll} from './ARoll';
import {Background} from './Background';
import {useTheme} from './theme';

const MID = 960;

// Graphic on top, talking head on the bottom half. Counts as on-camera time.
export const Split: React.FC<{dur: number; top: React.ReactNode; framing?: string; src?: string; trimBefore?: number}> = ({dur, top, framing = 'MCU · lower half', src, trimBefore}) => {
  const t = useTheme();
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: MID, left: 0, right: 0, bottom: 0, overflow: 'hidden'}}>
        <ARoll dur={dur} framing={framing} src={src} trimBefore={trimBefore} host="split" />
      </div>
      <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: MID, overflow: 'hidden'}}>
        <Background />
        {top}
      </div>
      {t.hard ? (
        <div style={{position: 'absolute', top: MID - 4, left: 0, right: 0, height: 8, background: t.text}} />
      ) : (
        <div style={{position: 'absolute', top: MID - 3, left: 0, right: 0, height: 6, background: `linear-gradient(90deg, transparent, ${t.accent}, transparent)`}} />
      )}
    </AbsoluteFill>
  );
};
