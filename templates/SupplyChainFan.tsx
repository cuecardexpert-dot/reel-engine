import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {Logo} from './Logo';
import {SAFE, kickerStyle, useTheme} from './theme';

type Site = {name: string; logo?: string};

type Props = {
  kicker?: string;
  // The shared supplier at the top ("Optimizely", "A/B testing script").
  supplier: {label: string; sub?: string; tag?: string};
  // Up to 6 sites (2 × 3 grid of mini browser windows). Use only sites confirmed by the sources.
  sites: Site[];
  // Frame the links from supplier to sites draw in (staggered).
  linkAt?: number;
  // Frame the supplier is poisoned; red pulses then travel down each link and infect the windows.
  poisonAt?: number;
  // "+172 more" pill under the grid.
  more?: {text: string; at: number};
  stamp?: {text: string; at: number};
};

const COLS = 2;
const CW = 400;
const CH = 180;
const GX = 60;
const GY = 34;

// Hero: one shared supplier feeding code into many unrelated websites. Poison it once and every site
// that loads it turns red. Software supply chain, third-party scripts, SDK / CDN / vendor incidents.
export const SupplyChainFan: React.FC<Props> = ({kicker, supplier, sites, linkAt = 10, poisonAt, more, stamp}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const enter = progress(frame, 0, 16);
  const poison = poisonAt === undefined ? 0 : progress(frame, poisonAt, 10);
  const top = SAFE.top + (kicker ? 80 : 20);
  const supY = top + 20;
  const gridTop = supY + 250;
  const gridW = COLS * CW + (COLS - 1) * GX;
  const gx0 = (1080 - gridW) / 2;
  const rows = Math.ceil(sites.length / COLS);
  const supCol = poison > 0.5 ? t.bad : t.accent;
  const pulse = 0.85 + 0.15 * Math.sin(frame / 3);

  const cell = (i: number) => {
    const c = i % COLS;
    const r = Math.floor(i / COLS);
    return {x: gx0 + c * (CW + GX), y: gridTop + r * (CH + GY)};
  };

  return (
    <AbsoluteFill>
      {kicker && <div style={{position: 'absolute', top: SAFE.top + 10, width: '100%', textAlign: 'center', ...kickerStyle(t), ...fadeUp(enter)}}>{kicker}</div>}

      {/* Links */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {sites.map((_, i) => {
          const {x, y} = cell(i);
          const x1 = 540, y1 = supY + 170;
          const x2 = x + CW / 2, y2 = y;
          const d = `M ${x1} ${y1} C ${x1} ${y1 + 80}, ${x2} ${y2 - 90}, ${x2} ${y2}`;
          const p = progress(frame, linkAt + i * 3, 16);
          const travel = poisonAt === undefined ? 0 : progress(frame, poisonAt + 8 + i * 4, 18);
          const len = 900;
          return (
            <g key={i}>
              <path d={d} fill="none" stroke={t.line} strokeWidth={5} strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
              <path d={d} fill="none" stroke={t.bad} strokeWidth={7} strokeDasharray={len} strokeDashoffset={len * (1 - travel)} opacity={travel > 0 ? 1 : 0}
                style={t.glow ? {filter: `drop-shadow(0 0 10px ${t.bad})`} : undefined} />
            </g>
          );
        })}
      </svg>

      {/* Supplier */}
      <div style={{position: 'absolute', top: supY, width: '100%', display: 'flex', justifyContent: 'center', ...fadeUp(enter, 30)}}>
        <div style={{...t.card, borderRadius: Math.max(t.radius, 18), padding: '26px 48px', textAlign: 'center', minWidth: 560,
          border: `4px solid ${supCol}`, transform: `scale(${poison > 0.5 ? pulse * 1.02 : 1})`,
          boxShadow: poison > 0.5 && t.glow ? `0 0 60px ${t.bad}88` : (t.card.boxShadow as string)}}>
          <div style={{fontFamily: t.mono, fontSize: 26, color: t.muted, letterSpacing: 2}}>{poison > 0.5 ? '☠ POISONED SUPPLIER' : supplier.tag ?? 'SHARED SUPPLIER'}</div>
          <div style={{marginTop: 6, fontFamily: t.display, fontWeight: t.displayWeight, fontSize: 64, color: supCol}}>{supplier.label}</div>
          {supplier.sub && <div style={{marginTop: 4, fontFamily: t.body, fontWeight: 600, fontSize: 30, color: t.muted}}>{supplier.sub}</div>}
        </div>
      </div>

      {/* Sites */}
      {sites.map((s, i) => {
        const {x, y} = cell(i);
        const p = progress(frame, linkAt + 8 + i * 3, 14);
        const hit = poisonAt === undefined ? 0 : progress(frame, poisonAt + 24 + i * 4, 8);
        const col = hit > 0.5 ? t.bad : t.line;
        return (
          <div key={s.name} style={{position: 'absolute', left: x, top: y, width: CW, height: CH, ...fadeUp(p, 30)}}>
            <div style={{width: '100%', height: '100%', borderRadius: 16, overflow: 'hidden', border: `3px solid ${col}`, background: t.dark ? t.panel : '#FFFFFF',
              boxShadow: hit > 0.5 && t.glow ? `0 0 34px ${t.bad}66` : undefined, transform: `scale(${interpolate(hit, [0, 0.5, 1], [1, 1.06, 1])})`}}>
              <div style={{height: 34, display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px', background: t.panel2, borderBottom: `2px solid ${t.line}`}}>
                {[0, 1, 2].map((k) => <div key={k} style={{width: 11, height: 11, borderRadius: 6, background: t.muted, opacity: 0.6}} />)}
              </div>
              <div style={{height: CH - 34 - 46, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 18px'}}>
                {s.logo ? <Logo name={s.logo} height={64} maxWidth={300} /> : <span style={{fontFamily: t.display, fontWeight: t.displayWeight, fontSize: 46, color: t.text}}>{s.name}</span>}
              </div>
              <div style={{height: 46, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: t.mono, fontSize: 26, fontWeight: 700,
                color: hit > 0.5 ? '#FFFFFF' : t.muted, background: hit > 0.5 ? t.bad : 'transparent'}}>
                {hit > 0.5 ? 'malicious script' : '<script>'}
              </div>
            </div>
          </div>
        );
      })}

      {more && (() => {
        const p = progress(frame, more.at, 12);
        return (
          <div style={{position: 'absolute', top: gridTop + rows * (CH + GY) - 16, width: '100%', display: 'flex', justifyContent: 'center', ...fadeUp(p, 24)}}>
            <div style={{padding: '12px 30px', borderRadius: 999, background: t.bad, color: '#FFFFFF', fontFamily: t.body, fontWeight: 900, fontSize: 38}}>{more.text}</div>
          </div>
        );
      })()}

      {stamp && (() => {
        const p = progress(frame, stamp.at, 10);
        return (
          <div style={{position: 'absolute', top: gridTop + 180, width: '100%', display: 'flex', justifyContent: 'center', opacity: p}}>
            <div style={{transform: `rotate(-6deg) scale(${interpolate(p, [0, 1], [1.8, 1])})`, border: `6px solid ${t.bad}`, color: t.bad, padding: '14px 30px',
              borderRadius: 14, fontFamily: t.display, fontWeight: 900, fontSize: 60, letterSpacing: 2, background: t.dark ? 'rgba(0,0,0,0.8)' : 'rgba(255,255,255,0.92)'}}>
              {stamp.text}
            </div>
          </div>
        );
      })()}
    </AbsoluteFill>
  );
};
