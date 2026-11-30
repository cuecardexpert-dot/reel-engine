import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {SAFE, headingStyle, kickerStyle, tone, useTheme, type Tone} from './theme';

// One value per hour, 0..24 (25 points). Any units; both curves share one scale.
type Curve = number[];
type Zone = {
  from: number; // hour
  to: number; // hour
  text: string;
  sub?: string;
  at: number;
  tone?: Tone | string;
  // 'surplus' = hatched part of the solar curve above demand-room (power that can't be used),
  // 'gap' = hatched band where demand sits above what's available.
  kind?: 'surplus' | 'gap';
};

type Props = {
  kicker?: string;
  title: string;
  demand: Curve;
  solar: Curve;
  // Frame the curves start drawing (left → right). Negative = already drawn (continue across scenes).
  at?: number;
  drawFrames?: number;
  // Sun position: moves from hour `from` to `to` between frames `at` and `at + len`. Sets (turns to a moon) after ~19h.
  sun?: {from: number; to: number; at: number; len?: number};
  zones?: Zone[];
  demandLabel?: string;
  solarLabel?: string;
  // Corner chip / stamp ("ON COMMAND?").
  stamp?: {text: string; at: number; tone?: Tone | string};
  note?: string;
};

const L = 120, R = 960, TOP = 720, BOT = 1180;

