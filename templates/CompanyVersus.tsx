import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {fadeUp, progress, useEnter} from './anim';
import {autoDecimals, num} from './format';
import {Logo} from './Logo';
import {SAFE, headingStyle, kickerStyle, tone, useTheme, type Tone} from './theme';

export type VersusSide = {name: string; logo?: string; color?: Tone | string};
export type VersusRow = {
  label: string;
  left: number;
  right: number;
  // Shown instead of the raw numbers ("₹1.2L Cr", "41%").
  leftDisplay?: string;
  rightDisplay?: string;
  prefix?: string;
  suffix?: string;
  // Which side wins this row: the bigger value (default) or the smaller one (price, delivery time, losses).
  better?: 'high' | 'low' | 'none';
};

type Props = {
  title?: string;
  left: VersusSide;
  right: VersusSide;
  rows: VersusRow[];
  // Closing line under the rows ("Blinkit leads on scale, Zepto on speed").
  verdict?: string;
  // Print the company name under each logo (off: most logos are wordmarks already).
  showNames?: boolean;
  delay?: number;
  // Frames between rows.
  stagger?: number;
};

const W = 1080 - SAFE.side * 2;
const HALF = W / 2 - 70;

// Two companies head to head: logos + VS badge, then rows of bars racing outward from the centre.
// Each row's winner gets its side's colour and a ▲ marker. Zepto vs Blinkit, Jio vs Airtel, TCS vs Infosys.
export const CompanyVersus: React.FC<Props> = ({title, left, right, rows, verdict, showNames = false, delay = 4, stagger = 16}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const head = useEnter(delay);
  const vs = useEnter(delay + 8, 12);
  const lc = tone(t, left.color ?? 'accent');
  const rc = tone(t, right.color ?? 'blue');
  const rowsStart = delay + 22;
  const verdictIn = progress(frame, rowsStart + rows.length * stagger + 10, 14);

  const side = (s: VersusSide, c: string, dir: 1 | -1) => (
    <div style={{width: HALF, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, opacity: head, transform: `translateX(${(1 - head) * -120 * dir}px)`}}>
      <div style={{height: 120, display: 'flex', alignItems: 'center'}}>
        <Logo name={s.logo ?? s.name} height={84} maxWidth={HALF - 40} />
      </div>
      {showNames ? <div style={{...headingStyle(t, 44), color: c, textAlign: 'center'}}>{s.name}</div> : <div style={{width: 120 * head, height: 8, borderRadius: 4, background: c}} />}
    </div>
  );

  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: SAFE.top + 10}}>
      {title && <div style={{...fadeUp(progress(frame, delay, 12)), ...kickerStyle(t), marginBottom: 26, textAlign: 'center'}}>{title}</div>}
      <div style={{position: 'relative', width: W, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
        {side(left, lc, 1)}
        {side(right, rc, -1)}
        <div data-qa="overlay-ok"
          style={{
            position: 'absolute', left: '50%', top: 34, transform: `translateX(-50%) scale(${vs}) rotate(${t.hard ? -6 : 0}deg)`,
            width: 116, height: 116, borderRadius: t.hard ? 12 : 58, background: t.dark ? t.text : t.text, color: t.bg,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: t.display, fontWeight: 900, fontSize: 50, letterSpacing: -1,
            boxShadow: t.hard ? `6px 6px 0 ${t.accent}` : t.glow ? `0 0 60px ${t.accent}66` : '0 18px 40px rgba(0,0,0,0.18)',
          }}
        >
          VS
        </div>
      </div>

      <div style={{width: W, marginTop: 44, display: 'flex', flexDirection: 'column', gap: 30}}>
        {rows.map((r, i) => {
          const p = progress(frame, rowsStart + i * stagger, 26);
          const max = Math.max(Math.abs(r.left), Math.abs(r.right)) || 1;
          const better = r.better ?? 'high';
          const leftWins = better !== 'none' && (better === 'high' ? r.left > r.right : r.left < r.right);
          const rightWins = better !== 'none' && r.left !== r.right && !leftWins;
          const fmt = (v: number) => `${r.prefix ?? ''}${num(v * p, autoDecimals(v))}${r.suffix ?? ''}`;
          const bar = (v: number, c: string, wins: boolean, dir: 'l' | 'r') => (
            <div style={{width: HALF, display: 'flex', flexDirection: 'column', alignItems: dir === 'l' ? 'flex-end' : 'flex-start', gap: 10}}>
              <div style={{display: 'flex', alignItems: 'baseline', gap: 10, flexDirection: dir === 'l' ? 'row-reverse' : 'row'}}>
                <span style={{fontFamily: t.display, fontWeight: 900, fontSize: 56, letterSpacing: -1.5, color: wins ? c : t.text, fontVariantNumeric: 'tabular-nums', opacity: wins || better === 'none' ? 1 : 0.6}}>
                  {p < 1 || !(dir === 'l' ? r.leftDisplay : r.rightDisplay) ? fmt(v) : dir === 'l' ? r.leftDisplay : r.rightDisplay}
                </span>
                {wins && <span style={{fontSize: 30, color: c, opacity: progress(frame, rowsStart + i * stagger + 22, 8)}}>▲</span>}
              </div>
              <div style={{width: '100%', height: 26, display: 'flex', justifyContent: dir === 'l' ? 'flex-end' : 'flex-start', background: t.dark ? '#ffffff0d' : '#0000000a', borderRadius: t.hard ? 0 : 13}}>
                <div
                  style={{
                    width: `${(Math.abs(v) / max) * 100 * p}%`, height: '100%', borderRadius: t.hard ? 0 : 13,
                    background: wins || better === 'none' ? c : `${c}66`, border: t.hard ? `3px solid ${t.text}` : undefined,
                    boxShadow: t.glow && wins ? `0 0 30px ${c}66` : undefined,
                  }}
                />
              </div>
            </div>
          );
          return (
            <div key={r.label} style={{...fadeUp(progress(frame, rowsStart + i * stagger, 12), 24)}}>
              <div style={{textAlign: 'center', fontFamily: t.kicker, fontSize: 26, fontWeight: 700, letterSpacing: 3, color: t.muted, textTransform: 'uppercase', marginBottom: 8}}>{r.label}</div>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end'}}>
                {bar(r.left, lc, leftWins, 'l')}
                <div style={{width: 4, height: 70, background: t.line, borderRadius: 2}} />
                {bar(r.right, rc, rightWins, 'r')}
              </div>
            </div>
          );
        })}
      </div>

      {verdict && (
        <div style={{...fadeUp(verdictIn), marginTop: 44, padding: '18px 34px', borderRadius: t.radius, ...t.card, fontFamily: t.body, fontSize: 36, fontWeight: 700, color: t.text, textAlign: 'center', maxWidth: W}}>
          {verdict}
        </div>
      )}
    </AbsoluteFill>
  );
};
