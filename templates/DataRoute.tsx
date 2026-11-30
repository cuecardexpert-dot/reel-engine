import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {Logo} from './Logo';
import {SAFE, kickerStyle, tone, useTheme, type Tone} from './theme';

// Hero: one data source, two routes to the same app. Packets (metrics, files, fields) travel each
// lane; on a route with a middle hop (`via`), the `blocked` packets stop there, turn red and drop.
// Each lane ends in a destination card that ticks what arrived and strikes what never did.
// Pass a negative `at` to show a route already complete (continue the hero across scenes).

type Node = {label: string; logo?: string; sub?: string};
export type Route = {
  label: string;
  via?: Node;
  blocked?: string[];
  // Frame the first packet leaves the source.
  at: number;
  verdict?: {text: string; tone?: Tone | string};
};

type Props = {
  title?: string;
  source: Node;
  dest: Node;
  packets: string[];
  routes: [Route, Route];
};

const LANE_X = [290, 790];
const LANE_TOP = 600;
const VIA_Y = 790;
const DEST_TOP = 1010;
const GAP = 11;
const TRAVEL = 34;

const NodeCard: React.FC<{node: Node; width: number; p: number; accent?: string}> = ({node, width, p, accent}) => {
  const t = useTheme();
  return (
    <div
      style={{
        ...t.card, ...fadeUp(p, 30), width, padding: '18px 22px', borderRadius: Math.min(t.radius, 34), textAlign: 'center',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
        borderColor: accent ?? (t.hard ? t.text : t.line), borderWidth: accent ? 3 : undefined, borderStyle: 'solid',
      }}
    >
      {node.logo ? <Logo name={node.logo} height={64} maxWidth={width - 60} /> : (
        <div style={{fontFamily: t.display, fontWeight: t.displayWeight, fontSize: 46, letterSpacing: t.displaySpacing, color: t.text}}>{node.label}</div>
      )}
      {node.logo && <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 26, color: t.text}}>{node.label}</div>}
      {node.sub && <div style={{fontFamily: t.body, fontWeight: 600, fontSize: 26, color: t.muted}}>{node.sub}</div>}
    </div>
  );
};

