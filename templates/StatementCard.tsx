import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {fadeUp, progress, useEnter} from './anim';
import {SAFE, headingStyle, tone, useTheme, type Tone} from './theme';

type Props = {
  speaker: string;
  context?: string;
  // `*phrase*` is highlighted in the card's tone.
  statement: string;
  // Struck-out expectation shown above the card.
  expected?: string;
  initials?: string;
  note?: string;
  color?: Tone | string;
};

export const StatementCard: React.FC<Props> = ({speaker, context, statement, expected, initials = 'CEO', note, color = 'bad'}) => {
  const t = useTheme();
  const c = tone(t, color);
  const frame = useCurrentFrame();
  const exp = useEnter(0);
  const strike = progress(frame, 10, 10);
  const card = useEnter(expected ? 22 : 2);
  const parts = statement.split(/(\*[^*]+\*)/).filter(Boolean);
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: SAFE.top + 60}}>
      {expected && (
        <div style={{...fadeUp(exp), display: 'flex', alignItems: 'center', gap: 24, marginBottom: 56}}>
          <div style={{fontFamily: t.kicker, fontSize: 28, fontWeight: 700, letterSpacing: 4, color: t.muted}}>EXPECTED</div>
          <div style={{...t.card, position: 'relative', padding: '18px 34px', borderRadius: Math.min(20, t.radius), fontFamily: t.display, fontSize: 48, fontWeight: t.displayWeight, color: strike > 0.5 ? t.muted : t.text}}>
            {expected}
            <div style={{position: 'absolute', left: 20, right: 20, top: '50%', height: 7, marginTop: -3, borderRadius: 4, background: t.bad, transformOrigin: 'left', transform: `scaleX(${strike})`}} />
          </div>
        </div>
      )}
      <div
        style={{
          ...t.card,
          width: 1080 - SAFE.side * 2,
          padding: '56px 56px 48px',
          borderRadius: t.radius,
          borderLeft: `12px solid ${c}`,
          opacity: card,
          transform: `translateY(${(1 - card) * 100}px)`,
        }}
      >
        <div style={{...headingStyle(t, 62), lineHeight: 1.18}}>
          {parts.map((p, i) =>
            p.startsWith('*') ? (
              <span key={i} style={{color: c}}>
                {p.slice(1, -1)}
              </span>
            ) : (
              <span key={i}>{p}</span>
            ),
          )}
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 22, marginTop: 44}}>
          <div style={{width: 84, height: 84, borderRadius: 42, background: t.panel2, border: `2px solid ${t.line}`, color: t.text, fontFamily: t.mono, fontSize: 26, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            {initials}
          </div>
          <div>
            <div style={{fontFamily: t.body, fontSize: 36, fontWeight: 800, color: t.text}}>{speaker}</div>
            {context && <div style={{fontFamily: t.body, fontSize: 28, fontWeight: 500, color: t.muted}}>{context}</div>}
          </div>
        </div>
        {note && <div style={{marginTop: 26, fontFamily: t.mono, fontSize: 26, fontWeight: 500, color: t.muted}}>{note}</div>}
      </div>
    </AbsoluteFill>
  );
};
