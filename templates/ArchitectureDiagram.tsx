import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {Logo} from './Logo';
import {SAFE, kickerStyle, tone, useTheme, type Tone} from './theme';

export type ArchNode = {
  id: string;
  label: string;
  sub?: string;
  // Position on a 0–100 grid inside the diagram area (x across, y down).
  x: number;
  y: number;
  icon?: 'user' | 'phone' | 'server' | 'db' | 'cloud' | 'bank' | 'lock' | 'globe' | 'cpu' | 'queue';
  logo?: string;
  color?: Tone | string;
  at?: number;
  // Marks the node as failed (red, shaking) from this frame.
  failAt?: number;
};
export type ArchEdge = {
  from: string;
  to: string;
  label?: string;
  at?: number;
  // Animated packets travelling along the edge from this frame.
  flowAt?: number;
  // Edge breaks (red dashed + ✕) from this frame.
  breakAt?: number;
  color?: Tone | string;
};

type Props = {
  title?: string;
  nodes: ArchNode[];
  edges: ArchEdge[];
  // Diagram area height in px (width is the safe width).
  height?: number;
  delay?: number;
};

const W = 1080 - SAFE.side * 2;
const NODE_W = 260;
const NODE_H = 132;

const ICONS: Record<NonNullable<ArchNode['icon']>, string> = {
  user: 'M12 12a4.5 4.5 0 100-9 4.5 4.5 0 000 9zm-8 9c0-4.4 3.6-7 8-7s8 2.6 8 7z',
  phone: 'M7 2h10a2 2 0 012 2v16a2 2 0 01-2 2H7a2 2 0 01-2-2V4a2 2 0 012-2zm3 17h4v-1.5h-4z',
  server: 'M3 4h18v6H3zm0 10h18v6H3zm3-7.5h2v1H6zm0 10h2v1H6z',
  db: 'M12 2c4.4 0 8 1.3 8 3v14c0 1.7-3.6 3-8 3s-8-1.3-8-3V5c0-1.7 3.6-3 8-3zm0 2C8 4 6 5 6 5s2 1 6 1 6-1 6-1-2-1-6-1z',
  cloud: 'M7 19a5 5 0 01-.6-10A6.5 6.5 0 0119 9.5 4.5 4.5 0 0118 19z',
  bank: 'M12 2l10 5v2H2V7zm-7 9h3v7H5zm5.5 0h3v7h-3zm5.5 0h3v7h-3zM2 20h20v2H2z',
  lock: 'M7 10V7a5 5 0 0110 0v3h1a1 1 0 011 1v10a1 1 0 01-1 1H6a1 1 0 01-1-1V11a1 1 0 011-1zm2 0h6V7a3 3 0 00-6 0z',
  globe: 'M12 2a10 10 0 110 20 10 10 0 010-20zm0 2c-1.5 2-2.3 4.6-2.4 7h4.8C14.3 8.6 13.5 6 12 4zm-4.4 7c.1-2.3.7-4.5 1.7-6.3A8 8 0 004 11zm8.8 0H20a8 8 0 00-5.3-6.3c1 1.8 1.6 4 1.7 6.3zM4 13a8 8 0 005.3 6.3c-1-1.8-1.6-4-1.7-6.3zm5.6 0c.1 2.4.9 5 2.4 7 1.5-2 2.3-4.6 2.4-7zm6.8 0c-.1 2.3-.7 4.5-1.7 6.3A8 8 0 0020 13z',
  cpu: 'M8 2h2v2h4V2h2v2h2a2 2 0 012 2v2h2v2h-2v4h2v2h-2v2a2 2 0 01-2 2h-2v2h-2v-2h-4v2H8v-2H6a2 2 0 01-2-2v-2H2v-2h2v-4H2V8h2V6a2 2 0 012-2h2zm0 6v8h8V8z',
  queue: 'M3 5h18v4H3zm0 5h18v4H3zm0 5h18v4H3z',
};