// Hero: a 24-hour day. Demand line vs a solar hump; zones mark midday surplus (curtailed) and the evening gap.
// "Right power, wrong hour" stories: curtailment, peak shortages, battery storage, time-of-day tariffs, EV charging.
export const DayCurve: React.FC<Props> = ({
  kicker, title, demand, solar, at = 8, drawFrames = 40, sun, zones = [], demandLabel = 'Demand', solarLabel = 'Solar', stamp, note,
}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const headIn = progress(frame, 0, 14);
  const accent = tone(t, 'accent');
  const solarC = tone(t, '#F5B301');
  const max = Math.max(...demand, ...solar) * 1.12;
  const X = (h: number) => L + ((R - L) * h) / 24;
  const Y = (v: number) => BOT - (v / max) * (BOT - TOP);
  const val = (c: Curve, h: number) => {
    const i = Math.max(0, Math.min(23, Math.floor(h)));
    return c[i] + (c[i + 1] - c[i]) * (h - i);
  };
  const path = (c: Curve, upto = 24) => {
    const pts: string[] = [];
    for (let h = 0; h <= upto + 1e-6; h += 0.25) pts.push(`${X(h).toFixed(1)},${Y(val(c, Math.min(h, 24))).toFixed(1)}`);
    return 'M' + pts.join(' L');
  };
  const drawP = progress(frame, at, drawFrames);
  const upto = 24 * drawP;
  const solarArea = `${path(solar, upto)} L${X(upto)},${BOT} L${X(0)},${BOT} Z`;

  // Sun / moon along the top
  let sunHour = -1;
  if (sun) sunHour = interpolate(frame, [sun.at, sun.at + (sun.len ?? 40)], [sun.from, sun.to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const isNight = sunHour >= 19 || (sunHour >= 0 && sunHour < 6);
  const arcY = (h: number) => TOP - 40 - Math.sin((Math.max(6, Math.min(18.5, h)) - 6) / 12.5 * Math.PI) * 120;

  const clipFor = (z: Zone, i: number) => `daycurve-zone-${i}`;
  const ticks = [0, 6, 12, 18, 24];
  const tickLabel = (h: number) => (h === 0 || h === 24 ? '12 AM' : h === 12 ? 'NOON' : h < 12 ? `${h} AM` : `${h - 12} PM`);

  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: SAFE.top + 20, left: SAFE.side, right: SAFE.side, ...fadeUp(headIn)}}>
        {kicker && <div style={kickerStyle(t)}>{kicker}</div>}
        <div style={{...headingStyle(t, 68), lineHeight: 1.05, marginTop: 10}}>{title}</div>
        <div style={{display: 'flex', gap: 34, marginTop: 22, fontFamily: t.body, fontSize: 28, fontWeight: 700, color: t.text}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
            <div style={{width: 36, height: 6, background: t.text, borderRadius: 3}} />{demandLabel}
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
            <div style={{width: 30, height: 30, background: `${solarC}88`, border: `4px solid ${solarC}`, borderRadius: t.hard ? 0 : 6}} />{solarLabel}
          </div>
        </div>
      </div>

      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs>
          {zones.map((z, i) => (
            <pattern key={i} id={`daycurve-hatch-${i}`} width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width={16} height={16} fill={`${tone(t, z.tone ?? 'bad')}22`} />
              <line x1={0} y1={0} x2={0} y2={16} stroke={tone(t, z.tone ?? 'bad')} strokeWidth={5} opacity={0.55} />
            </pattern>
          ))}
          {zones.map((z, i) => (
            <clipPath key={i} id={clipFor(z, i)}>
              <rect x={X(z.from)} y={TOP - 200} width={(X(z.to) - X(z.from)) * progress(frame, z.at, 14)} height={BOT - TOP + 200} />
            </clipPath>
          ))}
        </defs>
        {/* Grid */}
        {ticks.map((h) => (
          <line key={h} x1={X(h)} x2={X(h)} y1={TOP - 20} y2={BOT} stroke={t.grid} strokeWidth={2} opacity={headIn} strokeDasharray="6 10" />
        ))}
        <line x1={L} x2={R} y1={BOT} y2={BOT} stroke={t.line} strokeWidth={4} opacity={headIn} />

        {/* Solar hump */}
        <path d={solarArea} fill={`${solarC}55`} stroke="none" />
        <path d={path(solar, upto)} fill="none" stroke={solarC} strokeWidth={6} strokeLinejoin="round"
          style={{filter: t.glow ? `drop-shadow(0 0 10px ${solarC})` : undefined}} />

        {/* Zones */}
        {zones.map((z, i) => {
          const zp = progress(frame, z.at, 14);
          if (zp <= 0) return null;
          const kind = z.kind ?? 'gap';
          let d = '';
          const steps: number[] = [];
          for (let h = z.from; h <= z.to + 1e-6; h += 0.25) steps.push(h);
          if (kind === 'surplus') {
            // Part of the solar hump above a "room" line at 70% of its own height in the zone: what the grid can't take.
            const cap = (h: number) => Math.min(val(solar, h), val(solar, z.from) + (val(solar, z.to) - val(solar, z.from)) * ((h - z.from) / (z.to - z.from || 1)));
            d = 'M' + steps.map((h) => `${X(h)},${Y(val(solar, h))}`).join(' L') + ' L' + [...steps].reverse().map((h) => `${X(h)},${Y(cap(h))}`).join(' L') + ' Z';
          } else {
            // A sliver just under the demand line: the part of demand that isn't met.
            d = 'M' + steps.map((h) => `${X(h)},${Y(val(demand, h))}`).join(' L') + ' L' + [...steps].reverse().map((h) => `${X(h)},${Y(val(demand, h) * 0.9)}`).join(' L') + ' Z';
          }
          return <path key={i} d={d} fill={`url(#daycurve-hatch-${i})`} stroke={tone(t, z.tone ?? 'bad')} strokeWidth={4} clipPath={`url(#${clipFor(z, i)})`} />;
        })}

        {/* Demand line on top */}
        <path d={path(demand, upto)} fill="none" stroke={t.text} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />

        {/* Sun / moon */}
        {sun && sunHour >= 0 && (() => {
          const x = X(sunHour);
          const y = isNight ? TOP - 60 : arcY(sunHour);
          const night = interpolate(sunHour, [18.3, 19.2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return (
            <g transform={`translate(${x},${y})`}>
              <line x1={0} x2={0} y1={30} y2={BOT - y} stroke={night > 0.5 ? t.muted : solarC} strokeWidth={3} strokeDasharray="4 8" opacity={0.7} />
              <g opacity={1 - night}>
                {Array.from({length: 8}, (_, k) => {
                  const a = (k / 8) * Math.PI * 2 + frame / 40;
                  return <line key={k} x1={Math.cos(a) * 40} y1={Math.sin(a) * 40} x2={Math.cos(a) * 54} y2={Math.sin(a) * 54} stroke={solarC} strokeWidth={6} strokeLinecap="round" />;
                })}
                <circle r={30} fill={solarC} />
              </g>
              <g opacity={night}>
                <path d="M8,-30 A30,30 0 1,0 30,8 A24,24 0 1,1 8,-30 Z" fill={t.text} opacity={0.75} />
              </g>
            </g>
          );
        })()}
      </svg>

      {/* Hour labels */}
      {ticks.map((h) => (
        <div key={h} style={{position: 'absolute', left: X(h), top: BOT + 18, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontFamily: t.body, fontSize: 26, fontWeight: 700, color: t.muted, opacity: headIn}}>{tickLabel(h)}</div>
      ))}

      {/* Zone chips */}
      {zones.map((z, i) => {
        const zp = progress(frame, z.at + 6, 12);
        if (zp <= 0) return null;
        const mid = (z.from + z.to) / 2;
        // Chips sit just under their hatch: inside the solar hump (surplus) or under the demand line (gap), clear of the sun/moon.
        const top = (z.kind ?? 'gap') === 'surplus'
          ? Y((val(solar, z.from) + val(solar, z.to)) / 2) + 18
          : Y(Math.min(...[z.from, mid, z.to].map((h) => val(demand, h))) * 0.9) + 20;
        const left = Math.max(SAFE.side, Math.min(1080 - SAFE.side - 380, X(mid) - 190));
        const c = tone(t, z.tone ?? 'bad');
        return (
          <div key={i} style={{position: 'absolute', left, width: 380, top, transform: `scale(${interpolate(zp, [0, 0.7, 1], [0.6, 1.08, 1])})`, opacity: zp, textAlign: 'center'}}>
            <div style={{display: 'inline-block', whiteSpace: 'nowrap', padding: '10px 20px', borderRadius: t.hard ? 4 : 14, background: c, color: '#fff', fontFamily: t.display, fontWeight: 900, fontSize: 36,
              border: t.hard ? `3px solid ${t.text}` : undefined, boxShadow: t.hard ? `5px 5px 0 ${t.text}` : '0 12px 26px rgba(0,0,0,0.22)'}}>{z.text}</div>
            {z.sub && <div style={{marginTop: 8, fontFamily: t.body, fontSize: 26, fontWeight: 700, color: t.text}}>{z.sub}</div>}
          </div>
        );
      })}

      {stamp && (() => {
        const sp = progress(frame, stamp.at, 10);
        return (
          <div style={{position: 'absolute', right: SAFE.side + 10, top: TOP - 120, opacity: sp, transform: `scale(${interpolate(sp, [0, 0.7, 1], [1.6, 0.94, 1])}) rotate(-6deg)`,
            padding: '12px 24px', border: `6px solid ${tone(t, stamp.tone ?? accent)}`, color: tone(t, stamp.tone ?? accent), borderRadius: t.hard ? 4 : 12,
            fontFamily: t.display, fontWeight: 900, fontSize: 44, background: t.panel}}>{stamp.text}</div>
        );
      })()}

      {note && (
        <div style={{position: 'absolute', left: SAFE.side, right: SAFE.side, top: BOT + 66, textAlign: 'center', fontFamily: t.body, fontSize: 26, fontWeight: 600, color: t.muted, opacity: headIn}}>{note}</div>
      )}
    </AbsoluteFill>
  );
};
