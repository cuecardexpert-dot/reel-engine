import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {SAFE, kickerStyle, useTheme} from './theme';

type Props = {
  steps: string[];
  title?: string;
  // Frame each step appears at (local to the scene).
  at: number[];
  // Optionally strike one step out at a given frame.
  strike?: {index: number; at: number};
};

// Vertical step-by-step logic chain. Last step is styled as the payoff.
export const ProcessFlow: React.FC<Props> = ({steps, title, at, strike}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: SAFE.top + 40}}>
      {title && <div style={{...fadeUp(progress(frame, 0, 12)), ...kickerStyle(t), marginBottom: 40}}>{title}</div>}
      {steps.map((s, i) => {
        const p = progress(frame, at[i], 12);
        const last = i === steps.length - 1;
        const struck = strike && strike.index === i ? progress(frame, strike.at, 10) : 0;
        return (
          <React.Fragment key={s}>
            {i > 0 && (
              <svg width="60" height="70" viewBox="0 0 60 70" style={{opacity: p}}>
                <line x1="30" y1="4" x2="30" y2={4 + 50 * p} stroke={t.line} strokeWidth="6" strokeLinecap="round" />
                <path d="M16 46 L30 62 L44 46" fill="none" stroke={t.muted} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" opacity={p > 0.9 ? 1 : 0} />
              </svg>
            )}
            <div
              style={{
                ...t.card,
                ...fadeUp(p, 30),
                position: 'relative', width: 840, height: 130, borderRadius: Math.min(t.radius, 30),
                display: 'flex', alignItems: 'center', gap: 30, padding: '0 36px',
                ...(last ? {background: t.dark ? `${t.accent}1F` : t.highlight, borderColor: t.hard ? t.text : t.accent} : {}),
                boxShadow: last && t.glow && p > 0.5 ? `0 0 50px ${t.accent}44` : t.card.boxShadow,
              }}
            >
              <div style={{width: 64, height: 64, borderRadius: Math.min(32, t.radius), background: last ? t.accent : t.panel2, color: last ? t.onAccent : t.text, fontFamily: t.mono, fontSize: 30, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                {i + 1}
              </div>
              <div style={{fontFamily: t.display, fontSize: 52, fontWeight: t.displayWeight, letterSpacing: t.displaySpacing / 2, color: struck ? t.muted : last && !t.dark ? t.onHighlight : t.text}}>{s}</div>
              {struck > 0 && <div style={{position: 'absolute', left: 30, right: 30, top: 62, height: 8, borderRadius: 4, background: t.bad, transformOrigin: 'left', transform: `scaleX(${struck})`}} />}
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
