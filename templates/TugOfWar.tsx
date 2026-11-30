import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {Logo} from './Logo';
import {SAFE, WIDTH, headingStyle, kickerStyle, tone, useTheme, type Tone} from './theme';

type Side = {name: string; sub?: string; logo?: string; demand?: string; tone?: Tone | string; at?: number};
type Step = {at: number; pos: number};
type Chip = {text: string; at: number; side: 'left' | 'right'; tone?: Tone | string};

type Props = {
  kicker?: string;
  title?: string;
  left: Side;
  right: Side;
  // Where the rope's centre flag sits over time: -1 = fully pulled left, 0 = middle, 1 = fully right.
  steps?: Step[];
  chips?: Chip[];
  stamp?: {text: string; at: number; tone?: Tone | string};
  note?: string;
};

const ROPE_Y = 930;
const ROPE_X0 = SAFE.side + 20;
const ROPE_X1 = WIDTH - SAFE.side - 20;

// Hero: two sides pulling one rope (regulator vs owner, founder vs investor, "X says yes, Y says no").
// Each side's card + demand word lands at its `at`; the centre flag slides through `steps`; chips stack under each side.
export const TugOfWar: React.FC<Props> = ({kicker, title, left, right, steps = [], chips = [], stamp, note}) => {
  const t = useTheme();
  const frame = useCurrentFrame();

  // Flag position: ease between steps.
  let pos = 0;
  for (const st of steps) {
    const p = progress(frame, st.at, 18);
    pos = interpolate(p, [0, 1], [pos, st.pos]);
  }
  const strain = Math.sin(frame * 0.9) * 4 * (1 - Math.abs(pos) * 0.5);
  const mid = (ROPE_X0 + ROPE_X1) / 2;
  const half = (ROPE_X1 - ROPE_X0) / 2 - 120;
  const flagX = mid + pos * half + strain;
  const ropeIn = progress(frame, Math.min(left.at ?? 0, right.at ?? 0) + 4, 16);

  const side = (s: Side, align: 'left' | 'right') => {
    const p = progress(frame, s.at ?? 0, 14);
    const c = tone(t, s.tone ?? (align === 'left' ? 'blue' : 'bad'));
    return (
      <div style={{...fadeUp(p, 50), width: 430, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>
        <div style={{...t.card, width: '100%', padding: '30px 20px', borderRadius: Math.min(t.radius, 28), textAlign: 'center',
          borderColor: t.hard ? t.text : c, borderWidth: 3, borderStyle: 'solid', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
          {s.logo && <Logo name={s.logo} height={86} maxWidth={300} />}
          <div style={{...headingStyle(t, 50), color: t.text, lineHeight: 1.05}}>{s.name}</div>
          {s.sub && <div style={{fontFamily: t.body, fontSize: 28, fontWeight: 600, color: t.muted}}>{s.sub}</div>}
        </div>
        {s.demand && (
          <div style={{
            ...headingStyle(t, 64), color: t.hard ? t.text : c, background: t.hard ? c : 'transparent', padding: t.hard ? '6px 22px' : 0,
            opacity: progress(frame, (s.at ?? 0) + 10, 10),
            transform: `scale(${interpolate(progress(frame, (s.at ?? 0) + 10, 10), [0, 1], [1.6, 1])}) rotate(${align === 'left' ? -3 : 3}deg)`,
            textShadow: t.glow ? `0 0 40px ${c}88` : undefined,
          }}>{s.demand}</div>
        )}
      </div>
    );
  };

  const chipCol = (which: 'left' | 'right') => (
    <div style={{width: 430, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
      {chips.filter((c) => c.side === which).map((c, i) => {
        const p = progress(frame, c.at, 12);
        const col = tone(t, c.tone ?? 'text');
        return (
          <div key={i} style={{...fadeUp(p, 30), fontFamily: t.body, fontSize: 32, fontWeight: 700, color: col, textAlign: 'center',
            padding: '12px 22px', borderRadius: 999, border: `2px solid ${t.hard ? t.text : t.line}`, background: t.panel}}>{c.text}</div>
        );
      })}
    </div>
  );

  const sp = stamp ? progress(frame, stamp.at, 8) : 0;
  const sc = stamp ? tone(t, stamp.tone ?? 'bad') : t.bad;

  return (
    <AbsoluteFill>
      {(kicker || title) && (
        <div style={{position: 'absolute', top: SAFE.top + 10, left: SAFE.side, right: SAFE.side, textAlign: 'center', ...fadeUp(progress(frame, 0, 12))}}>
          {kicker && <div style={{...kickerStyle(t), marginBottom: 12}}>{kicker}</div>}
          {title && <div style={{...headingStyle(t, 64), color: t.text}}>{title}</div>}
        </div>
      )}
      <div style={{position: 'absolute', top: 440, left: SAFE.side - 20, right: SAFE.side - 20, display: 'flex', justifyContent: 'space-between'}}>
        {side(left, 'left')}
        {side(right, 'right')}
      </div>
      <svg width={WIDTH} height={200} style={{position: 'absolute', top: ROPE_Y - 100, left: 0, opacity: ropeIn}}>
        <line x1={mid} x2={mid} y1={30} y2={170} stroke={t.muted} strokeWidth={3} strokeDasharray="10 10" />
        <path d={`M ${ROPE_X0} 100 Q ${(ROPE_X0 + flagX) / 2} ${100 + strain * 2} ${flagX} 100 Q ${(flagX + ROPE_X1) / 2} ${100 - strain * 2} ${ROPE_X1} 100`}
          stroke={t.hard ? t.text : t.accent} strokeWidth={14} fill="none" strokeLinecap="round" strokeDasharray="26 8" />
        <polygon points={`${flagX - 6},100 ${flagX - 6},28 ${flagX + 52},48 ${flagX - 6},68`} fill={t.bad} stroke={t.hard ? t.text : 'none'} strokeWidth={3} />
        <circle cx={flagX} cy={100} r={16} fill={t.text} />
      </svg>
      <div style={{position: 'absolute', top: ROPE_Y + 100, left: SAFE.side - 20, right: SAFE.side - 20, display: 'flex', justifyContent: 'space-between'}}>
        {chipCol('left')}
        {chipCol('right')}
      </div>
      {stamp && (
        <div style={{position: 'absolute', top: ROPE_Y - 70, left: 0, right: 0, display: 'flex', justifyContent: 'center', pointerEvents: 'none'}}>
          <div style={{...headingStyle(t, 76), color: sc, border: `8px solid ${sc}`, padding: '8px 30px', borderRadius: 14, background: t.dark ? 'rgba(0,0,0,0.55)' : 'rgba(255,255,255,0.85)',
            opacity: sp, transform: `scale(${interpolate(sp, [0, 1], [2.4, 1])}) rotate(-8deg)`}}>{stamp.text}</div>
        </div>
      )}
      {note && <div style={{position: 'absolute', top: 1250, left: SAFE.side, right: SAFE.side, textAlign: 'center', fontFamily: t.body, fontSize: 26, fontWeight: 600, color: t.muted}}>{note}</div>}
    </AbsoluteFill>
  );
};