export const DataRoute: React.FC<Props> = ({title, source, dest, packets, routes}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const good = t.good;
  const bad = t.bad;
  const srcP = progress(frame, -4, 14);

  return (
    <AbsoluteFill>
      {title && (
        <div style={{position: 'absolute', top: SAFE.top + 10, width: '100%', textAlign: 'center', ...fadeUp(progress(frame, 0, 12)), ...kickerStyle(t)}}>{title}</div>
      )}
      {/* Source */}
      <div style={{position: 'absolute', top: SAFE.top + 70, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <NodeCard node={source} width={420} p={srcP} />
      </div>

      {/* Lanes */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {routes.map((r, i) => {
          const on = progress(frame, r.at - 14, 12);
          const x = LANE_X[i];
          const d = `M 540 ${SAFE.top + 200} C 540 ${LANE_TOP - 70}, ${x} ${LANE_TOP - 90}, ${x} ${LANE_TOP} L ${x} ${DEST_TOP}`;
          return (
            <g key={i} opacity={0.25 + 0.75 * on}>
              <path d={d} fill="none" stroke={t.line} strokeWidth={14} strokeLinecap="round" />
              <path d={d} fill="none" stroke={tone(t, 'accent')} strokeWidth={6} strokeLinecap="round" strokeDasharray="4 22"
                strokeDashoffset={-frame * 2.2} opacity={on} />
            </g>
          );
        })}
      </svg>

      {routes.map((r, i) => {
        const x = LANE_X[i];
        const on = progress(frame, r.at - 14, 12);
        const blocked = new Set(r.blocked ?? []);
        const last = r.at + (packets.length - 1) * GAP + TRAVEL;
        const verdictP = progress(frame, last + 10, 10);
        return (
          <React.Fragment key={i}>
            {/* Route label */}
            <div
              style={{
                position: 'absolute', left: x - 200, width: 400, top: LANE_TOP - 34, display: 'flex', justifyContent: 'center', opacity: 0.35 + 0.65 * on,
              }}
            >
              <div style={{padding: '10px 22px', borderRadius: 999, background: t.panel, border: `2px solid ${t.hard ? t.text : t.line}`, fontFamily: t.kicker, fontWeight: 800, fontSize: 26, letterSpacing: 2, textTransform: 'uppercase', color: t.text}}>
                {r.label}
              </div>
            </div>

            {/* Middle hop */}
            {r.via && (
              <div style={{position: 'absolute', left: x - 190, top: VIA_Y - 80, opacity: 0.35 + 0.65 * on}}>
                <NodeCard node={r.via} width={380} p={1} accent={frame > r.at + TRAVEL * 0.5 && blocked.size ? bad : undefined} />
              </div>
            )}

            {/* Packets */}
            {packets.map((name, j) => {
              const start = r.at + j * GAP;
              const isBlocked = blocked.has(name) && !!r.via;
              const end = isBlocked ? VIA_Y - 120 : DEST_TOP - 20;
              const travel = isBlocked ? TRAVEL * 0.5 : TRAVEL;
              const p = progress(frame, start, travel);
              if (frame < start) return null;
              const stopAt = start + travel;
              const hit = isBlocked && frame >= stopAt;
              const drop = isBlocked ? progress(frame, stopAt + 14, 14) : 0;
              const arrived = !isBlocked && p >= 1;
              const shake = hit && frame < stopAt + 10 ? Math.sin(frame * 2.6) * 10 : 0;
              const y = interpolate(p, [0, 1], [LANE_TOP, end]) + drop * 60;
              const c = hit ? bad : tone(t, 'accent');
              return (
                <div
                  key={name}
                  style={{
                    position: 'absolute', left: x - 95 + shake + drop * (i ? 70 : -70), top: y - 30, width: 190, height: 60, borderRadius: 30,
                    background: c, color: t.onAccent, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    fontFamily: t.body, fontWeight: 800, fontSize: 26, opacity: arrived ? 0 : 1 - drop,
                    boxShadow: t.hard ? `4px 4px 0 ${t.text}` : `0 10px 30px ${c}55`, border: t.hard ? `3px solid ${t.text}` : undefined,
                    transform: `rotate(${drop * (i ? 18 : -18)}deg)`,
                  }}
                >
                  {hit && <span style={{color: '#FFFFFF'}}>✕</span>}
                  <span style={{color: hit ? '#FFFFFF' : t.onAccent}}>{name}</span>
                </div>
              );
            })}

            {/* Destination */}
            <div
              style={{
                ...t.card, position: 'absolute', left: x - 215, top: DEST_TOP, width: 430, padding: '20px 26px 26px', borderRadius: Math.min(t.radius, 34),
                opacity: 0.35 + 0.65 * on,
              }}
            >
              <div style={{display: 'flex', justifyContent: 'center', marginBottom: 14}}>
                {dest.logo ? <Logo name={dest.logo} height={40} /> : (
                  <div style={{fontFamily: t.display, fontWeight: t.displayWeight, fontSize: 38, letterSpacing: t.displaySpacing, color: t.text}}>{dest.label}</div>
                )}
              </div>
              {packets.map((name, j) => {
                const start = r.at + j * GAP;
                const isBlocked = blocked.has(name) && !!r.via;
                const doneAt = isBlocked ? start + TRAVEL * 0.5 + 14 : start + TRAVEL;
                const s = progress(frame, doneAt, 8);
                const c = isBlocked ? bad : good;
                return (
                  <div
                    key={name}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 14, padding: '8px 4px', fontFamily: t.body, fontSize: 30, fontWeight: 700,
                      color: s > 0 ? (isBlocked ? bad : t.text) : t.muted,
                    }}
                  >
                    <span
                      style={{
                        width: 40, height: 40, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 900,
                        background: s > 0 ? c : 'transparent', color: '#FFFFFF', border: `3px ${s > 0 ? 'solid' : 'dashed'} ${s > 0 ? c : t.line}`,
                        transform: `scale(${interpolate(s, [0, 0.6, 1], [1, 1.25, 1])})`,
                      }}
                    >
                      {s > 0 ? (isBlocked ? '✕' : '✓') : ''}
                    </span>
                    <span style={{textDecoration: isBlocked && s > 0.5 ? 'line-through' : undefined}}>{name}</span>
                    {isBlocked && s > 0 && <span style={{marginLeft: 'auto', fontSize: 26, fontWeight: 800, letterSpacing: 1, opacity: s}}>MISSING</span>}
                  </div>
                );
              })}
              {r.verdict && (
                <div
                  style={{
                    position: 'absolute', right: -14, top: -26, padding: '10px 20px', borderRadius: 14, background: tone(t, r.verdict.tone ?? 'good'), color: '#FFFFFF',
                    fontFamily: t.kicker, fontWeight: 900, fontSize: 26, letterSpacing: 2, textTransform: 'uppercase',
                    opacity: verdictP, transform: `scale(${interpolate(verdictP, [0, 0.7, 1], [2, 0.92, 1])}) rotate(${i ? 4 : -4}deg)`,
                    boxShadow: t.hard ? `4px 4px 0 ${t.text}` : '0 12px 30px rgba(0,0,0,0.25)', border: t.hard ? `3px solid ${t.text}` : undefined,
                  }}
                >
                  {r.verdict.text}
                </div>
              )}
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
