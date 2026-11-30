import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {progress} from './anim';
import {Logo} from './Logo';
import {SAFE, headingStyle, kickerStyle, tone, useTheme, type Tone} from './theme';

export type FlowNode = {
  label: string; // "Their refineries"
  value?: string; // big number on the card: "+$32 / bbl", "−₹28 / L"
  sub?: string;
  logo?: string;
  // Chips that land one by one inside the card (buyers, products…).
  items?: {text: string; at: number}[];
  at?: number; // frame the card lands (default 0: visible within ~0.25 s)
  color?: Tone | string;
  focus?: boolean; // pulsing glow
  strikeAt?: number; // cross the card out (route abandoned, option gone)
};

export type FlowLink = {
  label: string; // money on the arrow: "pays $120 / bbl"
  at?: number;
  color?: Tone | string;
  // 'money' = ₹/$ tokens keep flowing down the arrow; 'plain' = solid arrow.
  kind?: 'money' | 'plain';
  token?: string;
};

type Props = {
  kicker?: string;
  title?: string;
  nodes: FlowNode[]; // 2–4; 3 reads best
  links: FlowLink[]; // links[i] joins nodes[i] → nodes[i + 1]
  // Lands over the title (the title fades out), never over the cards.
  stamp?: {text: string; at: number; color?: Tone | string};
  nodeH?: number;
  gap?: number; // arrow height between cards
};

const W = 1080 - SAFE.side * 2;

// Big vertical chain of 2–4 cards joined by labelled arrows (money flows, value chains, "where the loss goes").
// Fills ~1000 px of the 9:16 frame; cards land in 8 frames so nothing reads empty after a cut.
export const FlowChain: React.FC<Props> = ({kicker, title, nodes, links, stamp, nodeH = 240, gap = 140}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const head = progress(frame, 0, 8);
  const st = stamp ? progress(frame, stamp.at, 8) : 0;
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: SAFE.top}}>
      {kicker && <div style={{...kickerStyle(t), opacity: head, textAlign: 'center'}}>{kicker}</div>}
      {title && <div style={{...headingStyle(t, 64), opacity: head * (1 - st), textAlign: 'center', marginTop: 6, maxWidth: W}}>{title}</div>}
      <div style={{width: W, marginTop: 28, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        {nodes.map((n, i) => {
          const c = tone(t, n.color ?? 'accent');
          const p = progress(frame, n.at ?? 0, 8);
          const pop = interpolate(p, [0, 0.7, 1], [0.86, 1.03, 1]);
          const sk = n.strikeAt != null ? progress(frame, n.strikeAt, 10) : 0;
          const glow = n.focus ? 0.5 + 0.5 * Math.sin(frame / 7) : 0;
          const link = links[i];
          const lc = link ? tone(t, link.color ?? n.color ?? 'accent') : c;
          const lp = link ? progress(frame, link.at ?? 0, 10) : 0;
          return (
            <React.Fragment key={i}>
              <div
                style={{
                  ...t.card, width: W, height: nodeH, boxSizing: 'border-box', padding: '22px 40px', position: 'relative',
                  borderRadius: Math.min(t.radius, 32), borderLeft: `14px solid ${c}`, opacity: p * (1 - sk * 0.45),
                  transform: `scale(${pop})`, display: 'flex', alignItems: 'center', gap: 28, overflow: 'hidden',
                  boxShadow: n.focus && t.dark ? `0 0 ${30 + glow * 40}px ${c}66` : (t.card as React.CSSProperties).boxShadow,
                }}
              >
                {n.logo && <Logo name={n.logo} height={84} maxWidth={200} />}
                <div style={{flex: 1, minWidth: 0}}>
                  <div style={{fontFamily: t.body, fontSize: 40, fontWeight: 800, color: t.text, lineHeight: 1.1}}>{n.label}</div>
                  {n.sub && <div style={{fontFamily: t.body, fontSize: 30, fontWeight: 600, color: t.muted, marginTop: 6}}>{n.sub}</div>}
                  {n.items && (
                    <div style={{display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 12}}>
                      {n.items.map((it) => {
                        const ip = progress(frame, it.at, 7);
                        return (
                          <div key={it.text} style={{fontFamily: t.body, fontSize: 32, fontWeight: 800, color: t.onAccent, background: c, padding: '6px 20px', borderRadius: 999, opacity: ip, transform: `scale(${interpolate(ip, [0, 1], [1.4, 1])})`}}>
                            {it.text}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
                {n.value && <div style={{...headingStyle(t, 96), color: c, lineHeight: 1, whiteSpace: 'nowrap', letterSpacing: -2}}>{n.value}</div>}
                {sk > 0 && <div style={{position: 'absolute', left: 30, top: nodeH / 2 - 5, height: 10, width: (W - 60) * sk, background: t.bad, borderRadius: 5, transform: 'rotate(-4deg)'}} />}
              </div>
              {link && i < nodes.length - 1 && (
                <div style={{height: gap, width: W, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  <svg width={120} height={gap} style={{position: 'absolute', left: W / 2 - 60, top: 0}}>
                    <line x1={60} y1={6} x2={60} y2={6 + (gap - 40) * lp} stroke={lc} strokeWidth={12} strokeLinecap="round" strokeDasharray={link.kind === 'money' ? '2 22' : undefined} />
                    <path d={`M30 ${gap - 36} L60 ${gap - 6} L90 ${gap - 36}`} fill="none" stroke={lc} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" opacity={lp > 0.9 ? 1 : 0} />
                  </svg>
                  {link.kind === 'money' && lp >= 1 && [0, 1, 2].map((k) => {
                    const y = (((frame - (link.at ?? 0)) * 3 + k * ((gap - 40) / 3)) % (gap - 40));
                    return <div key={k} style={{position: 'absolute', left: W / 2 - 22, top: y, width: 44, height: 44, borderRadius: 22, background: lc, color: t.onAccent, fontFamily: t.body, fontWeight: 900, fontSize: 28, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{link.token ?? '₹'}</div>;
                  })}
                  <div
                    style={{
                      position: 'absolute', left: W / 2 + 64, fontFamily: t.body, fontSize: 38, fontWeight: 900, color: lc,
                      background: t.dark ? '#000000aa' : '#ffffffdd', border: `3px solid ${lc}`, padding: '8px 22px', borderRadius: 999,
                      opacity: lp, transform: `translateX(${(1 - lp) * -20}px)`, whiteSpace: 'nowrap', maxWidth: W / 2 - 64, overflow: 'hidden', textOverflow: 'ellipsis',
                    }}
                  >
                    {link.label}
                  </div>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
      {stamp && (
        <div
          style={{
            position: 'absolute', top: SAFE.top + (kicker ? 36 : 0), fontFamily: t.display, fontWeight: 900, fontSize: 64, letterSpacing: 3,
            color: tone(t, stamp.color ?? 'bad'), border: `8px solid ${tone(t, stamp.color ?? 'bad')}`, padding: '6px 32px', borderRadius: 16,
            background: t.dark ? '#000000cc' : '#ffffffee', opacity: st, transform: `rotate(-3deg) scale(${interpolate(st, [0, 1], [1.8, 1])})`,
          }}
        >
          {stamp.text}
        </div>
      )}
    </AbsoluteFill>
  );
};
