import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {progress, useEnter} from './anim';
import {SAFE, tone, useTheme, type Tone} from './theme';

type Props = {
  // Generic app name, never a real product's branding.
  app: string;
  section: string;
  device?: string;
  result: {label: string; title: string; detail: string; tone?: Tone | string; at: number};
  cta?: string;
  note?: string;
  // Mini chart card: label + bar heights (0–1); `focus` bar uses the result tone. Defaults keep the reel-003 sleep chart.
  chart?: {label: string; bars?: number[]; focus?: number};
};

const PW = 520;
const PH = 1020;

// Phone mockup showing a generic app screen with a result card that pops in like a notification.
export const AppScreen: React.FC<Props> = ({app, section, device, result, cta, note, chart}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const phone = useEnter(0);
  const r = progress(frame, result.at, 10);
  const pop = interpolate(r, [0, 0.7, 1], [0.6, 1.06, 1]);
  const c = tone(t, result.tone ?? 'bad');
  const ink = '#0F172A';
  const bars = [0.5, 0.8, 0.35, 0.9, 0.6, 0.75, 0.4];
  return (
    <AbsoluteFill style={{alignItems: 'center'}}>
      <div
        style={{
          position: 'absolute', top: SAFE.top + 10, width: PW, height: PH, borderRadius: 72, background: '#0B0D12', padding: 16,
          boxShadow: t.hard ? `14px 14px 0 ${t.text}` : '0 50px 120px rgba(0,0,0,0.45)', border: t.hard ? `5px solid ${t.text}` : '2px solid #2A2F3A',
          transform: `translateY(${(1 - phone) * 260}px) rotate(${(1 - phone) * -6}deg)`, opacity: phone,
        }}
      >
        <div style={{width: '100%', height: '100%', borderRadius: 58, background: '#F6F7FB', overflow: 'hidden', position: 'relative', fontFamily: t.body}}>
          <div style={{display: 'flex', justifyContent: 'space-between', padding: '22px 34px 0', fontSize: 26, fontWeight: 700, color: ink}}>
            <span>9:41</span>
            <span style={{width: 120, height: 30, borderRadius: 15, background: '#0B0D12'}} />
            <span>100%</span>
          </div>
          <div style={{padding: '30px 34px 0'}}>
            <div style={{fontSize: 26, fontWeight: 700, color: '#64748B'}}>{app}</div>
            <div style={{fontSize: 52, fontWeight: 800, color: ink, letterSpacing: -1}}>{section}</div>
            {device && (
              <div style={{display: 'inline-flex', alignItems: 'center', gap: 10, marginTop: 14, padding: '8px 18px', borderRadius: 999, background: '#E8F5EE', color: '#047857', fontSize: 26, fontWeight: 700}}>
                <span style={{width: 12, height: 12, borderRadius: 6, background: '#10B981'}} />
                {device}
              </div>
            )}
          </div>
          <div style={{margin: '26px 26px 0', padding: 26, borderRadius: 30, background: '#FFFFFF', boxShadow: '0 6px 20px rgba(15,23,42,0.06)'}}>
            <div style={{fontSize: 26, fontWeight: 700, color: '#64748B'}}>{chart?.label ?? 'Last 7 nights'}</div>
            <div style={{display: 'flex', alignItems: 'flex-end', gap: 14, height: 130, marginTop: 16}}>
              {(chart?.bars ?? bars).map((b, i) => (
                <div key={i} style={{flex: 1, height: 130 * b * progress(frame, 6 + i * 2, 12), borderRadius: 10, background: i === (chart?.focus ?? 3) ? c : '#C7D2FE'}} />
              ))}
            </div>
          </div>
          <div
            style={{
              margin: '22px 26px 0', padding: 28, borderRadius: 30, background: '#FFFFFF', borderLeft: `10px solid ${c}`,
              boxShadow: `0 20px 50px ${c}33`, opacity: r, transform: `scale(${pop})`, transformOrigin: 'top center',
            }}
          >
            <div style={{fontSize: 26, fontWeight: 800, color: c, letterSpacing: 2, textTransform: 'uppercase'}}>{result.label}</div>
            <div style={{fontSize: 38, fontWeight: 800, color: ink, lineHeight: 1.15, marginTop: 8}}>{result.title}</div>
            <div style={{fontSize: 26, fontWeight: 500, color: '#475569', marginTop: 10, lineHeight: 1.3}}>{result.detail}</div>
            {cta && (
              <div style={{marginTop: 20, padding: '16px 0', borderRadius: 18, background: ink, color: '#FFFFFF', textAlign: 'center', fontSize: 26, fontWeight: 800}}>{cta}</div>
            )}
          </div>
          {note && <div style={{position: 'absolute', bottom: 34, left: 0, right: 0, textAlign: 'center', fontSize: 26, fontWeight: 600, color: '#94A3B8'}}>{note}</div>}
        </div>
      </div>
    </AbsoluteFill>
  );
};
