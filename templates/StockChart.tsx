import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress, useEnter} from './anim';
import {autoDecimals, compact, num} from './format';
import {Logo} from './Logo';
import {SAFE, kickerStyle, tone, useTheme, type Tone} from './theme';

export type StockPoint = {x: string; y: number};
export type StockEvent = {index: number; label: string; color?: Tone | string};

type Props = {
  company: string;
  // Logo-library name if different from `company`.
  logo?: string;
  exchange?: string; // "NSE" / "BSE" / "NASDAQ"
  ticker: string; // "RELIANCE"
  points: StockPoint[];
  currency?: string; // "₹"
  // Window shown in the change chip ("1Y", "since IPO", "6 months").
  period?: string;
  // Required: share prices change. "18 Nov 2026, close".
  asOf: string;
  source?: string; // "NSE", "BSE"
  // Markers on the line: results day, regulator order, IPO, block deal.
  events?: StockEvent[];
  // Force the line colour; default: green if up over the window, red if down.
  color?: Tone | string;
  // Optional dashed level: IPO price, 52-week high.
  reference?: {value: number; label: string};
  disclaimer?: string | false;
  decimals?: number;
  delay?: number;
  drawFrames?: number;
  labelEvery?: number;
};

const W = 1080 - SAFE.side * 2;
// Chart area inside the card padding.
const CW = W - 80;
const CH = 560;
const PAD = {l: 104, r: 30, t: 96, b: 60};