// Boxes-and-arrows system diagram: nodes pop in, edges draw, packets flow, and a failure can
// break an edge or take a node down. "How UPI works", "How the outage happened", AI agent pipelines.
export const ArchitectureDiagram: React.FC<Props> = ({title, nodes, edges, height = 1000, delay = 4}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const pos = (n: ArchNode) => ({x: (n.x / 100) * (W - NODE_W) + NODE_W / 2, y: (n.y / 100) * (height - NODE_H) + NODE_H / 2});
  const byId = Object.fromEntries(nodes.map((n, i) => [n.id, {n, i}]));
  const nodeAt = (n: ArchNode, i: number) => n.at ?? delay + i * 8;

  // Edge endpoints clipped to the node boxes so arrows touch the border.
  const clip = (a: {x: number; y: number}, b: {x: number; y: number}) => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const s = Math.min(Math.abs((NODE_W / 2 + 8) / (dx || 1e-6)), Math.abs((NODE_H / 2 + 8) / (dy || 1e-6)));
    return {x: a.x + dx * s, y: a.y + dy * s};
  };

  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: SAFE.top + 10}}>
      {title && <div style={{...fadeUp(progress(frame, 0, 12)), ...kickerStyle(t), textAlign: 'center', marginBottom: 24}}>{title}</div>}
      <div style={{position: 'relative', width: W, height}}>
        <svg width={W} height={height} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <defs>
            <marker id="ad-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10z" fill={t.muted} />
            </marker>
            <marker id="ad-arrow-bad" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10z" fill={t.bad} />
            </marker>
          </defs>
          {edges.map((e, i) => {
            const A = byId[e.from];
            const B = byId[e.to];
            if (!A || !B) return null;
            const at = e.at ?? Math.max(nodeAt(A.n, A.i), nodeAt(B.n, B.i)) + 8;
            const p = progress(frame, at, 16);
            if (p <= 0) return null;
            const a = clip(pos(A.n), pos(B.n));
            const b = clip(pos(B.n), pos(A.n));
            const len = Math.hypot(b.x - a.x, b.y - a.y);
            const broken = e.breakAt != null && frame >= e.breakAt;
            const c = broken ? t.bad : tone(t, e.color ?? 'muted');
            const packets = e.flowAt != null && frame >= e.flowAt && !broken ? 3 : 0;
            const mid = {x: (a.x + b.x) / 2, y: (a.y + b.y) / 2};
            return (
              <g key={i}>
                <line
                  x1={a.x} y1={a.y} x2={a.x + (b.x - a.x) * p} y2={a.y + (b.y - a.y) * p}
                  stroke={c} strokeWidth={t.hard ? 6 : 5} strokeLinecap="round"
                  strokeDasharray={broken ? '14 12' : undefined}
                  markerEnd={p >= 1 ? `url(#${broken ? 'ad-arrow-bad' : 'ad-arrow'})` : undefined}
                />
                {Array.from({length: packets}, (_, k) => {
                  const f = (((frame - e.flowAt!) / 40 + k / packets) % 1 + 1) % 1;
                  const pc = tone(t, e.color && e.color !== 'muted' ? e.color : 'accent');
                  return <circle key={k} cx={a.x + (b.x - a.x) * f} cy={a.y + (b.y - a.y) * f} r={10} fill={pc} style={{filter: t.glow ? `drop-shadow(0 0 10px ${pc})` : undefined}} />;
                })}
                {broken && (
                  <g transform={`translate(${mid.x} ${mid.y}) scale(${progress(frame, e.breakAt!, 8)})`}>
                    <circle r={30} fill={t.bad} stroke={t.hard ? t.text : t.bg} strokeWidth={5} />
                    <path d="M-11 -11L11 11M11 -11L-11 11" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
                  </g>
                )}
                {e.label && len > 160 && !broken && (
                  <g opacity={progress(frame, at + 10, 10)}>
                    <rect x={mid.x - e.label.length * 8 - 14} y={mid.y - 22} width={e.label.length * 16 + 28} height={44} rx={t.hard ? 2 : 22} fill={t.bg} stroke={t.line} strokeWidth={2} />
                    <text x={mid.x} y={mid.y + 8} textAnchor="middle" fill={t.text} fontFamily={t.mono} fontSize={22} fontWeight={700}>{e.label}</text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>

        {nodes.map((n, i) => {
          const at = nodeAt(n, i);
          const p = progress(frame, at, 14);
          const {x, y} = pos(n);
          const failed = n.failAt != null && frame >= n.failAt;
          const shake = failed ? Math.sin((frame - n.failAt!) * 1.8) * 8 * Math.max(0, 1 - (frame - n.failAt!) / 20) : 0;
          const c = failed ? t.bad : tone(t, n.color ?? 'accent');
          return (
            <div
              key={n.id}
              style={{
                position: 'absolute', left: x - NODE_W / 2 + shake, top: y - NODE_H / 2, width: NODE_W, height: NODE_H,
                display: 'flex', alignItems: 'center', gap: 14, padding: '0 18px', borderRadius: Math.min(t.radius, 22),
                background: failed ? `${t.bad}22` : t.panel, border: `${t.hard ? 4 : 3}px solid ${failed ? t.bad : t.hard ? t.text : `${c}88`}`,
                boxShadow: t.hard ? `6px 6px 0 ${t.text}` : t.glow ? `0 0 34px ${c}33` : '0 14px 34px rgba(15,23,42,0.12)',
                opacity: p, transform: `scale(${0.7 + 0.3 * p})`,
              }}
            >
              {n.logo ? (
                <div style={{flexShrink: 0}}><Logo name={n.logo} height={40} maxWidth={90} /></div>
              ) : n.icon ? (
                <div style={{width: 64, height: 64, flexShrink: 0, borderRadius: Math.min(t.radius, 16), background: `${c}22`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  <svg width="38" height="38" viewBox="0 0 24 24"><path d={ICONS[n.icon]} fill={c} fillRule="evenodd" /></svg>
                </div>
              ) : null}
              <div style={{minWidth: 0}}>
                <div style={{fontFamily: t.body, fontSize: 30, fontWeight: 800, color: t.text, lineHeight: 1.1}}>{n.label}</div>
                {n.sub && <div style={{fontFamily: t.mono, fontSize: 26, fontWeight: 600, color: failed ? t.bad : t.muted, marginTop: 4}}>{failed ? 'DOWN' : n.sub}</div>}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
