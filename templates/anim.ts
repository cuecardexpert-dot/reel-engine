import type {CSSProperties} from 'react';
import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

// 0 → 1 spring starting at `delay` frames.
export const useEnter = (delay = 0, damping = 200) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping}});
};

// Clamped 0 → 1 over [start, start + len], ease-out by default.
export const progress = (frame: number, start: number, len: number, easing = Easing.out(Easing.cubic)) =>
  interpolate(frame, [start, start + len], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });

export const fadeUp = (p: number, dist = 40): CSSProperties => ({
  opacity: p,
  transform: `translateY(${(1 - p) * dist}px)`,
});
