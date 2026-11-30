import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {kickerStyle, useTheme} from './theme';

type Props = {
  kicker?: string;
  // Belt starts slowing at `stopAt` and is fully stopped `decel` frames later.
  stopAt: number;
  decel?: number;
  stamp?: string;
  stampAt?: number;
  item?: 'dropper' | 'box';
};

const W = 1080;
const BELT_Y = 520;
const SPEED = 9;
const GAP = 190;

// Hero visual: products moving on a conveyor that grinds to a halt, then a stamp slams down.
export const ProductionLine: React.FC<Props> = ({kicker, stopAt, decel = 28, stamp = 'HALTED', stampAt, item = 'dropper'}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const tau = Math.max(0, Math.min(frame - stopAt, decel));
  const pos = SPEED * Math.min(frame, stopAt) + (frame > stopAt ? SPEED * (tau - (tau * tau) / (2 * decel)) : 0);
  const stopped = frame >= stopAt + decel;
  const sAt = stampAt ?? stopAt + decel + 2;
  const sp = progress(frame, sAt, 6);
  const paper = t.hard;
  const ink = paper ? t.text : t.dark ? '#0B0E13' : '#334155';
  const belt = t.dark ? '#1A202A' : paper ? t.panel : '#E2E8F0';
  const lamp = stopped ? (Math.floor(frame / 6) % 2 ? t.bad : `${t.bad}55`) : t.good;
  const shake = frame >= sAt && frame < sAt + 8 ? Math.sin(frame * 3) * (8 - (frame - sAt)) : 0;

  const items: React.ReactNode[] = [];
  for (let i = -1; i < W / GAP + 2; i++) {
    const x = ((i * GAP + pos) % (W + GAP)) - GAP / 2;
    items.push(
      <g key={i} transform={`translate(${x}, ${BELT_Y - 8})`}>
        {item === 'dropper' ? (
          <>
            <rect x={-36} y={-150} width={72} height={150} rx={18} fill={t.panel} stroke={ink} strokeWidth={paper ? 5 : 3} />
            <rect x={-36} y={-95} width={72} height={52} fill={t.accent} opacity={0.9} />
            <path d="M-18 -150 L-10 -196 L10 -196 L18 -150 Z" fill={t.panel2} stroke={ink} strokeWidth={paper ? 5 : 3} />
            <rect x={-6} y={-226} width={12} height={32} rx={6} fill={t.bad} />
          </>
        ) : (
          <rect x={-60} y={-120} width={120} height={120} rx={10} fill={t.panel} stroke={ink} strokeWidth={4} />
        )}
      </g>,
    );
  }

  return (
    <AbsoluteFill style={{alignItems: 'center'}}>
      {kicker && <div style={{...fadeUp(progress(frame, 0, 10)), ...kickerStyle(t), position: 'absolute', top: 230}}>{kicker}</div>}
      <svg width={W} height={900} viewBox={`0 0 ${W} 900`} style={{position: 'absolute', top: 120, transform: `translateX(${shake}px)`}}>
        {/* status lamp */}
        <rect x={W / 2 - 4} y={190} width={8} height={70} fill={ink} />
        <circle cx={W / 2} cy={185} r={26} fill={lamp} stroke={ink} strokeWidth={4} />
        {!stopped && <circle cx={W / 2} cy={185} r={26 + ((frame % 20) / 20) * 24} fill="none" stroke={t.good} strokeWidth={3} opacity={1 - (frame % 20) / 20} />}
        {stopped && t.glow && <circle cx={W / 2} cy={185} r={60} fill={t.bad} opacity={0.15} />}
        {items}
        {/* belt */}
        <rect x={-20} y={BELT_Y} width={W + 40} height={60} rx={30} fill={belt} stroke={ink} strokeWidth={paper ? 5 : 3} />
        {Array.from({length: 9}, (_, i) => {
          const cx = 60 + i * 120;
          const a = (pos / 24) % (2 * Math.PI);
          return (
            <g key={i} transform={`translate(${cx}, ${BELT_Y + 30}) rotate(${(a * 180) / Math.PI})`}>
              <circle r={20} fill={t.panel2} stroke={ink} strokeWidth={3} />
              <line x1={-16} y1={0} x2={16} y2={0} stroke={ink} strokeWidth={4} />
            </g>
          );
        })}
        <rect x={0} y={BELT_Y + 62} width={W} height={10} fill={ink} opacity={0.15} />
      </svg>
      {sp > 0 && (
        <div
          style={{
            position: 'absolute', top: 420, padding: '18px 44px', border: `10px solid ${t.bad}`, borderRadius: 14,
            color: t.bad, fontFamily: t.display, fontSize: 130, fontWeight: 900, letterSpacing: 6,
            background: t.dark ? 'rgba(10,6,8,0.75)' : 'rgba(255,255,255,0.85)',
            transform: `rotate(-8deg) scale(${interpolate(sp, [0, 1], [2.2, 1])})`, opacity: sp,
            boxShadow: t.glow ? `0 0 60px ${t.bad}66` : undefined,
          }}
        >
          {stamp}
        </div>
      )}
    </AbsoluteFill>
  );
};
