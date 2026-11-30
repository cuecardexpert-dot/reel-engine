import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {progress} from './anim';
import {SAFE, useTheme} from './theme';

// Frames (scene-local) at which each stage starts.
type Steps = {drill: number; inject: number; react: number; gas: number; pipe: number};

type Props = {
  steps: Steps;
  labels?: {inject?: string; react?: string; gas?: string; factory?: string; seam?: string};
};

const W = 1080;
const H = 1100;
const SURFACE = 210;
const SEAM_TOP = 720;
const SEAM_BOT = 830;
const SEAM_MID = (SEAM_TOP + SEAM_BOT) / 2;
const INJ_X = 330;
const PROD_X = 750;

// Hero: cross-section of the earth showing underground coal gasification —
// wells drill into a coal seam, oxidant goes down, a reaction zone glows, gas rises and is piped to a plant.
export const UndergroundGas: React.FC<Props> = ({steps, labels = {}}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const drill = progress(frame, steps.drill, 26);
  const inject = frame >= steps.inject;
  const react = progress(frame, steps.react, 30);
  const gas = frame >= steps.gas;
  const pipe = progress(frame, steps.pipe, 18);
  const wellBottom = SURFACE + (SEAM_MID - SURFACE) * drill;
  const flicker = 0.85 + 0.15 * Math.sin(frame / 2.3) * Math.sin(frame / 3.7);
  const fire = '#FF8A3D';
  const gasColor = t.accent;
  const strata = t.dark ? ['#1A2130', '#151B26', '#121722'] : ['#E7DCC8', '#DCCFB6', '#D2C3A6'];
  const ink = t.dark ? '#E5E9F0' : '#1F2937';

  const label = (x: number, y: number, text: string, color: string, p: number, anchor: 'start' | 'middle' | 'end' = 'middle') => {
    if (p <= 0) return null;
    const w = text.length * 17 + 40;
    const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    return (
      <g opacity={p} transform={`translate(0, ${(1 - p) * 14})`}>
        <rect x={x0} y={y - 32} width={w} height={48} rx={t.hard ? 4 : 24} fill={t.dark ? 'rgba(10,12,18,0.85)' : 'rgba(255,255,255,0.92)'} stroke={color} strokeWidth={2.5} />
        <text x={x0 + w / 2} y={y} textAnchor="middle" fill={ink} fontFamily={t.body} fontSize={28} fontWeight={700}>
          {text}
        </text>
      </g>
    );
  };

  const particles = (x: number, dir: 1 | -1, color: string, on: boolean, start: number) =>
    on &&
    Array.from({length: 7}, (_, i) => {
      const p = (((frame - start) * 0.035 + i / 7) % 1 + 1) % 1;
      const y = dir === 1 ? SURFACE + 20 + p * (SEAM_MID - SURFACE - 30) : SEAM_MID - 20 - p * (SEAM_MID - SURFACE - 30);
      return <circle key={`${x}-${i}`} cx={x + Math.sin((frame + i * 9) / 5) * 4} cy={y} r={dir === 1 ? 6 : 8} fill={color} opacity={0.9} />;
    });

  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', top: SAFE.top - 20}}>
        <defs>
          <radialGradient id="ucgFire">
            <stop offset="0%" stopColor="#FFE3A3" stopOpacity={0.95} />
            <stop offset="45%" stopColor={fire} stopOpacity={0.8} />
            <stop offset="100%" stopColor={fire} stopOpacity={0} />
          </radialGradient>
          <pattern id="coalTex" width="26" height="18" patternUnits="userSpaceOnUse">
            <rect width="26" height="18" fill="#0A0A0C" />
            <path d="M2 14 L9 6 L15 12 L24 3" stroke="#2A2A30" strokeWidth={2} fill="none" />
          </pattern>
          <pattern id="strataHatch" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(-20)">
            <line x1={0} y1={0} x2={0} y2={40} stroke={t.dark ? '#FFFFFF' : '#000000'} strokeWidth={1.5} opacity={0.05} />
          </pattern>
        </defs>

        {/* strata */}
        <rect x={0} y={SURFACE} width={W} height={260} fill={strata[0]} />
        <rect x={0} y={SURFACE + 260} width={W} height={SEAM_TOP - SURFACE - 260} fill={strata[1]} />
        <rect x={0} y={SEAM_BOT} width={W} height={H - SEAM_BOT} fill={strata[2]} />
        <rect x={0} y={SURFACE} width={W} height={H - SURFACE} fill="url(#strataHatch)" />
        <rect x={0} y={SEAM_TOP} width={W} height={SEAM_BOT - SEAM_TOP} fill="url(#coalTex)" />
        <rect x={0} y={SURFACE - 8} width={W} height={12} fill={t.dark ? '#3A4556' : '#7C6A4E'} />
        <text x={40} y={SEAM_TOP - 16} fill={t.muted} fontFamily={t.mono} fontSize={24} fontWeight={800} letterSpacing={3}>
          {labels.seam ?? 'COAL SEAM'}
        </text>
        <g opacity={0.8}>
          <line x1={1030} y1={SURFACE + 20} x2={1030} y2={SEAM_TOP - 10} stroke={t.muted} strokeWidth={3} strokeDasharray="10 10" />
          <path d={`M1018 ${SEAM_TOP - 26} L1030 ${SEAM_TOP - 6} L1042 ${SEAM_TOP - 26}`} fill="none" stroke={t.muted} strokeWidth={3} />
          <text x={1012} y={(SURFACE + SEAM_TOP) / 2} fill={t.muted} fontFamily={t.mono} fontSize={22} fontWeight={700} textAnchor="end" letterSpacing={2}>
            DEEP
          </text>
        </g>

        {/* reaction zone */}
        {react > 0 && (
          <ellipse cx={(INJ_X + PROD_X) / 2} cy={SEAM_MID} rx={60 + 300 * react} ry={30 + 45 * react} fill="url(#ucgFire)" opacity={react * flicker} />
        )}

        {/* wells */}
        {[INJ_X, PROD_X].map((x) => (
          <g key={x}>
            <rect x={x - 11} y={SURFACE} width={22} height={wellBottom - SURFACE} fill={t.dark ? '#2B3442' : '#9CA3AF'} stroke={t.dark ? '#5B6779' : '#4B5563'} strokeWidth={2} />
            {drill < 1 && <path d={`M${x - 16} ${wellBottom} L${x + 16} ${wellBottom} L${x} ${wellBottom + 26} Z`} fill={t.accent} />}
            <path d={`M${x - 36} ${SURFACE} L${x} ${SURFACE - 90} L${x + 36} ${SURFACE}`} fill="none" stroke={ink} strokeWidth={5} strokeLinejoin="round" opacity={0.8} />
            <line x1={x - 24} y1={SURFACE - 30} x2={x + 24} y2={SURFACE - 30} stroke={ink} strokeWidth={4} opacity={0.8} />
          </g>
        ))}
        {particles(INJ_X, 1, t.blue, inject && drill >= 1, steps.inject)}
        {particles(PROD_X, -1, gasColor, gas, steps.gas)}

        {/* pipeline to the plant */}
        <line x1={PROD_X} y1={SURFACE - 40} x2={PROD_X + (900 - PROD_X) * pipe} y2={SURFACE - 40} stroke={t.dark ? '#5B6779' : '#4B5563'} strokeWidth={16} strokeLinecap="round" />
        {pipe >= 1 && <line x1={PROD_X} y1={SURFACE - 40} x2={900} y2={SURFACE - 40} stroke={gasColor} strokeWidth={6} strokeDasharray="16 18" strokeDashoffset={-frame * 3} />}
        <g opacity={pipe} transform={`translate(900, ${SURFACE - 120})`}>
          <rect x={0} y={40} width={150} height={80} fill={t.dark ? '#283141' : '#CBD5E1'} stroke={ink} strokeWidth={4} />
          <rect x={20} y={-10} width={30} height={50} fill={t.dark ? '#283141' : '#CBD5E1'} stroke={ink} strokeWidth={4} />
          <rect x={90} y={10} width={30} height={30} fill={t.dark ? '#283141' : '#CBD5E1'} stroke={ink} strokeWidth={4} />
          {[0, 1, 2].map((i) => {
            const p = ((frame + i * 15) % 45) / 45;
            return <circle key={i} cx={35 + Math.sin(p * 6) * 6} cy={-20 - p * 60} r={10 + p * 12} fill={t.muted} opacity={(1 - p) * 0.4} />;
          })}
        </g>

        {label(INJ_X, SURFACE + 150, labels.inject ?? 'Oxygen + steam ↓', t.blue, inject ? progress(frame, steps.inject, 10) : 0)}
        {label((INJ_X + PROD_X) / 2, SEAM_BOT + 80, labels.react ?? 'Controlled reaction', fire, progress(frame, steps.react + 10, 10))}
        {label(PROD_X, SURFACE + 260, labels.gas ?? 'Gas ↑', gasColor, gas ? progress(frame, steps.gas, 10) : 0)}
        {label(975, SURFACE - 150, labels.factory ?? 'Fertiliser · Chemicals', gasColor, progress(frame, steps.pipe + 12, 10), 'end')}
      </svg>
    </AbsoluteFill>
  );
};
