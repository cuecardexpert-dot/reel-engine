import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress, useEnter} from './anim';
import {autoDecimals, inrUnits, num, shortUnits} from './format';
import {Logo} from './Logo';
import {SAFE, kickerStyle, tone, useTheme, type Tone} from './theme';

type Props = {
  // Final count (500_000_000).
  to: number;
  from?: number;
  // What is being counted ("users", "UPI transactions / month", "downloads").
  label: string;
  // 'indian' → crore/lakh, 'short' → million/billion, 'none' → full digits.
  units?: 'indian' | 'short' | 'none';
  decimals?: number;
  // Milestones on the progress rail; each lights up as the count passes it.
  milestones?: {value: number; label: string}[];
  logo?: string;
  // Context line under the number ("1 in 3 Indians").
  sub?: string;
  icon?: 'user' | 'phone' | 'card';
  color?: Tone | string;
  delay?: number;
  countFrames?: number;
};

const W = 1080 - SAFE.side * 2;

const Icon: React.FC<{kind: 'user' | 'phone' | 'card'; color: string; size: number}> = ({kind, color, size}) =>
  kind === 'phone' ? (
    <svg width={size} height={size} viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="3" fill={color} /><rect x="10" y="18.5" width="4" height="1.2" rx="0.6" fill="#0003" /></svg>
  ) : kind === 'card' ? (
    <svg width={size} height={size} viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="3" fill={color} /><rect x="2" y="8.5" width="20" height="2.5" fill="#0003" /></svg>
  ) : (
    <svg width={size} height={size} viewBox="0 0 24 24"><circle cx="12" cy="7.5" r="4.5" fill={color} /><path d="M3.5 21c0-4.7 3.8-8 8.5-8s8.5 3.3 8.5 8z" fill={color} /></svg>
  );

// Count of users/transactions ticking up to a milestone: big counter, a field of icons filling in,
// and a rail of milestones that light up as the count passes them. UPI, Jio, ChatGPT, app downloads.
export const UserCounter: React.FC<Props> = ({
  to, from = 0, label, units = 'indian', decimals, milestones = [], logo, sub, icon = 'user', color = 'accent', delay = 4, countFrames = 60,
}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const c = tone(t, color);
  const p = interpolate(frame, [delay, delay + countFrames], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const v = from + (to - from) * p;
  const enter = useEnter(delay);
  const split = units === 'indian' ? inrUnits(to) : units === 'short' ? shortUnits(to) : {value: to, unit: ''};
  const factor = split.value ? to / split.value : 1;
  const dec = decimals ?? autoDecimals(split.value);
  const shown = num(v / factor, dec);
  const fontSize = Math.min(240, 1400 / (shown.length + 0.5));
  const ICONS = 60; // 12 x 5 grid
  const lit = Math.round(ICONS * p);
  const max = Math.max(to, ...milestones.map((m) => m.value));

  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: SAFE.top + 30}}>
      {logo && <div style={{...fadeUp(enter), marginBottom: 22}}><Logo name={logo} height={70} /></div>}
      <div style={{textAlign: 'center', opacity: enter}}>
        <div style={{fontFamily: t.display, fontWeight: 900, fontSize, lineHeight: 1, letterSpacing: -4, color: c, fontVariantNumeric: 'tabular-nums', textShadow: t.glow ? `0 0 60px ${c}66` : t.hard ? `6px 6px 0 ${t.text}` : undefined}}>
          {shown}
          {split.unit && <span style={{fontSize: fontSize * 0.42, letterSpacing: -1, marginLeft: 16, color: t.text}}>{split.unit}</span>}
        </div>
        <div style={{...kickerStyle(t), marginTop: 16, color: t.text}}>{label}</div>
        {sub && <div style={{...fadeUp(progress(frame, delay + countFrames, 12)), fontFamily: t.body, fontSize: 36, fontWeight: 600, color: t.muted, marginTop: 12}}>{sub}</div>}
      </div>

      <div style={{width: W, marginTop: 40, display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 12, justifyItems: 'center'}}>
        {Array.from({length: ICONS}, (_, i) => {
          const on = i < lit;
          const pop = on ? progress(frame, delay + (i / ICONS) * countFrames, 8) : 0;
          return (
            <div key={i} style={{transform: `scale(${0.75 + 0.25 * pop})`, opacity: on ? 1 : 0.18}}>
              <Icon kind={icon} color={on ? c : t.muted} size={58} />
            </div>
          );
        })}
      </div>

      {milestones.length > 0 && (
        <div style={{position: 'relative', width: W - 60, height: 120, marginTop: 50}}>
          <div style={{position: 'absolute', top: 22, left: 0, right: 0, height: 10, borderRadius: 5, background: t.dark ? '#ffffff14' : '#00000012'}} />
          <div style={{position: 'absolute', top: 22, left: 0, width: `${(v / max) * 100}%`, height: 10, borderRadius: 5, background: c, boxShadow: t.glow ? `0 0 20px ${c}` : undefined}} />
          {milestones.map((m) => {
            const passed = v >= m.value;
            const x = (m.value / max) * 100;
            return (
              <div key={m.label} style={{position: 'absolute', left: `${x}%`, top: 0, transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', width: 220}}>
                <div style={{width: 54, height: 54, borderRadius: t.hard ? 6 : 27, background: passed ? c : t.panel, border: `4px solid ${passed ? (t.hard ? t.text : c) : t.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: t.onAccent, fontSize: 28, fontWeight: 900, transform: `scale(${passed ? 1.08 : 1})`}}>
                  {passed ? '✓' : ''}
                </div>
                <div style={{fontFamily: t.body, fontSize: 26, fontWeight: 700, color: passed ? t.text : t.muted, marginTop: 10, textAlign: 'center'}}>{m.label}</div>
              </div>
            );
          })}
        </div>
      )}
    </AbsoluteFill>
  );
};
