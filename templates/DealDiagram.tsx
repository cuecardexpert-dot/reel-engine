import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {Logo} from './Logo';
import {SAFE, headingStyle, kickerStyle, tone, useTheme, type Tone} from './theme';

export type DealNode = {
  id: string;
  label: string;
  sub?: string; // "Holding co", "Promoter", "Listed"
  // Logo-library name; omitted = text only (people, funds, govt bodies — never use emblems).
  logo?: string;
  // Position on a 0–100 grid inside the diagram area.
  x: number;
  y: number;
  at?: number; // frame it appears
  color?: Tone | string;
  // Highlighted node (the company the story is about).
  focus?: boolean;
};

export type DealLink = {
  from: string;
  to: string;
  // 'owns': solid arrow with a stake pill ("74%"). 'money': dashed lane with ₹ tokens travelling along.
  kind?: 'owns' | 'money';
  label?: string; // "74%", "₹2,000 Cr", "royalty 3%"
  at?: number;
  color?: Tone | string;
  // Strike the link at this frame (stake sold, deal called off).
  cutAt?: number;
};

type Props = {
  title?: string;
  headline?: string;
  nodes: DealNode[];
  links: DealLink[];
  // Rubber stamp at the end ("DEAL OFF", "CCI APPROVED").
  stamp?: {text: string; at: number; color?: Tone | string};
  note?: string; // small line under the diagram (source / "as of")
  delay?: number;
};

const W = 1080 - SAFE.side * 2;
const H = 820;
const BW = 300; // node box
const BH = 150;
const TOKEN = '₹';

// Edge point of a box (centre c, half sizes) in the direction of another point.
const edge = (cx: number, cy: number, tx: number, ty: number, pad = 10) => {
  const dx = tx - cx;
  const dy = ty - cy;
  if (!dx && !dy) return {x: cx, y: cy};
  const s = Math.min((BW / 2 + pad) / Math.abs(dx || 1e-9), (BH / 2 + pad) / Math.abs(dy || 1e-9));
  return {x: cx + dx * s, y: cy + dy * s};
};

