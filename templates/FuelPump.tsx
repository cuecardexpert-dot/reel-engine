import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {SAFE, headingStyle, kickerStyle, tone, useTheme, type Tone} from './theme';

type Beat = {text: string; at: number; tone?: Tone | string};
type Counter = {from?: number; to: number; at: number; frames?: number; prefix?: string; suffix?: string; decimals?: number};
type Row = {label: string; value?: string; counter?: Counter; at: number; tone?: Tone | string};

type Props = {
  kicker?: string;
  title?: string;
  // Price on the display; it never moves (that's the point).
  price: string;
  priceLabel?: string;
  // Frame the lock badge lands on the price ("FROZEN since …").
  lockAt?: number;
  lockText?: string;
  // Extra display rows under the price (litres sold, loss per litre…). Counters tick while the nozzle flows.
  rows?: Row[];
  // Frames during which fuel flows through the hose (dashes run); default: while any counter is counting.
  flow?: [number, number];
  chips?: Beat[];
  stamp?: Beat;
  note?: string;
};

const fmt = (v: number, d = 0) => v.toLocaleString('en-IN', {minimumFractionDigits: d, maximumFractionDigits: d});

// Hero: a generic, unbranded fuel pump whose price display is locked while the litres / loss rows tick up
// (frozen fuel prices, under-recoveries, "same price, rising cost"). The display is a device, so it looks
// the same dark-glass way in every theme; the body follows the theme.
export const FuelPump: React.FC<Props> = ({kicker, title, price, priceLabel = 'Diesel · ₹ per litre', lockAt, lockText = 'FROZEN', rows = [], flow, chips = [], stamp, note}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const enter = progress(frame, 0, 12);
  const ink = t.hard ? t.text : t.line;
  const lockP = lockAt != null ? progress(frame, lockAt, 9) : 0;
  const counting = rows.filter((r) => r.counter).map((r) => [r.counter!.at, r.counter!.at + (r.counter!.frames ?? 45)] as [number, number]);
  const flowWin = flow ?? (counting.length ? [Math.min(...counting.map((c) => c[0])), Math.max(...counting.map((c) => c[1]))] as [number, number] : null);
  const flowing = flowWin ? frame >= flowWin[0] && frame <= flowWin[1] + 20 : false;
  const stampP = stamp ? progress(frame, stamp.at, 8) : 0;
  const amber = '#FFB547';
  const glass = '#0B0D10';
  const bodyFill = t.dark ? t.panel2 : t.panel;
  const shadow = t.hard ? `12px 12px 0 ${t.text}` : `0 40px 90px rgba(0,0,0,${t.dark ? 0.55 : 0.16})`;
  // Gentle camera push so the hero never sits still.
  const push = interpolate(frame, [0, 240], [1, 1.04], {extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: SAFE.top + 20}}>
      {kicker && <div style={{...kickerStyle(t), ...fadeUp(enter, 20)}}>{kicker}</div>}
      {title && <div style={{...headingStyle(t, 62), ...fadeUp(enter, 30), marginTop: 12, textAlign: 'center', maxWidth: 920}}>{title}</div>}

      <div style={{position: 'relative', width: 940, height: 860, marginTop: 28, transform: `scale(${push})`, transformOrigin: '50% 30%', ...fadeUp(enter, 50)}}>
        {/* Pump body */}
        <div style={{position: 'absolute', left: 60, top: 0, width: 700, height: 860, borderRadius: '44px 44px 18px 18px', background: bodyFill,
          border: `5px solid ${ink}`, boxShadow: shadow, overflow: 'hidden'}}>
          <div style={{height: 70, background: t.accent, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: t.display, fontWeight: 900, fontSize: 38, letterSpacing: 8, color: t.onAccent}}>HSD · DIESEL</div>

          {/* Display glass */}
          <div style={{margin: '34px 38px 0', borderRadius: 24, background: glass, padding: '26px 30px 20px', border: '4px solid #2A2F36',
            boxShadow: 'inset 0 0 40px rgba(0,0,0,.8)'}}>
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16}}>
              <span style={{fontFamily: t.body, fontWeight: 800, fontSize: 26, letterSpacing: 3, textTransform: 'uppercase', color: '#8A93A0'}}>{priceLabel}</span>
              {lockAt != null && (
                <span style={{flexShrink: 0, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 16px', borderRadius: 12,
                  background: '#E5484D', color: '#fff', fontFamily: t.body, fontWeight: 900, fontSize: 28, letterSpacing: 2,
                  opacity: lockP, transform: `scale(${interpolate(lockP, [0, 1], [1.8, 1])}) rotate(${interpolate(lockP, [0, 1], [-14, -3])}deg)`}}>
                  <svg width="24" height="28" viewBox="0 0 26 30"><rect x="2" y="13" width="22" height="16" rx="3" fill="#fff" /><path d="M7 13V9a6 6 0 0 1 12 0v4" stroke="#fff" strokeWidth="4" fill="none" /></svg>
                  {lockText}
                </span>
              )}
            </div>
            <div style={{fontFamily: '"JetBrains Mono", "Courier New", monospace', fontWeight: 800, fontSize: 170, lineHeight: 1.05, marginTop: 8, color: amber,
              textShadow: `0 0 24px ${amber}88`, letterSpacing: -2}}>{price}</div>
            {rows.map((r, i) => {
              const p = progress(frame, r.at, 10);
              const c = r.counter;
              const cv = c ? interpolate(frame, [c.at, c.at + (c.frames ?? 45)], [c.from ?? 0, c.to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
              const col = r.tone ? tone(t, r.tone) : '#E8EDF2';
              return (
                <div key={i} style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', borderTop: '2px solid #232830', marginTop: 16, paddingTop: 14, opacity: p,
                  transform: `translateX(${(1 - p) * -30}px)`}}>
                  <span style={{fontFamily: t.body, fontWeight: 800, fontSize: 28, letterSpacing: 2, textTransform: 'uppercase', color: '#8A93A0'}}>{r.label}</span>
                  <span style={{fontFamily: '"JetBrains Mono", "Courier New", monospace', fontWeight: 800, fontSize: 64, color: col, textShadow: `0 0 18px ${col}55`}}>
                    {c ? `${c.prefix ?? ''}${fmt(cv, c.decimals)}${c.suffix ?? ''}` : r.value}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Nozzle holster + base grille */}
          <div style={{position: 'absolute', left: 38, right: 38, bottom: 40, height: 90, borderRadius: 16,
            background: `repeating-linear-gradient(90deg, ${ink}33 0 10px, transparent 10px 22px)`, border: `3px solid ${ink}55`}} />
        </div>

        {/* Hose + nozzle on the right */}
        <svg width="260" height="860" viewBox="0 0 260 860" style={{position: 'absolute', left: 740, top: 0, overflow: 'visible'}}>
          <path d="M20 180 C 150 180, 170 300, 150 460 S 120 650, 170 700" stroke={ink} strokeWidth="26" fill="none" strokeLinecap="round" />
          <path d="M20 180 C 150 180, 170 300, 150 460 S 120 650, 170 700" stroke={amber} strokeWidth="8" fill="none" strokeLinecap="round"
            strokeDasharray="18 22" strokeDashoffset={-frame * 6} opacity={flowing ? 0.95 : 0} />
          <g transform="translate(150 690) rotate(20)">
            <rect x="-22" y="0" width="64" height="44" rx="10" fill={ink} />
            <rect x="30" y="10" width="70" height="20" rx="6" fill={ink} />
          </g>
          {flowing && [0, 1, 2].map((k) => {
            const ph = ((frame + k * 9) % 27) / 27;
            return <circle key={k} cx={240 + ph * 6} cy={740 + ph * 80} r={9 - ph * 4} fill={amber} opacity={1 - ph} />;
          })}
        </svg>

        {stamp && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center', pointerEvents: 'none',
            opacity: stampP, transform: `rotate(-7deg) scale(${interpolate(stampP, [0, 1], [2.4, 1])})`}}>
            <span style={{fontFamily: t.display, fontWeight: 900, fontSize: 76, padding: '6px 30px', color: tone(t, stamp.tone ?? 'bad'),
              border: `7px solid ${tone(t, stamp.tone ?? 'bad')}`, borderRadius: 14, background: t.dark ? `${t.bg}e6` : `${t.bg}ee`}}>{stamp.text}</span>
          </div>
        )}
      </div>

      {chips.length > 0 && (
        <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 16, maxWidth: 940, marginTop: 22}}>
          {chips.map((c, i) => {
            const p = progress(frame, c.at, 10);
            return (
              <div key={i} style={{...fadeUp(p, 24), fontFamily: t.body, fontWeight: 700, fontSize: 34, padding: '10px 24px', borderRadius: 999,
                color: tone(t, c.tone ?? 'text'), background: t.panel, border: `3px solid ${t.hard ? t.text : tone(t, c.tone ?? 'muted')}`}}>
                {c.text}
              </div>
            );
          })}
        </div>
      )}
      {note && <div style={{position: 'absolute', top: 1270, left: 80, right: 80, textAlign: 'center', fontFamily: t.body, fontSize: 26, color: t.muted}}>{note}</div>}
    </AbsoluteFill>
  );
};