// Share-price card for business stories: ticker header, price that counts along as the line draws,
// change chip for the window, event flags that pop as the line passes them, "as of" stamp, source and
// a "not investment advice" line. Use for what the market did, never to suggest buying or selling.
export const StockChart: React.FC<Props> = ({
  company, logo, exchange = 'NSE', ticker, points, currency = '₹', period, asOf, source, events = [], color, reference,
  disclaimer = 'Not investment advice', decimals, delay = 6, drawFrames = 75, labelEvery,
}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const card = useEnter(delay - 4);
  const first = points[0]?.y ?? 0;
  const last = points[points.length - 1]?.y ?? 0;
  const up = last >= first;
  const c = tone(t, color ?? (up ? 'good' : 'bad'));
  const pct = first ? ((last - first) / first) * 100 : 0;
  const dec = (v: number) => decimals ?? autoDecimals(v);
  const money = (v: number) => `${currency}${num(v, dec(v))}`;

  const values = points.map((p) => p.y).concat(reference ? [reference.value] : []);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const padY = (max - min || max || 1) * 0.12;
  // Round tick step (1 / 2 / 2.5 / 5 x 10^n) so axis labels read ₹1,200 · ₹1,400, not ₹1,463.
  const rough = (max - min + 2 * padY) / 3 || 1;
  const mag = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((v) => v >= rough) ?? 10 * mag;
  const lo = Math.max(0, Math.floor((min - padY) / step) * step);
  const hi = Math.ceil((max + padY) / step) * step;
  const iw = CW - PAD.l - PAD.r;
  const ih = CH - PAD.t - PAD.b;
  const n = points.length;
  const X = (i: number) => PAD.l + (n === 1 ? iw / 2 : (i / (n - 1)) * iw);
  const Y = (v: number) => PAD.t + ih - ((v - lo) / (hi - lo || 1)) * ih;
  const every = labelEvery ?? Math.max(1, Math.ceil(n / 6));

  const draw = interpolate(frame, [delay + 8, delay + 8 + drawFrames], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const head = draw * (n - 1);
  const i0 = Math.min(n - 1, Math.floor(head));
  const i1 = Math.min(n - 1, i0 + 1);
  const f = head - i0;
  const tipV = points[i0].y + (points[i1].y - points[i0].y) * f;
  const tipX = X(i0) + (X(i1) - X(i0)) * f;
  const shown = draw >= 1 ? last : tipV;
  const chip = useEnter(delay + 8 + drawFrames, 12);

  const ticks = Array.from({length: Math.round((hi - lo) / step) + 1}, (_, k) => lo + step * k);
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(p.y)}`).join(' ');
  const area = `${d} L${X(n - 1)} ${PAD.t + ih} L${X(0)} ${PAD.t + ih} Z`;

  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: SAFE.top + 10}}>
      <div style={{width: W, padding: '40px 40px 30px', boxSizing: 'border-box', borderRadius: t.radius, ...t.card, opacity: card, transform: `translateY(${(1 - card) * 80}px)`}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 20, minWidth: 0}}>
            <Logo name={logo ?? company} height={56} maxWidth={260} />
          </div>
          <div style={{padding: '8px 18px', borderRadius: t.hard ? 4 : 999, border: `2px solid ${t.hard ? t.text : t.line}`, fontFamily: t.mono, fontSize: 26, fontWeight: 800, color: t.text, letterSpacing: 1, whiteSpace: 'nowrap'}}>
            {exchange}: {ticker}
          </div>
        </div>

        <div style={{display: 'flex', alignItems: 'flex-end', gap: 22, marginTop: 26, flexWrap: 'wrap'}}>
          <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 108, lineHeight: 1, letterSpacing: -3, color: t.text, fontVariantNumeric: 'tabular-nums'}}>{money(shown)}</div>
          <div
            style={{
              marginBottom: 10, padding: '8px 18px', borderRadius: t.hard ? 4 : 999, background: c, color: t.onAccent, fontFamily: t.mono, fontSize: 32, fontWeight: 800,
              whiteSpace: 'nowrap', opacity: chip, transform: `scale(${0.6 + 0.4 * chip})`, transformOrigin: 'left center',
              border: t.hard ? `3px solid ${t.text}` : undefined, boxShadow: t.glow ? `0 0 30px ${c}88` : undefined,
            }}
          >
            {up ? '▲' : '▼'} {Math.abs(pct).toFixed(Math.abs(pct) >= 10 ? 0 : 1)}%{period ? ` · ${period}` : ''}
          </div>
        </div>

        <div style={{position: 'relative', width: CW, height: CH, marginTop: 10}}>
          <svg width={CW} height={CH} viewBox={`0 0 ${CW} ${CH}`} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
            <defs>
              <linearGradient id="sc-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={c} stopOpacity={0.3} />
                <stop offset="100%" stopColor={c} stopOpacity={0} />
              </linearGradient>
              <clipPath id="sc-draw">
                <rect x={0} y={-40} width={tipX + 2} height={CH + 80} />
              </clipPath>
            </defs>
            {ticks.map((v, k) => (
              <g key={k}>
                <line x1={PAD.l} x2={CW - PAD.r} y1={Y(v)} y2={Y(v)} stroke={t.grid} strokeWidth={1.5} strokeDasharray={k === 0 ? undefined : '6 10'} />
                <text x={PAD.l - 16} y={Y(v) + 9} textAnchor="end" fill={t.muted} fontFamily={t.mono} fontSize={24} fontWeight={600}>
                  {currency}{v >= 100000 ? compact(v, 'indian') : num(v, v >= 100 ? 0 : autoDecimals(v))}
                </text>
              </g>
            ))}
            {points.map((p, i) =>
              i % every === 0 || i === n - 1 ? (
                <text key={i} x={X(i)} y={CH - 16} textAnchor="middle" fill={i <= head + 0.01 ? t.text : t.muted} fontFamily={t.mono} fontSize={23} fontWeight={700}>
                  {p.x}
                </text>
              ) : null,
            )}
            {reference && (
              <g opacity={progress(frame, delay + 14, 14)}>
                <line x1={PAD.l} x2={CW - PAD.r} y1={Y(reference.value)} y2={Y(reference.value)} stroke={t.muted} strokeWidth={3} strokeDasharray="14 10" />
                <text x={CW - PAD.r} y={Y(reference.value) - 12} textAnchor="end" fill={t.muted} fontFamily={t.body} fontSize={25} fontWeight={700}>
                  {reference.label} · {money(reference.value)}
                </text>
              </g>
            )}
            <g clipPath="url(#sc-draw)">
              <path d={area} fill="url(#sc-fill)" />
              {t.hard && <path d={d} fill="none" stroke={t.text} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" transform="translate(4 4)" />}
              <path d={d} fill="none" stroke={c} strokeWidth={t.hard ? 8 : 7} strokeLinejoin="round" strokeLinecap="round" style={{filter: t.glow ? `drop-shadow(0 0 12px ${c})` : undefined}} />
            </g>
            {events.map((e, k) => {
              const pt = points[e.index];
              if (!pt) return null;
              const p = progress(frame, delay + 8 + (e.index / Math.max(1, n - 1)) * drawFrames, 12);
              const ec = tone(t, e.color ?? 'accent');
              const row = k % 2;
              const flagY = 18 + row * 46;
              return (
                <g key={k} opacity={p}>
                  <line x1={X(e.index)} x2={X(e.index)} y1={flagY + 30} y2={Y(pt.y)} stroke={ec} strokeWidth={3} strokeDasharray="5 6" />
                  <circle cx={X(e.index)} cy={Y(pt.y)} r={11 * (0.6 + 0.4 * p)} fill={ec} stroke={t.hard ? t.text : t.panel} strokeWidth={4} />
                </g>
              );
            })}
            {draw > 0 && draw < 1 && <circle cx={tipX} cy={Y(tipV)} r={11} fill={c} stroke={t.hard ? t.text : t.panel} strokeWidth={4} />}
          </svg>
          {events.map((e, k) => {
            if (!points[e.index]) return null;
            const p = progress(frame, delay + 8 + (e.index / Math.max(1, n - 1)) * drawFrames, 12);
            const ec = tone(t, e.color ?? 'accent');
            const x = X(e.index);
            const row = k % 2;
            return (
              <div
                key={k}
                style={{
                  position: 'absolute', top: 18 + row * 46 - 6, left: Math.min(CW - 300, Math.max(0, x - 150)), width: 300, display: 'flex',
                  justifyContent: x - 150 < 0 ? 'flex-start' : x + 150 > CW ? 'flex-end' : 'center', opacity: p, transform: `translateY(${(1 - p) * -12}px)`,
                }}
              >
                <span
                  style={{
                    padding: '5px 14px', borderRadius: t.hard ? 4 : 999, background: t.panel, border: `2px solid ${ec}`, fontFamily: t.body, fontSize: 26, fontWeight: 800,
                    color: t.text, whiteSpace: 'nowrap', boxShadow: t.hard ? `3px 3px 0 ${t.text}` : undefined,
                  }}
                >
                  {e.label}
                </span>
              </div>
            );
          })}
        </div>

        <div style={{...fadeUp(progress(frame, delay + 20, 12), 12), display: 'flex', justifyContent: 'space-between', gap: 16, marginTop: 6, fontFamily: t.mono, fontSize: 26, fontWeight: 700, color: t.muted, letterSpacing: 0.5}}>
          <span>As of {asOf}{source ? ` · ${source}` : ''}</span>
          {disclaimer && <span style={{whiteSpace: 'nowrap'}}>{disclaimer}</span>}
        </div>
      </div>
      <div style={{...kickerStyle(t), fontSize: 26, marginTop: 18, opacity: progress(frame, delay + 4, 12)}}>{company}</div>
    </AbsoluteFill>
  );
};