// Ownership and money-flow diagram: who owns whom (stake arrows with % pills) and where the money goes
// (dashed lanes with ₹ tokens moving). Nodes on a 0–100 grid; links draw in at `at`, can be cut (`cutAt`).
// Holding structures, promoter stakes, cross-holdings, royalties, round-tripping, deal structures.
export const DealDiagram: React.FC<Props> = ({title, headline, nodes, links, stamp, note, delay = 4}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const top = headline ? 150 : title ? 70 : 0;
  const pos = (n: DealNode) => ({x: BW / 2 + (n.x / 100) * (W - BW), y: BH / 2 + (n.y / 100) * (H - BH)});
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const stampP = stamp ? progress(frame, stamp.at, 8) : 0;
  const sc = tone(t, stamp?.color ?? 'bad');

  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: SAFE.top + 10}}>
      {title && <div style={{...fadeUp(progress(frame, delay, 12)), ...kickerStyle(t), textAlign: 'center'}}>{title}</div>}
      {headline && <div style={{...fadeUp(progress(frame, delay + 4, 14)), ...headingStyle(t, 60), textAlign: 'center', maxWidth: W, marginTop: 12}}>{headline}</div>}
      <div style={{position: 'relative', width: W, height: H, marginTop: top ? 34 : 0}}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <defs>
            {links.map((l, i) => (
              <marker key={i} id={`dd-arrow-${i}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                <path d="M0 0 L10 5 L0 10 z" fill={tone(t, l.color ?? (l.kind === 'money' ? 'good' : 'text'))} />
              </marker>
            ))}
          </defs>
          {links.map((l, i) => {
            const a = byId[l.from];
            const b = byId[l.to];
            if (!a || !b) return null;
            const pa = pos(a);
            const pb = pos(b);
            const s = edge(pa.x, pa.y, pb.x, pb.y);
            const e = edge(pb.x, pb.y, pa.x, pa.y, 18);
            const at = l.at ?? delay + 20 + i * 12;
            const p = progress(frame, at, 16);
            const c = tone(t, l.color ?? (l.kind === 'money' ? 'good' : 'text'));
            const cut = l.cutAt != null ? progress(frame, l.cutAt, 8) : 0;
            const ex = s.x + (e.x - s.x) * p;
            const ey = s.y + (e.y - s.y) * p;
            const money = l.kind === 'money';
            // Cut mark sits past the midpoint so it never hides the label pill.
            const mx = s.x + (e.x - s.x) * 0.74;
            const my = s.y + (e.y - s.y) * 0.74;
            return (
              <g key={i} opacity={p > 0 ? 1 - cut * 0.55 : 0}>
                <line
                  x1={s.x} y1={s.y} x2={ex} y2={ey} stroke={c} strokeWidth={money ? 6 : 7} strokeLinecap="round"
                  strokeDasharray={money ? '16 14' : undefined} strokeDashoffset={money ? -frame * 1.6 : undefined}
                  markerEnd={p > 0.95 ? `url(#dd-arrow-${i})` : undefined} style={{filter: t.glow ? `drop-shadow(0 0 8px ${c})` : undefined}}
                />
                {money && p >= 1 && cut < 1 &&
                  [0, 1, 2].map((k) => {
                    const u = ((frame - at) / 50 + k / 3) % 1;
                    return (
                      <g key={k} transform={`translate(${s.x + (e.x - s.x) * u} ${s.y + (e.y - s.y) * u})`} opacity={Math.min(1, u * 6, (1 - u) * 6)}>
                        <circle r={20} fill={c} stroke={t.hard ? t.text : t.panel} strokeWidth={3} />
                        <text y={8} textAnchor="middle" fontFamily={t.body} fontSize={24} fontWeight={900} fill={t.onAccent}>{TOKEN}</text>
                      </g>
                    );
                  })}
                {cut > 0 && (
                  <g transform={`translate(${mx} ${my})`} opacity={cut}>
                    <circle r={30} fill={t.bad} stroke={t.hard ? t.text : t.panel} strokeWidth={4} />
                    <path d="M-12 -12 L12 12 M12 -12 L-12 12" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
                  </g>
                )}
              </g>
            );
          })}
        </svg>

        {/* Link labels (HTML so they pick up theme fonts and wrap safely). */}
        {links.map((l, i) => {
          const a = byId[l.from];
          const b = byId[l.to];
          if (!a || !b || !l.label) return null;
          const pa = pos(a);
          const pb = pos(b);
          const at = l.at ?? delay + 20 + i * 12;
          const p = progress(frame, at + 10, 10);
          const c = tone(t, l.color ?? (l.kind === 'money' ? 'good' : 'accent'));
          const cut = l.cutAt != null ? progress(frame, l.cutAt, 8) : 0;
          const mx = (pa.x + pb.x) / 2;
          const my = (pa.y + pb.y) / 2;
          return (
            <div
              key={i}
              style={{
                position: 'absolute', left: mx, top: my, transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * p})`, opacity: p,
                padding: '8px 18px', borderRadius: t.hard ? 4 : 999, background: l.kind === 'money' ? c : t.panel, color: l.kind === 'money' ? t.onAccent : t.text,
                border: `3px solid ${c}`, fontFamily: t.display, fontSize: 34, fontWeight: 900, whiteSpace: 'nowrap',
                textDecoration: cut > 0.5 ? 'line-through' : undefined, boxShadow: t.hard ? `4px 4px 0 ${t.text}` : '0 8px 24px rgba(0,0,0,0.25)',
              }}
            >
              {l.label}
            </div>
          );
        })}

        {nodes.map((n, i) => {
          const p = progress(frame, n.at ?? delay + 6 + i * 6, 12);
          const {x, y} = pos(n);
          const c = tone(t, n.color ?? (n.focus ? 'accent' : 'text'));
          return (
            <div
              key={n.id}
              style={{
                position: 'absolute', left: x - BW / 2, top: y - BH / 2, width: BW, height: BH, boxSizing: 'border-box', padding: '14px 18px',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, textAlign: 'center',
                borderRadius: Math.min(22, t.radius), ...t.card, border: `${n.focus ? 4 : 2}px solid ${n.focus ? c : t.hard ? t.text : t.line}`,
                boxShadow: n.focus && t.glow ? `0 0 40px ${c}66` : (t.card.boxShadow as string | undefined),
                opacity: p, transform: `scale(${0.85 + 0.15 * p})`,
              }}
            >
              {n.logo && <Logo name={n.logo} height={44} maxWidth={220} />}
              <div style={{fontFamily: t.display, fontWeight: 800, fontSize: n.logo ? 28 : 36, lineHeight: 1.1, color: n.focus ? c : t.text}}>{n.label}</div>
              {n.sub && <div style={{fontFamily: t.mono, fontSize: 26, fontWeight: 700, color: t.muted, letterSpacing: 1, textTransform: 'uppercase'}}>{n.sub}</div>}
            </div>
          );
        })}

        {stamp && stampP > 0 && (
          <div
            style={{
              position: 'absolute', left: '50%', top: '50%', transform: `translate(-50%, -50%) rotate(-10deg) scale(${1.8 - 0.8 * stampP})`, opacity: stampP,
              padding: '14px 34px', border: `8px solid ${sc}`, borderRadius: 14, color: sc, fontFamily: t.display, fontWeight: 900, fontSize: 76,
              letterSpacing: 4, whiteSpace: 'nowrap', background: t.dark ? 'rgba(0,0,0,0.55)' : 'rgba(255,255,255,0.75)', textTransform: 'uppercase',
            }}
          >
            {stamp.text}
          </div>
        )}
      </div>
      {note && <div style={{...fadeUp(progress(frame, delay + 30, 12), 10), marginTop: 14, fontFamily: t.mono, fontSize: 26, fontWeight: 700, color: t.muted, maxWidth: W, textAlign: 'center'}}>{note}</div>}
    </AbsoluteFill>
  );
};
