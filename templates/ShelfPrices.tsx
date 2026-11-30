import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {Logo} from './Logo';
import {CAPTION_TOP, SAFE, headingStyle, kickerStyle, tone, useTheme, type Tone} from './theme';

export type ShelfItem = {
  // Product name on the box, e.g. "PS5".
  name: string;
  // Logo from assets/logos (badge on the box). Optional.
  logo?: string;
  // Small line under the name, e.g. "Launch 2020".
  sub?: string;
  // Price on the tag before the flip ("$499").
  from: string;
  // Price after the flip ("$649"). Omit to keep the tag unchanged.
  to?: string;
  // Delta chip that pops above the box ("+$150").
  delta?: string;
  // Frame the box slides onto the shelf.
  at: number;
  // Frame the tag flips to `to` (and the chip pops).
  flipAt?: number;
  tone?: Tone | string;
};

type Props = {
  kicker?: string;
  title?: string;
  items: ShelfItem[];
  source?: string;
  // Note under the tags (e.g. "US list prices").
  note?: string;
};

// Generic console/device box (no real product art): a box with a device silhouette.
const DeviceBox: React.FC<{w: number; h: number; c: string; panel: string; line: string}> = ({w, h, c, panel, line}) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{position: 'absolute', inset: 0}}>
    <defs>
      <linearGradient id={`box-${c.replace('#', '')}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={panel} />
        <stop offset="1" stopColor={c} stopOpacity={0.22} />
      </linearGradient>
    </defs>
    <rect x={3} y={3} width={w - 6} height={h - 6} rx={22} fill={`url(#box-${c.replace('#', '')})`} stroke={line} strokeWidth={3} />
    <rect x={3} y={3} width={w - 6} height={16} rx={8} fill={c} opacity={0.85} />
    {/* device silhouette */}
    <g transform={`translate(${w / 2}, ${h * 0.8})`} opacity={0.5}>
      <rect x={-w * 0.24} y={-h * 0.09} width={w * 0.48} height={h * 0.18} rx={14} fill="none" stroke={c} strokeWidth={4} />
      <line x1={-w * 0.14} x2={w * 0.14} y1={h * 0.03} y2={h * 0.03} stroke={c} strokeWidth={4} strokeLinecap="round" />
      <circle cx={w * 0.15} cy={-h * 0.035} r={6} fill={c} />
    </g>
  </svg>
);

// Hero: products on a store shelf with hanging price tags that flip from the old price to the new one,
// with a delta chip popping above each box. Console / phone / grocery price hikes, "same product, new price".
export const ShelfPrices: React.FC<Props> = ({kicker, title, items, source, note}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const headIn = progress(frame, 0, 14);
  const n = items.length;
  const gap = 34;
  const inner = 1080 - SAFE.side * 2;
  const bw = Math.min(300, (inner - gap * (n - 1)) / n);
  const bh = Math.round(bw * 1.32);
  const total = bw * n + gap * (n - 1);
  const x0 = (1080 - total) / 2;
  const SHELF = 1060;
  const tagTop = SHELF + 46;
  const tagH = Math.min(170, CAPTION_TOP - tagTop - 30);

  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: SAFE.top + 40, left: SAFE.side, right: SAFE.side, ...fadeUp(headIn)}}>
        {kicker && <div style={kickerStyle(t)}>{kicker}</div>}
        {title && <div style={{...headingStyle(t, 72), lineHeight: 1.05, marginTop: 14}}>{title}</div>}
        {source && <div style={{fontFamily: t.body, fontSize: 26, fontWeight: 600, color: t.muted, marginTop: 16}}>{source}</div>}
      </div>

      {/* shelf plank */}
      <div style={{position: 'absolute', left: SAFE.side - 30, right: SAFE.side - 30, top: SHELF, height: 26, borderRadius: 8, opacity: headIn,
        background: t.panel2, borderTop: `3px solid ${t.line}`, boxShadow: t.hard ? `0 6px 0 ${t.text}` : '0 24px 40px rgba(0,0,0,0.35)'}} />

      {items.map((it, i) => {
        const c = tone(t, it.tone ?? 'bad');
        const inP = progress(frame, it.at, 16);
        const flipP = it.flipAt != null && it.to ? progress(frame, it.flipAt, 12) : 0;
        const chipP = it.flipAt != null && it.delta ? progress(frame, it.flipAt + 6, 10) : 0;
        const chipPop = interpolate(chipP, [0, 0.7, 1], [0.3, 1.15, 1]);
        const left = x0 + i * (bw + gap);
        const flipped = flipP >= 0.5;
        // Tag flips around its top edge (scaleY through 0 at the midpoint).
        const sy = Math.abs(Math.cos(flipP * Math.PI));
        const swing = Math.sin(Math.max(0, frame - (it.flipAt ?? 0)) / 4) * 6 * Math.exp(-Math.max(0, frame - (it.flipAt ?? 0)) / 18) * (flipP > 0 ? 1 : 0);
        const tagC = flipped ? c : t.text;
        return (
          <React.Fragment key={i}>
            {/* box */}
            <div style={{position: 'absolute', left, top: SHELF - bh, width: bw, height: bh, opacity: inP,
              transform: `translateY(${(1 - inP) * -60}px)`, filter: t.glow && flipped ? `drop-shadow(0 0 22px ${c}55)` : undefined}}>
              <DeviceBox w={bw} h={bh} c={c} panel={t.panel} line={t.line} />
              <div style={{position: 'absolute', top: 42, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
                {it.logo && <Logo name={it.logo} height={54} maxWidth={bw - 60} />}
                <div style={{fontFamily: t.display, fontWeight: 800, fontSize: Math.min(52, bw / 5.2), color: t.text, letterSpacing: -0.5, textAlign: 'center', lineHeight: 1}}>{it.name}</div>
                {it.sub && <div style={{fontFamily: t.body, fontSize: 26, fontWeight: 600, color: t.muted}}>{it.sub}</div>}
              </div>
            </div>

            {/* delta chip */}
            {it.delta && (
              <div style={{position: 'absolute', left: left + bw / 2, top: SHELF - bh - 40, opacity: chipP,
                transform: `translate(-50%, -100%) scale(${chipPop}) rotate(-4deg)`, padding: '12px 22px', borderRadius: 999, background: c,
                color: t.dark ? '#fff' : t.onAccent, fontFamily: t.display, fontWeight: 900, fontSize: 44, whiteSpace: 'nowrap',
                boxShadow: t.glow ? `0 0 34px ${c}` : t.hard ? `5px 5px 0 ${t.text}` : '0 14px 30px rgba(0,0,0,0.25)', border: t.hard ? `3px solid ${t.text}` : undefined}}>
                {it.delta}
              </div>
            )}

            {/* string + tag */}
            <div style={{position: 'absolute', left: left + bw / 2 - 2, top: SHELF + 22, width: 4, height: 26, background: t.muted, opacity: inP}} />
            <div style={{position: 'absolute', left: left + bw / 2, top: tagTop, opacity: inP, transformOrigin: 'top center',
              transform: `translateX(-50%) rotate(${swing}deg) scaleY(${Math.max(0.02, sy)})`}}>
              <div style={{minWidth: Math.min(bw - 20, 240), height: tagH, padding: '0 18px', borderRadius: 18, display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center', background: flipped ? c : t.panel, border: `3px solid ${tagC}`,
                boxShadow: t.hard ? `6px 6px 0 ${t.text}` : t.glow && flipped ? `0 0 30px ${c}88` : '0 14px 30px rgba(0,0,0,0.25)'}}>
                <div style={{width: 16, height: 16, borderRadius: 8, border: `3px solid ${flipped ? (t.dark ? '#fff' : t.onAccent) : t.muted}`, marginBottom: 8}} />
                {flipped && (
                  <div style={{fontFamily: t.body, fontSize: 28, fontWeight: 700, textDecoration: 'line-through', color: t.dark ? 'rgba(255,255,255,0.75)' : t.onAccent, opacity: 0.85}}>{it.from}</div>
                )}
                <div style={{fontFamily: t.display, fontWeight: 900, fontSize: flipped ? 60 : 54, letterSpacing: -1, lineHeight: 1,
                  color: flipped ? (t.dark ? '#fff' : t.onAccent) : t.text}}>{flipped ? it.to : it.from}</div>
              </div>
            </div>
          </React.Fragment>
        );
      })}

      {note && (
        <div style={{position: 'absolute', left: 0, right: 0, top: tagTop + tagH + 8, textAlign: 'center', fontFamily: t.body, fontSize: 26, fontWeight: 600, color: t.muted, opacity: headIn}}>{note}</div>
      )}
    </AbsoluteFill>
  );
};
