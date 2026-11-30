import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {progress, useEnter} from './anim';
import {Logo} from './Logo';
import {SAFE, tone, useTheme, type Tone} from './theme';

// Big kinetic word that pops over A-roll ("30 CRORE+", "KYUN?").
// Dark themes: glowing text. Light themes: text on a solid tilted block for contrast over footage.
export const Emphasis: React.FC<{text: string; kicker?: string; color?: Tone | string; delay?: number; top?: number; size?: number}> = ({
  text,
  kicker,
  color = 'accent',
  delay = 6,
  top = SAFE.top + 140,
  size = 170,
}) => {
  const t = useTheme();
  const c = tone(t, color);
  const frame = useCurrentFrame();
  const p = useEnter(delay, 12);
  const fade = useEnter(delay);
  const block = !t.dark;
  // Shrink long words so the block never runs off-frame (serif display fonts are wider).
  // All-caps words run ~20% wider than the average-glyph estimate (reel-009: "13-YEAR LOW" in Syne overflowed).
  const caps = /[A-Z]/.test(text) && text === text.toUpperCase() ? 1.2 : 1;
  const fit = Math.min(size, (block ? 860 : 930) / (text.length * t.displayWidth * caps));
  return (
    <AbsoluteFill style={{alignItems: 'center'}}>
      <div style={{position: 'absolute', top, textAlign: 'center', opacity: fade, transform: `scale(${0.6 + 0.4 * p}) rotate(${block ? -2 : 0}deg)`}}>
        <div
          style={{
            fontFamily: t.display,
            fontSize: fit,
            fontWeight: 900,
            whiteSpace: 'nowrap',
            color: block ? t.onAccent : c,
            background: block ? c : undefined,
            padding: block ? '6px 34px 14px' : undefined,
            borderRadius: block ? t.radius / 2 : undefined,
            border: t.hard ? `5px solid ${t.text}` : undefined,
            boxShadow: t.hard ? `10px 10px 0 ${t.text}` : block ? '0 20px 60px rgba(0,0,0,0.2)' : undefined,
            letterSpacing: -3,
            lineHeight: 1,
            textShadow: block ? undefined : `0 10px 50px rgba(0,0,0,0.6)${t.glow ? `, 0 0 60px ${c}66` : ''}`,
            display: 'inline-block',
            overflow: 'hidden',
          }}
        >
          {/* Masked reveal: each letter rises into view, staggered. */}
          {[...text].map((ch, i) => (
            <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', transform: `translateY(${(1 - revealAt(frame, delay + 2 + i * 1.3)) * 110}%)`}}>
              {ch}
            </span>
          ))}
        </div>
        {kicker && (
          <div
            style={{
              display: 'inline-block', marginTop: 22, padding: block ? '8px 20px' : 0, background: block ? t.panel : undefined,
              fontFamily: t.kicker, fontSize: 34, fontWeight: 700, color: t.text, letterSpacing: 4, textTransform: 'uppercase',
              textShadow: block ? undefined : '0 4px 20px rgba(0,0,0,0.7)',
            }}
          >
            {kicker}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

const revealAt = (frame: number, start: number) => progress(frame, start, 8);

// Name/context chip that slides in from the left.
// `logo` = company name or logo-library id, shown before the title.
export const LowerThird: React.FC<{title: string; sub?: string; delay?: number; top?: number; logo?: string}> = ({title, sub, delay = 4, top = 1080, logo}) => {
  const t = useTheme();
  const p = useEnter(delay);
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute', top, left: SAFE.side, display: 'flex', overflow: 'hidden',
          opacity: p, transform: `translateX(${(1 - p) * -80}px)`,
          ...t.card,
          borderRadius: Math.min(t.radius, 20),
          background: t.dark ? 'rgba(12,15,20,0.88)' : t.panel,
        }}
      >
        <div style={{width: 12, background: t.accent}} />
        {logo && (
          <div style={{display: 'flex', alignItems: 'center', paddingLeft: 24}}>
            <Logo name={logo} height={52} />
          </div>
        )}
        <div style={{padding: '20px 30px'}}>
          <div style={{fontFamily: t.display, fontSize: 46, fontWeight: t.displayWeight, color: t.text, letterSpacing: t.displaySpacing / 2}}>{title}</div>
          {sub && <div style={{fontFamily: t.body, fontSize: 28, fontWeight: 500, color: t.muted, marginTop: 4}}>{sub}</div>}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// End-card call to action pill.
export const CtaPill: React.FC<{text: string; delay?: number; top?: number}> = ({text, delay = 10, top = 1120}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const p = useEnter(delay, 14);
  const glow = interpolate(Math.sin(frame / 6), [-1, 1], [0.3, 0.8]);
  return (
    <AbsoluteFill style={{alignItems: 'center'}}>
      <div
        style={{
          position: 'absolute', top, padding: '26px 48px', borderRadius: t.hard ? 8 : 999,
          background: t.accent, color: t.onAccent, fontFamily: t.display, fontSize: 44, fontWeight: 800,
          transform: `scale(${p})`,
          border: t.hard ? `4px solid ${t.text}` : undefined,
          boxShadow: t.hard ? `8px 8px 0 ${t.text}` : t.glow ? `0 0 ${60 * glow}px ${t.accent}` : '0 20px 50px rgba(79,70,229,0.35)',
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

// Small scene id in the corner so revision notes can reference "S07".
export const SceneTag: React.FC<{id: string; kind: string}> = ({id, kind}) => {
  const t = useTheme();
  return (
    <div
      style={{
        position: 'absolute', top: SAFE.top - 120, right: SAFE.side, fontFamily: t.mono, fontSize: 26,
        color: t.dark ? '#FFFFFF' : '#0F172A', opacity: 0.55, background: t.dark ? 'rgba(0,0,0,0.4)' : 'rgba(255,255,255,0.6)',
        padding: '6px 14px', borderRadius: 8,
      }}
    >
      {id} · {kind}
    </div>
  );
};
