import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {SAFE, kickerStyle, tone, useTheme, type Tone} from './theme';

// Abstract supply-chain map: nodes + arcs on a dot field, no country borders.
// Nodes are placed roughly geographically; tweak `nodes` per story.

type Color = Tone | string;
export type MapNode = {id: string; x: number; y: number; label: string; sub?: string};
export type MapLink = {from: string; to: string; color: Color; drawAt: number; drawLen?: number; dashed?: boolean; broken?: number};
export type NodeState = {r: number; color: Color; at: number; pulse?: boolean; flicker?: {at: number; color: Color}; ghost?: boolean; ring?: {at: number; r: number; label: string}};
export type MapChip = {text: string; x: number; y: number; at: number; color: Color};

type Props = {
  nodes: MapNode[];
  links: MapLink[];
  state: Record<string, NodeState>;
  chips?: MapChip[];
  title?: string;
  banner?: {text: string; at: number; color: Color};
};

const TOP = SAFE.top + 70;
const W = 1080;
const H = 1000;

const arc = (a: MapNode, b: MapNode) => {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const bend = dx > 0 ? -0.28 : 0.28;
  return `M${a.x} ${a.y} Q${mx + dy * bend} ${my - Math.abs(dx) * 0.28} ${b.x} ${b.y}`;
};

export const RouteMap: React.FC<Props> = ({nodes, links, state, chips = [], title, banner}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const dots: React.ReactNode[] = [];
  for (let x = 30; x < W; x += 40) {
    for (let y = 30; y < H; y += 40) {
      const d = Math.hypot(x - W / 2, (y - H / 2) * 1.2) / (W / 2);
      dots.push(<circle key={`${x}-${y}`} cx={x} cy={y} r={2.4} fill={t.dark ? '#2A3240' : t.line} opacity={Math.max(0, 0.9 - d)} />);
    }
  }
  return (
    <AbsoluteFill>
      {title && <div style={{position: 'absolute', top: SAFE.top, width: '100%', textAlign: 'center', ...kickerStyle(t), ...fadeUp(progress(frame, 0, 12))}}>{title}</div>}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', top: TOP, left: 0}}>
        {dots}
        {links.map((l) => {
          const p = progress(frame, l.drawAt, l.drawLen ?? 22);
          const broken = l.broken !== undefined ? progress(frame, l.broken, 8) : 0;
          return (
            <path
              key={`${l.from}-${l.to}`}
              d={arc(byId[l.from], byId[l.to])}
              fill="none"
              stroke={broken ? t.bad : tone(t, l.color)}
              strokeWidth={6}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray={l.dashed || broken ? '0.03 0.025' : '1 1'}
              strokeDashoffset={l.dashed || broken ? -frame * 0.004 : 1 - p}
              opacity={l.dashed || broken ? p : 1}
            />
          );
        })}
        {nodes.map((n) => {
          const s = state[n.id];
          if (!s) return null;
          const p = progress(frame, s.at, 14);
          const base = tone(t, s.color);
          const flick = s.flicker && frame >= s.flicker.at;
          const color = flick ? (Math.floor(frame / 4) % 3 === 0 ? base : tone(t, s.flicker!.color)) : base;
          const pulse = ((frame + 20) % 45) / 45;
          const ring = s.ring ? progress(frame, s.ring.at, 30) : 0;
          return (
            <g key={n.id} opacity={s.ghost ? 0.35 : 1}>
              {s.ring && ring > 0 && <circle cx={n.x} cy={n.y} r={s.ring.r * ring} fill={color} opacity={0.14} stroke={color} strokeOpacity={0.5} strokeWidth={3} />}
              {s.pulse && p >= 1 && <circle cx={n.x} cy={n.y} r={s.r + pulse * 50} fill="none" stroke={color} strokeWidth={4} opacity={1 - pulse} />}
              <circle cx={n.x} cy={n.y} r={s.r * p} fill={color} stroke={t.hard ? t.text : 'none'} strokeWidth={4} />
              <circle cx={n.x} cy={n.y} r={s.r * p * 0.4} fill={t.bg} opacity={s.ghost ? 0 : 0.6} />
              <text x={n.x} y={n.y + s.r + 48} textAnchor="middle" fill={s.ghost ? t.muted : t.text} fontFamily={t.display} fontSize={36} fontWeight={800} opacity={p}>
                {n.label}
              </text>
              {n.sub && !s.ghost && (
                <text x={n.x} y={n.y + s.r + 86} textAnchor="middle" fill={t.muted} fontFamily={t.body} fontSize={26} fontWeight={600} opacity={p}>
                  {n.sub}
                </text>
              )}
              {s.ring && ring > 0.6 && (
                <text x={n.x} y={n.y - s.ring.r - 14} textAnchor="middle" fill={color} fontFamily={t.kicker} fontSize={26} fontWeight={800} opacity={(ring - 0.6) / 0.4}>
                  {s.ring.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      {chips.map((c) => {
        const p = progress(frame, c.at, 10);
        const col = tone(t, c.color);
        return (
          <div
            key={c.text}
            style={{
              position: 'absolute', left: c.x, top: TOP + c.y, transform: `translate(-50%, -50%) scale(${0.7 + 0.3 * p})`, opacity: p,
              display: 'flex', alignItems: 'center', gap: 12, padding: '14px 26px', borderRadius: t.hard ? 6 : 999,
              background: t.dark ? `${col}22` : t.panel, border: `${t.hard ? 3 : 2}px solid ${t.hard ? t.text : col}`,
              boxShadow: t.hard ? `5px 5px 0 ${t.text}` : t.dark ? undefined : '0 10px 30px rgba(15,23,42,0.12)',
              color: t.text, fontFamily: t.body, fontSize: 32, fontWeight: 800, whiteSpace: 'nowrap',
            }}
          >
            <span style={{width: 14, height: 14, borderRadius: 7, background: col}} />
            {c.text}
          </div>
        );
      })}
      {banner && (
        <div style={{position: 'absolute', top: SAFE.top - 10, width: '100%', display: 'flex', justifyContent: 'center'}}>
          <div
            style={{
              padding: '18px 36px', borderRadius: Math.min(18, t.radius), background: tone(t, banner.color), color: t.dark ? t.bg : '#FFFFFF',
              fontFamily: t.display, fontSize: 46, fontWeight: 900, letterSpacing: 1,
              border: t.hard ? `4px solid ${t.text}` : undefined, boxShadow: t.hard ? `8px 8px 0 ${t.text}` : undefined,
              opacity: progress(frame, banner.at, 8), transform: `scale(${0.8 + 0.2 * progress(frame, banner.at, 10)})`,
            }}
          >
            {banner.text}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
