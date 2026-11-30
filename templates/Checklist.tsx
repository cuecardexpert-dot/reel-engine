import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {SAFE, kickerStyle, useTheme} from './theme';

// `pending` rows show an amber "?" (an open condition, e.g. approvals not yet granted).
type Props = {title?: string; items: {label: string; ok: boolean; at: number; pending?: boolean}[]};

// Rows that tick (✓), fail (✗) or stay open (?) one by one. A failing row gets extra weight.
export const Checklist: React.FC<Props> = ({title, items}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: SAFE.top + 30}}>
      {title && <div style={{...fadeUp(progress(frame, 0, 12)), ...kickerStyle(t), marginBottom: 40}}>{title}</div>}
      {items.map((it) => {
        const p = progress(frame, it.at, 12);
        const mark = progress(frame, it.at + 6, 10);
        const fail = !it.ok && !it.pending;
        const color = it.pending ? t.accent : it.ok ? t.good : t.bad;
        const paper = t.hard;
        return (
          <div
            key={it.label}
            style={{
              ...t.card,
              ...fadeUp(p, 40),
              width: 900, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: fail ? '40px 40px' : '26px 40px', marginBottom: 24, marginTop: fail ? 26 : 0,
              borderRadius: Math.min(t.radius, 28),
              ...(!fail ? {} : {background: t.dark ? `${t.bad}1F` : paper ? t.bad : '#FFF1F3'}),
              ...(paper ? {} : {borderColor: mark > 0.5 ? color : t.line}),
              ...(fail && mark > 0.5 && t.glow ? {boxShadow: `0 0 60px ${t.bad}55`} : {}),
            }}
          >
            <div style={{fontFamily: t.display, fontWeight: t.displayWeight, letterSpacing: t.displaySpacing / 2, fontSize: fail ? 62 : 54, color: fail && paper ? '#FFFFFF' : t.text}}>{it.label}</div>
            <svg width="76" height="76" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="46" fill={fail && paper ? '#FFFFFF' : color} opacity={mark} />
              {it.pending ? (
                <text x="50" y="68" textAnchor="middle" fill={t.dark ? t.bg : '#FFFFFF'} fontFamily={t.display} fontSize="56" fontWeight={900} opacity={mark}>
                  ?
                </text>
              ) : (
              <path
                d={it.ok ? 'M28 52 L44 68 L74 34' : 'M32 32 L68 68 M68 32 L32 68'}
                fill="none"
                stroke={fail && paper ? t.bad : t.dark ? t.bg : '#FFFFFF'}
                strokeWidth="11"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={1 - mark}
              />
              )}
            </svg>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
