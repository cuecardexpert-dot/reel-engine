import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {SAFE, headingStyle, kickerStyle, useTheme} from './theme';

export type IncidentEvent = {
  time: string; // "09:42 IST"
  label: string;
  kind?: 'ok' | 'warn' | 'down' | 'fix' | 'info';
  // Where on the uptime strip this happened, 0–1 (defaults to evenly spaced).
  pos?: number;
};

type Props = {
  title?: string;
  // Service name in the header ("AWS us-east-1", "UPI", "Windows endpoints").
  service: string;
  // Health per time bucket, 0–1 (1 = fully up). ~40–80 buckets reads well.
  health: number[];
  events: IncidentEvent[];
  // Summary stat shown when the playhead reaches the end ("6h 12m down", "8.5M PCs").
  stat?: {value: string; label: string};
  // Axis labels under the strip.
  start?: string;
  end?: string;
  delay?: number;
  // Frames for the playhead to sweep the whole strip.
  sweepFrames?: number;
};

const W = 1080 - SAFE.side * 2;

// Outage story: a status-page style health strip sweeps left → right (green → amber → red → green),
// the header status flips with it, and timeline events land as the playhead passes them.
export const IncidentTimeline: React.FC<Props> = ({title, service, health, events, stat, start, end, delay = 6, sweepFrames = 110}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const play = interpolate(frame, [delay, delay + sweepFrames], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)});
  const n = health.length;
  const now = health[Math.min(n - 1, Math.floor(play * n))] ?? 1;
  const colorOf = (h: number) => (h >= 0.95 ? t.good : h >= 0.6 ? '#F5A524' : t.bad);
  const status = play <= 0 ? 'Operational' : now >= 0.95 ? (health.slice(0, Math.floor(play * n)).some((h) => h < 0.95) ? 'Resolved' : 'Operational') : now >= 0.6 ? 'Degraded' : 'Major outage';
  const sc = status === 'Major outage' ? t.bad : status === 'Degraded' ? '#F5A524' : t.good;
  const evs = events.map((e, i) => ({...e, pos: e.pos ?? (events.length === 1 ? 0.5 : i / (events.length - 1))}));
  const kindColour = {ok: t.good, fix: t.good, warn: '#F5A524', down: t.bad, info: t.blue};
  const pulse = 0.5 + 0.5 * Math.sin(frame / 5);
  const appear = progress(frame, 0, 14);

  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: SAFE.top + 10}}>
      {title && <div style={{...fadeUp(appear), ...kickerStyle(t), textAlign: 'center', marginBottom: 20}}>{title}</div>}
      <div style={{width: W, padding: 40, borderRadius: t.radius, ...t.card, ...fadeUp(appear)}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20}}>
          <div style={{...headingStyle(t, 50)}}>{service}</div>
          <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '10px 22px', borderRadius: t.hard ? 4 : 999, background: `${sc}22`, border: `2px solid ${sc}`, fontFamily: t.body, fontSize: 28, fontWeight: 800, color: sc, whiteSpace: 'nowrap'}}>
            <span style={{width: 16, height: 16, borderRadius: 8, background: sc, opacity: status === 'Major outage' ? 0.5 + 0.5 * pulse : 1}} />
            {status}
          </div>
        </div>
        <div style={{position: 'relative', marginTop: 34, height: 120, display: 'flex', gap: 4, alignItems: 'flex-end'}}>
          {health.map((h, i) => {
            const shown = i / n < play;
            return <div key={i} style={{flex: 1, height: `${30 + 70 * h}%`, borderRadius: t.hard ? 0 : 4, background: shown ? colorOf(h) : t.dark ? '#ffffff14' : '#0000000f', boxShadow: shown && t.glow && h < 0.6 ? `0 0 14px ${t.bad}` : undefined}} />;
          })}
          {play > 0 && play < 1 && <div style={{position: 'absolute', left: `${play * 100}%`, top: -14, bottom: -14, width: 4, background: t.text, borderRadius: 2}} />}
        </div>
        {(start || end) && (
          <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 12, fontFamily: t.mono, fontSize: 26, fontWeight: 700, color: t.muted}}>
            <span>{start}</span>
            <span>{end}</span>
          </div>
        )}
      </div>

      <div style={{width: W, marginTop: 34, position: 'relative'}}>
        <div style={{position: 'absolute', left: 21, top: 20, bottom: 20, width: 4, background: t.line, borderRadius: 2}} />
        {evs.map((e, i) => {
          const at = delay + e.pos * sweepFrames;
          const p = progress(frame, at, 12);
          const c = kindColour[e.kind ?? 'info'];
          return (
            <div key={i} style={{display: 'flex', gap: 26, alignItems: 'flex-start', marginBottom: 22, opacity: 0.25 + 0.75 * p, transform: `translateX(${(1 - p) * 40}px)`}}>
              <div style={{position: 'relative', width: 46, height: 46, flexShrink: 0, borderRadius: t.hard ? 4 : 23, background: p > 0.5 ? c : t.panel2, border: `4px solid ${p > 0.5 ? (t.hard ? t.text : c) : t.line}`, boxShadow: p > 0.5 && t.glow ? `0 0 24px ${c}` : undefined}} />
              <div>
                <div style={{fontFamily: t.mono, fontSize: 26, fontWeight: 800, color: c, letterSpacing: 1}}>{e.time}</div>
                <div style={{fontFamily: t.body, fontSize: 34, fontWeight: 700, color: t.text, lineHeight: 1.25}}>{e.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      {stat && (
        <div style={{...fadeUp(progress(frame, delay + sweepFrames, 14)), position: 'absolute', top: 1110, display: 'flex', alignItems: 'baseline', gap: 18, padding: '16px 34px', borderRadius: t.radius, background: t.bad, color: '#fff', boxShadow: t.hard ? `8px 8px 0 ${t.text}` : '0 20px 50px rgba(0,0,0,0.3)'}}>
          <span style={{fontFamily: t.display, fontWeight: 900, fontSize: 64, letterSpacing: -1}}>{stat.value}</span>
          <span style={{fontFamily: t.body, fontWeight: 700, fontSize: 32}}>{stat.label}</span>
        </div>
      )}
    </AbsoluteFill>
  );
};
