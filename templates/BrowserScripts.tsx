import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {Logo} from './Logo';
import {SAFE, kickerStyle, tone, useTheme, type Tone} from './theme';

export type PageScript = {
  // What the script is for ("Analytics", "A/B testing").
  label: string;
  // Where it loads from, shown as a <script src> line (generic hosts only, never a real attacker domain).
  src: string;
  at: number;
  // Frame it turns malicious (red, glitch, "MALICIOUS" tag).
  badAt?: number;
  // The site's own code (tag reads "first-party").
  firstParty?: boolean;
};

type Props = {
  url: string;
  // Site logo in the page hero (registry name); falls back to the domain text.
  logo?: string;
  kicker?: string;
  // Padlock in the address bar (HTTPS). `lockAt` = frame it gets a red "≠ safe code" note.
  lock?: boolean;
  lockNoteAt?: number;
  lockNote?: string;
  // Frame the page turns see-through and the hidden <script> layer shows.
  xrayAt?: number;
  scripts?: PageScript[];
  chip?: {text: string; at: number; color?: Tone | string};
  stamp?: {text: string; at: number; color?: Tone | string};
};

const W = 1080 - SAFE.side * 2;

// Hero: a generic browser window. The page looks normal (logo, padlock); x-ray reveals the third-party
// <script> tags it loads, and any of them can turn malicious. Web security, supply chain, tracking stories.
export const BrowserScripts: React.FC<Props> = ({url, logo, kicker, lock = true, lockNoteAt, lockNote = 'Padlock ≠ safe code', xrayAt, scripts = [], chip, stamp}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const enter = progress(frame, 0, 16);
  const xray = xrayAt === undefined ? 0 : progress(frame, xrayAt, 14);
  const anyBad = scripts.some((s) => s.badAt !== undefined && frame >= s.badAt);
  const shake = anyBad ? Math.sin(frame * 2.3) * Math.max(0, 1 - (frame - Math.min(...scripts.filter((s) => s.badAt !== undefined).map((s) => s.badAt!))) / 10) * 8 : 0;
  const top = SAFE.top + (kicker ? 90 : 40);
  const lockNoteP = lockNoteAt === undefined ? 0 : progress(frame, lockNoteAt, 12);

  return (
    <AbsoluteFill>
      {kicker && <div style={{position: 'absolute', top: SAFE.top + 10, width: '100%', textAlign: 'center', ...kickerStyle(t), ...fadeUp(enter)}}>{kicker}</div>}

      <div style={{position: 'absolute', left: SAFE.side, top, width: W, ...fadeUp(enter, 60), transform: `${fadeUp(enter, 60).transform} translateX(${shake}px)`}}>
        <div style={{...t.card, borderRadius: Math.max(t.radius, 18), overflow: 'hidden', border: anyBad ? `3px solid ${t.bad}` : (t.card.border as string)}}>
          {/* Chrome */}
          <div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '22px 26px', background: t.panel2, borderBottom: `2px solid ${t.line}`}}>
            {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{width: 20, height: 20, borderRadius: 10, background: c}} />)}
            <div style={{flex: 1, marginLeft: 10, display: 'flex', alignItems: 'center', gap: 14, background: t.bg, borderRadius: 999, padding: '12px 24px', border: `2px solid ${t.line}`}}>
              {lock && (
                <svg width={28} height={32} viewBox="0 0 28 32">
                  <rect x={3} y={13} width={22} height={17} rx={4} fill={t.good} />
                  <path d="M8 13 V9 a6 6 0 0 1 12 0 V13" stroke={t.good} strokeWidth={4} fill="none" />
                </svg>
              )}
              <span style={{fontFamily: t.mono, fontSize: 32, color: t.text}}>{url}</span>
            </div>
          </div>
          {/* Page */}
          <div style={{position: 'relative', height: 760, background: t.dark ? t.bg2 : t.panel}}>
            <div style={{position: 'absolute', inset: 0, padding: 48, opacity: 1 - xray * 0.96, filter: `blur(${xray * 6}px)`}}>
              <div style={{height: 120, display: 'flex', alignItems: 'center'}}>
                {logo ? <Logo name={logo} height={92} maxWidth={420} /> : <div style={{fontFamily: t.display, fontWeight: t.displayWeight, fontSize: 64, color: t.text}}>{url}</div>}
              </div>
              <div style={{marginTop: 36, height: 250, borderRadius: 16, background: t.dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}} />
              {[0.92, 0.78, 0.86, 0.6].map((w, i) => (
                <div key={i} style={{marginTop: 26, height: 26, width: `${w * 100}%`, borderRadius: 13, background: t.dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}} />
              ))}
            </div>
            {/* X-ray layer */}
            <div style={{position: 'absolute', inset: 0, padding: '44px 40px', opacity: xray, display: 'flex', flexDirection: 'column', gap: 22}}>
              <div style={{fontFamily: t.mono, fontSize: 28, color: t.muted}}>{'<!-- page loads code from other companies -->'}</div>
              {scripts.map((s) => {
                const p = progress(frame, s.at, 12);
                const bad = s.badAt === undefined ? 0 : progress(frame, s.badAt, 8);
                const col = bad > 0.5 ? t.bad : t.accent;
                const glitch = bad > 0 && bad < 1 ? Math.sin(frame * 7) * 10 : 0;
                return (
                  <div key={s.label} style={{...fadeUp(p, 24), transform: `${fadeUp(p, 24).transform} translateX(${glitch}px)`, borderRadius: 14, padding: '20px 24px',
                    border: `3px solid ${col}`, background: bad > 0.5 ? (t.dark ? 'rgba(255,60,90,0.14)' : 'rgba(225,6,0,0.08)') : t.panel,
                    boxShadow: bad > 0.5 && t.glow ? `0 0 40px ${t.bad}66` : undefined}}>
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                      <span style={{fontFamily: t.body, fontWeight: 800, fontSize: 38, color: t.text}}>{s.label}</span>
                      <span style={{fontFamily: t.mono, fontWeight: 700, fontSize: 26, color: bad > 0.5 ? t.onAccent : col, background: bad > 0.5 ? t.bad : 'transparent',
                        padding: '6px 14px', borderRadius: 8, border: bad > 0.5 ? 'none' : `2px solid ${col}`}}>{bad > 0.5 ? 'MALICIOUS' : s.firstParty ? 'first-party' : 'third-party'}</span>
                    </div>
                    <div style={{marginTop: 10, fontFamily: t.mono, fontSize: 28, color: bad > 0.5 ? t.bad : t.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
                      {`<script src="${s.src}">`}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        {lockNoteP > 0 && (
          <div style={{position: 'absolute', top: 92, left: 40, opacity: lockNoteP, transform: `translateY(${(1 - lockNoteP) * -20}px)`,
            background: t.bad, color: '#FFFFFF', fontFamily: t.body, fontWeight: 900, fontSize: 34, padding: '12px 24px', borderRadius: 12}}>
            ▲ {lockNote}
          </div>
        )}
      </div>

      {chip && (() => {
        const p = progress(frame, chip.at, 12);
        const col = tone(t, chip.color ?? 'accent');
        return (
          <div style={{position: 'absolute', top: top + 866, width: '100%', display: 'flex', justifyContent: 'center', ...fadeUp(p, 24)}}>
            <div style={{padding: '16px 32px', borderRadius: 999, border: `3px solid ${col}`, color: col, fontFamily: t.body, fontWeight: 800, fontSize: 40, background: t.panel}}>{chip.text}</div>
          </div>
        );
      })()}

      {stamp && (() => {
        const p = progress(frame, stamp.at, 10);
        const col = tone(t, stamp.color ?? 'bad');
        return (
          <div style={{position: 'absolute', top: top + 600, width: '100%', display: 'flex', justifyContent: 'center', opacity: p}}>
            <div style={{transform: `rotate(-6deg) scale(${interpolate(p, [0, 1], [1.8, 1])})`, border: `6px solid ${col}`, color: col, padding: '14px 30px',
              borderRadius: 14, fontFamily: t.display, fontWeight: 900, fontSize: 64, letterSpacing: 2, background: t.dark ? 'rgba(0,0,0,0.7)' : 'rgba(255,255,255,0.9)'}}>
              {stamp.text}
            </div>
          </div>
        );
      })()}
    </AbsoluteFill>
  );
};
