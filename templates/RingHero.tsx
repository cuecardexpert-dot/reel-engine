import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {progress} from './anim';
import {SAFE, useTheme} from './theme';

type Props = {
  // Small labels that float in beside the ring.
  chips?: {text: string; at: number}[];
  // Final alert badge.
  badge?: {text: string; at: number};
};

const W = 1080;
const H = 1150;
const CX = 540;
const RING_Y = 640;

// Deterministic star field.
const STARS = Array.from({length: 46}, (_, i) => ({x: (i * 397) % W, y: (i * 181) % 520 + 10, r: 1.5 + (i % 3), tw: i * 7}));

// Hero: a finger wearing a smart ring at night, sensor pulses radiating out,
// data particles rising to labels, then an alert badge.
export const RingHero: React.FC<Props> = ({chips = [], badge}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const enter = progress(frame, 0, 18);
  const fingerTop = '#3A4352';
  const [skinA, skinB] = t.dark ? ['#2E3644', '#1C222C'] : ['#E3E7EF', '#C3CAD6'];
  const glow = t.accent;
  const pulses = [0, 1, 2].map((k) => ((frame + k * 18) % 54) / 54);
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', top: SAFE.top - 20}}>
        <defs>
          <linearGradient id="metal" x1="0" x2="1">
            <stop offset="0%" stopColor="#8E96A3" />
            <stop offset="35%" stopColor="#F4F6FA" />
            <stop offset="60%" stopColor="#B7BEC9" />
            <stop offset="100%" stopColor="#6E7683" />
          </linearGradient>
          <linearGradient id="finger" x1="0" x2="1">
            <stop offset="0%" stopColor={skinB} />
            <stop offset="45%" stopColor={skinA} />
            <stop offset="100%" stopColor={skinB} />
          </linearGradient>
          <linearGradient id="fadeGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0.72" stopColor="#FFFFFF" />
            <stop offset="0.95" stopColor="#000000" />
          </linearGradient>
          <mask id="fingerFade" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
            <rect x={0} y={0} width={W} height={H} fill="url(#fadeGrad)" />
          </mask>
          <radialGradient id="ringGlow">
            <stop offset="0%" stopColor={glow} stopOpacity={0.55} />
            <stop offset="100%" stopColor={glow} stopOpacity={0} />
          </radialGradient>
        </defs>

        {/* night sky */}
        {STARS.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={t.dark ? '#FFFFFF' : t.muted} opacity={0.25 + 0.35 * Math.abs(Math.sin((frame + s.tw) / 25))} />
        ))}
        <g transform="translate(860, 120)" opacity={enter}>
          <circle r={62} fill={t.dark ? '#F3E9C6' : '#FFD98A'} />
          <circle r={58} cx={26} cy={-16} fill={t.bg} />
        </g>
        {['z', 'z', 'Z'].map((z, i) => {
          const p = ((frame + i * 20) % 60) / 60;
          return (
            <text key={i} x={300 + i * 34 + p * 40} y={330 - i * 40 - p * 60} fill={t.muted} fontFamily={t.display} fontSize={34 + i * 10} fontWeight={800} opacity={(1 - p) * 0.8}>
              {z}
            </text>
          );
        })}

        {/* sensor pulses */}
        <circle cx={CX} cy={RING_Y} r={260} fill="url(#ringGlow)" opacity={0.9} />
        {pulses.map((p, i) => (
          <ellipse key={i} cx={CX} cy={RING_Y} rx={150 + p * 300} ry={40 + p * 110} fill="none" stroke={glow} strokeWidth={4} opacity={(1 - p) * 0.8} />
        ))}

        {/* ring back half (behind the finger) */}
        <path d={`M${CX - 140} ${RING_Y} A140 34 0 0 1 ${CX + 140} ${RING_Y}`} fill="none" stroke="#4B5361" strokeWidth={34} />

        {/* finger rising from the bottom: tapered, two knuckle creases, fading out below */}
        <g transform={`translate(0, ${(1 - enter) * 300})`} mask="url(#fingerFade)">
          <path
            d={`M${CX - 128} ${H} C${CX - 126} 900 ${CX - 116} 520 ${CX - 104} 330 C${CX - 98} 236 ${CX - 50} 200 ${CX} 200 C${CX + 50} 200 ${CX + 98} 236 ${CX + 104} 330 C${CX + 116} 520 ${CX + 126} 900 ${CX + 128} ${H} Z`}
            fill="url(#finger)"
          />
          <path d={`M${CX - 52} 236 C${CX - 52} 214 ${CX + 52} 214 ${CX + 52} 236 L${CX + 56} 330 C${CX + 40} 352 ${CX - 40} 352 ${CX - 56} 330 Z`} fill={t.dark ? '#4A5463' : '#F4F6FA'} opacity={0.95} />
          <path d={`M${CX - 70} 450 Q${CX} 470 ${CX + 70} 450`} fill="none" stroke={fingerTop} strokeWidth={4} strokeLinecap="round" opacity={0.3} />
          <path d={`M${CX - 60} 466 Q${CX} 482 ${CX + 60} 466`} fill="none" stroke={fingerTop} strokeWidth={3} strokeLinecap="round" opacity={0.2} />
          <path d={`M${CX - 90} 860 Q${CX} 884 ${CX + 90} 860`} fill="none" stroke={fingerTop} strokeWidth={4} strokeLinecap="round" opacity={0.3} />
          <rect x={CX - 70} y={260} width={22} height={700} rx={11} fill="#FFFFFF" opacity={t.dark ? 0.06 : 0.35} />
        </g>

        {/* ring front half + sensor glint */}
        <g transform={`translate(0, ${(1 - enter) * 300})`}>
          <path d={`M${CX - 140} ${RING_Y} A140 34 0 0 0 ${CX + 140} ${RING_Y}`} fill="none" stroke="url(#metal)" strokeWidth={38} strokeLinecap="round" />
          <path d={`M${CX - 120} ${RING_Y + 12} A140 34 0 0 0 ${CX + 60} ${RING_Y + 30}`} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.7} />
          <circle cx={CX + 40} cy={RING_Y + 32} r={7} fill={glow} opacity={0.6 + 0.4 * Math.sin(frame / 4)} />
        </g>

        {/* data particles rising toward the labels */}
        {Array.from({length: 10}, (_, i) => {
          const p = ((frame * 1.4 + i * 13) % 70) / 70;
          const side = i % 2 ? 1 : -1;
          return <circle key={i} cx={CX + side * (60 + p * 260)} cy={RING_Y - p * 360} r={6} fill={glow} opacity={(1 - p) * enter} />;
        })}
      </svg>

      {chips.map((c, i) => {
        const p = progress(frame, c.at, 10);
        const left = i % 2 === 0;
        return (
          <div
            key={c.text}
            style={{
              position: 'absolute', top: SAFE.top + 200 + i * 110, [left ? 'left' : 'right']: SAFE.side,
              opacity: p, transform: `translateY(${(1 - p) * 30}px)`,
              ...t.card, borderRadius: Math.min(t.radius, 999), padding: '16px 28px',
              display: 'flex', alignItems: 'center', gap: 14, fontFamily: t.body, fontSize: 32, fontWeight: 700, color: t.text,
            }}
          >
            <span style={{width: 14, height: 14, borderRadius: 7, background: glow}} />
            {c.text}
          </div>
        );
      })}

      {badge && frame >= badge.at && (
        <div style={{position: 'absolute', top: SAFE.top + 860, width: '100%', display: 'flex', justifyContent: 'center'}}>
          <div
            style={{
              padding: '20px 40px', borderRadius: Math.min(t.radius, 999), background: t.bad, color: '#FFFFFF',
              fontFamily: t.display, fontSize: 46, fontWeight: 900, letterSpacing: 1,
              transform: `scale(${interpolate(progress(frame, badge.at, 8), [0, 1], [1.6, 1])})`,
              boxShadow: t.hard ? `8px 8px 0 ${t.text}` : `0 20px 60px ${t.bad}66`,
              border: t.hard ? `4px solid ${t.text}` : undefined,
            }}
          >
            {badge.text}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
