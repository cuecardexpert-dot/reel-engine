import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {autoDecimals, compact, num} from './format';
import {SAFE, headingStyle, kickerStyle, tone, useTheme, type Tone} from './theme';

export type LinePoint = {x: string; y: number};
export type LineSeries = {name?: string; points: LinePoint[]; color?: Tone | string};

type Props = {
  title?: string;
  // Big headline over the chart ("Sensex: 5x in 10 years").
  headline?: string;
  // One series (`points`) or several (`series`, same x labels).
  points?: LinePoint[];
  series?: LineSeries[];
  color?: Tone | string;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  // Axis tick style: 'indian' → L / Cr, 'short' → K / M / B, 'plain' → full number with Indian grouping (values already in crore).
  ticks?: 'indian' | 'short' | 'plain';
  yMin?: number;
  yMax?: number;
  // Callout on one point of the first series (index into points).
  callout?: {index: number; label: string; color?: Tone | string};
  // Horizontal reference line (target, average, pre-covid level).
  reference?: {value: number; label: string};
  delay?: number;
  drawFrames?: number;
  // Show every nth x label (long series).
  labelEvery?: number;
};

const W = 1080 - SAFE.side * 2;
const H = 760;
const PAD = {l: 110, r: 40, t: 60, b: 70};

// Line chart that draws itself left → right with a live value tag riding the tip,
// soft area fill, optional reference line and a callout that lands when the line reaches it.
export const LineChart: React.FC<Props> = ({
  title, headline, points, series, color = 'accent', prefix = '', suffix = '', decimals, ticks = 'short',
  yMin, yMax, callout, reference, delay = 6, drawFrames = 70, labelEvery = 1,
}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const all: LineSeries[] = series ?? [{points: points ?? [], color}];
  const xs = all[0].points.map((p) => p.x);
  const values = all.flatMap((s) => s.points.map((p) => p.y)).concat(reference ? [reference.value] : []);
  const loRaw = yMin ?? Math.min(0, ...values);
  const hiRaw = yMax ?? Math.max(...values) * 1.08;
  const rough = (hiRaw - loRaw) / 4 || 1;
  const mag = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((v) => v >= rough) ?? 10 * mag;
  const lo = yMin ?? Math.floor(loRaw / step) * step;
  const hi = yMax ?? Math.ceil(hiRaw / step) * step;
  const iw = W - PAD.l - PAD.r;
  const ih = H - PAD.t - PAD.b;
  const X = (i: number) => PAD.l + (xs.length === 1 ? iw / 2 : (i / (xs.length - 1)) * iw);
  const Y = (v: number) => PAD.t + ih - ((v - lo) / (hi - lo || 1)) * ih;
  const draw = interpolate(frame, [delay, delay + drawFrames], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const head = draw * (xs.length - 1); // fractional index of the drawing tip
  const appear = progress(frame, 0, 14);
  const dec = (v: number) => decimals ?? autoDecimals(v);
  const fmt = (v: number) => `${prefix}${num(v, dec(v))}${suffix}`;

  // Y ticks: 4 even steps.
  const tickVals = Array.from({length: Math.round((hi - lo) / step) + 1}, (_, i) => lo + step * i);

  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: SAFE.top + 10}}>
      {title && <div style={{...fadeUp(appear), ...kickerStyle(t), textAlign: 'center'}}>{title}</div>}
      {headline && <div style={{...fadeUp(progress(frame, 4, 14)), ...headingStyle(t, 64), textAlign: 'center', maxWidth: W, marginTop: 14}}>{headline}</div>}
      <div style={{position: 'relative', width: W, height: H, marginTop: 30, opacity: appear}}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <defs>
            {all.map((s, si) => (
              <linearGradient key={si} id={`lc-fill-${si}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={tone(t, s.color ?? color)} stopOpacity={t.hard ? 0.28 : 0.32} />
                <stop offset="100%" stopColor={tone(t, s.color ?? color)} stopOpacity={0} />
              </linearGradient>
            ))}
            <clipPath id="lc-draw">
              <rect x={0} y={-40} width={PAD.l + head / Math.max(1, xs.length - 1) * iw + 2} height={H + 80} />
            </clipPath>
          </defs>
          {tickVals.map((v, i) => (
            <g key={i}>
              <line x1={PAD.l} x2={W - PAD.r} y1={Y(v)} y2={Y(v)} stroke={t.grid} strokeWidth={t.hard ? 2 : 1.5} strokeDasharray={i === 0 ? undefined : '6 10'} />
              <text x={PAD.l - 18} y={Y(v) + 9} textAnchor="end" fill={t.muted} fontFamily={t.mono} fontSize={24} fontWeight={600}>
                {prefix}{ticks === 'plain' ? num(v, 0) : compact(v, ticks)}{suffix.trim().length <= 1 ? suffix : ''}
              </text>
            </g>
          ))}
          <line x1={PAD.l} x2={W - PAD.r} y1={PAD.t + ih} y2={PAD.t + ih} stroke={t.hard ? t.text : t.line} strokeWidth={t.hard ? 4 : 2} />
          {xs.map((x, i) =>
            i % labelEvery === 0 || i === xs.length - 1 ? (
              <text key={x} x={X(i)} y={H - 22} textAnchor="middle" fill={i <= head + 0.01 ? t.text : t.muted} fontFamily={t.mono} fontSize={24} fontWeight={700}>
                {x}
              </text>
            ) : null,
          )}
          {reference && (
            <g opacity={progress(frame, delay + 10, 14)}>
              <line x1={PAD.l} x2={W - PAD.r} y1={Y(reference.value)} y2={Y(reference.value)} stroke={t.muted} strokeWidth={3} strokeDasharray="14 10" />
              <text x={W - PAD.r} y={Y(reference.value) - 14} textAnchor="end" fill={t.muted} fontFamily={t.body} fontSize={26} fontWeight={700}>
                {reference.label}
              </text>
            </g>
          )}
          <g clipPath="url(#lc-draw)">
            {all.map((s, si) => {
              const c = tone(t, s.color ?? color);
              const d = s.points.map((p, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(p.y)}`).join(' ');
              const area = `${d} L${X(s.points.length - 1)} ${PAD.t + ih} L${X(0)} ${PAD.t + ih} Z`;
              return (
                <g key={si}>
                  <path d={area} fill={`url(#lc-fill-${si})`} />
                  {t.hard && <path d={d} fill="none" stroke={t.text} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" transform="translate(5 5)" />}
                  <path d={d} fill="none" stroke={c} strokeWidth={t.hard ? 10 : 8} strokeLinejoin="round" strokeLinecap="round" style={{filter: t.glow ? `drop-shadow(0 0 14px ${c})` : undefined}} />
                </g>
              );
            })}
          </g>
          {all.map((s, si) => {
            // Tip position: interpolate between the two points around the head.
            const i0 = Math.min(s.points.length - 1, Math.floor(head));
            const i1 = Math.min(s.points.length - 1, i0 + 1);
            const f = head - i0;
            const v = s.points[i0].y + (s.points[i1].y - s.points[i0].y) * f;
            const x = X(i0) + (X(i1) - X(i0)) * f;
            const c = tone(t, s.color ?? color);
            return draw > 0 ? (
              <g key={`tip${si}`}>
                <circle cx={x} cy={Y(v)} r={22} fill={c} opacity={0.25} />
                <circle cx={x} cy={Y(v)} r={12} fill={c} stroke={t.hard ? t.text : t.bg} strokeWidth={5} />
              </g>
            ) : null;
          })}
        </svg>

        {/* Live value tag on the first series' tip. */}
        {draw > 0 &&
          (() => {
            const s = all[0];
            const i0 = Math.min(s.points.length - 1, Math.floor(head));
            const i1 = Math.min(s.points.length - 1, i0 + 1);
            const f = head - i0;
            const v = s.points[i0].y + (s.points[i1].y - s.points[i0].y) * f;
            const x = X(i0) + (X(i1) - X(i0)) * f;
            const c = tone(t, s.color ?? color);
            const last = s.points[s.points.length - 1].y;
            return (
              <div
                style={{
                  position: 'absolute', left: Math.min(W - 120, Math.max(120, x)), top: Y(v) - 96, transform: 'translateX(-50%)',
                  padding: '8px 20px', borderRadius: t.hard ? 4 : 999, background: c, color: t.onAccent,
                  fontFamily: t.display, fontWeight: 900, fontSize: 40, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums',
                  border: t.hard ? `3px solid ${t.text}` : undefined, boxShadow: t.hard ? `4px 4px 0 ${t.text}` : '0 10px 30px rgba(0,0,0,0.25)',
                }}
              >
                {fmt(draw >= 1 ? last : v)}
              </div>
            );
          })()}

        {callout &&
          (() => {
            const pts = all[0].points;
            const pt = pts[callout.index];
            if (!pt) return null;
            const p = progress(frame, delay + (callout.index / Math.max(1, xs.length - 1)) * drawFrames, 14);
            const c = tone(t, callout.color ?? 'bad');
            const CW = 400;
            const CH = 120;
            const px = X(callout.index);
            const py = Y(pt.y);
            const left = Math.min(W - PAD.r - CW, Math.max(PAD.l, px - CW / 2));
            // Highest point of the line under the card's span.
            const span = pts.map((q, i) => ({x: X(i), y: Y(q.y)})).filter((q) => q.x >= left - 40 && q.x <= left + CW + 40);
            const topOfLine = Math.min(py, ...span.map((q) => q.y));
            const above = topOfLine - CH - 70 > 0;
            const top = above ? topOfLine - CH - 70 : Math.max(...span.map((q) => q.y), py) + 60;
            return (
              <>
                <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: p}}>
                  <line x1={px} y1={py} x2={px} y2={above ? top + CH : top} stroke={c} strokeWidth={4} strokeDasharray="6 6" />
                  <circle cx={px} cy={py} r={13} fill={c} stroke={t.hard ? t.text : t.bg} strokeWidth={5} />
                </svg>
                <div
                  style={{
                    position: 'absolute', left, top, width: CW, minHeight: CH, padding: '14px 22px', boxSizing: 'border-box',
                    borderRadius: Math.min(18, t.radius), background: t.panel, border: `3px solid ${c}`,
                    fontFamily: t.body, fontSize: 30, fontWeight: 700, color: t.text, lineHeight: 1.25, opacity: p,
                    boxShadow: t.hard ? `6px 6px 0 ${t.text}` : '0 16px 40px rgba(0,0,0,0.25)', transform: `translateY(${(1 - p) * (above ? 20 : -20)}px)`,
                  }}
                >
                  <span style={{color: c, fontFamily: t.mono, fontWeight: 800, fontSize: 26}}>{pt.x} · {fmt(pt.y)}</span>
                  <br />
                  {callout.label}
                </div>
              </>
            );
          })()}
      </div>
      {series && series.some((s) => s.name) && (
        <div style={{display: 'flex', gap: 34, marginTop: 10, ...fadeUp(appear)}}>
          {series.map((s) => (
            <div key={s.name} style={{display: 'flex', alignItems: 'center', gap: 12, fontFamily: t.body, fontSize: 30, fontWeight: 700, color: t.text}}>
              <span style={{width: 34, height: 8, borderRadius: 4, background: tone(t, s.color ?? color)}} />
              {s.name}
            </div>
          ))}
        </div>
      )}
    </AbsoluteFill>
  );
};
