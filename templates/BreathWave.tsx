import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {FPS, SAFE, kickerStyle, useTheme} from './theme';

type Props = {
  title?: string;
  // Pause windows in scene seconds: [start, end]. The signal flattens inside them.
  pauses: [number, number][];
  // Seconds per breath (stylised; faster than real life for readability).
  period?: number;
  counterLabel?: string;
};

const LEFT = SAFE.side;
const WIDTH = 1080 - SAFE.side * 2;
const GRAPH_H = 440;
const PX_PER_SEC = 190;

// Live breathing monitor: the signal draws in real time up to a playhead,
// flattens during pauses (red bands), and a counter ticks up per pause.
export const BreathWave: React.FC<Props> = ({title, pauses, period = 1.5, counterLabel = 'Breathing disruptions'}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const now = frame / FPS;
  const playX = LEFT + WIDTH * 0.78;
  const mid = GRAPH_H / 2;

  const amp = (s: number) => {
    let a = 1;
    for (const [p0, p1] of pauses) {
      const fadeIn = Math.min(1, Math.max(0, (s - p0) / 0.25));
      const fadeOut = Math.min(1, Math.max(0, (p1 - s) / 0.25));
      if (s > p0 && s < p1) a = Math.min(a, 1 - 0.94 * Math.min(fadeIn, fadeOut));
    }
    return a;
  };
  const pts: string[] = [];
  for (let x = LEFT; x <= playX; x += 4) {
    // Negative s = history before the scene started, so the monitor opens already running.
    const s = now - (playX - x) / PX_PER_SEC;
    const y = mid - Math.sin((2 * Math.PI * s) / period) * (GRAPH_H * 0.36) * amp(s);
    pts.push(`${x - LEFT},${y}`);
  }
  const inPause = pauses.some(([a, b]) => now > a && now < b);
  const count = pauses.filter(([a]) => now > a).length;
  const statusColor = inPause ? t.bad : t.good;

  return (
    <AbsoluteFill>
      {title && <div style={{position: 'absolute', top: SAFE.top + 20, width: '100%', textAlign: 'center', ...kickerStyle(t), ...fadeUp(progress(frame, 0, 12))}}>{title}</div>}
      <div style={{position: 'absolute', top: SAFE.top + 110, left: LEFT, width: WIDTH, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '12px 24px', borderRadius: 999, background: `${statusColor}22`, border: `2px solid ${statusColor}`, fontFamily: t.mono, fontSize: 28, fontWeight: 800, color: statusColor}}>
          <span style={{width: 16, height: 16, borderRadius: 8, background: statusColor, opacity: Math.floor(frame / 8) % 2 ? 0.4 : 1}} />
          {inPause ? 'BREATHING PAUSED' : 'BREATHING NORMAL'}
        </div>
        <div style={{textAlign: 'right'}}>
          <div style={{fontFamily: t.display, fontSize: 84, fontWeight: 900, color: count ? t.bad : t.text, lineHeight: 1}}>{count}</div>
          <div style={{fontFamily: t.body, fontSize: 26, fontWeight: 600, color: t.muted}}>{counterLabel}</div>
        </div>
      </div>
      <div style={{position: 'absolute', top: SAFE.top + 260, left: LEFT, width: WIDTH, height: GRAPH_H, ...t.card, borderRadius: Math.min(t.radius, 28), overflow: 'hidden', ...fadeUp(progress(frame, 0, 14))}}>
        <svg width={WIDTH} height={GRAPH_H}>
          {[0.25, 0.5, 0.75].map((f) => (
            <line key={f} x1={0} x2={WIDTH} y1={GRAPH_H * f} y2={GRAPH_H * f} stroke={t.line} strokeWidth={2} strokeDasharray="6 10" opacity={0.7} />
          ))}
          {pauses.map(([a, b], i) => {
            const x0 = playX - LEFT - (now - a) * PX_PER_SEC;
            const x1 = playX - LEFT - (now - Math.min(b, now)) * PX_PER_SEC;
            if (now < a || x1 < 0) return null;
            return (
              <g key={i}>
                <rect x={x0} y={0} width={Math.max(0, x1 - x0)} height={GRAPH_H} fill={t.bad} opacity={0.14} />
                <text x={x0 + 14} y={44} fill={t.bad} fontFamily={t.mono} fontSize={26} fontWeight={800}>
                  PAUSE
                </text>
              </g>
            );
          })}
          <polyline points={pts.join(' ')} fill="none" stroke={inPause ? t.bad : t.accent} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
          <line x1={playX - LEFT} x2={playX - LEFT} y1={0} y2={GRAPH_H} stroke={t.muted} strokeWidth={2} opacity={0.5} />
          {pts.length > 0 && <circle cx={playX - LEFT} cy={Number(pts[pts.length - 1].split(',')[1])} r={12} fill={inPause ? t.bad : t.accent} />}
        </svg>
      </div>
    </AbsoluteFill>
  );
};
