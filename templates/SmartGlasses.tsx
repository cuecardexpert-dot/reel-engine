import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {SAFE, kickerStyle, tone, useTheme, type Tone} from './theme';

type Props = {
  kicker?: string;
  // Frame the outer recording LED switches on (omit = stays off). `ledOffAt` switches it off again.
  ledAt?: number;
  ledOffAt?: number;
  // Small "REC" badge next to the LED while it is on.
  rec?: boolean;
  // Frame a piece of tape slides over the LED; ~12 frames later the camera lens is blocked (red, crossed out).
  coverAt?: number;
  // Big question bubble above the frames ("Recording?").
  question?: {text: string; at: number};
  // Labels with leader lines to the camera / LED.
  labels?: {camera?: {text: string; at: number}; led?: {text: string; at: number}};
  // Pills that pop in under the glasses.
  chips?: {text: string; at: number; color?: Tone | string}[];
  stamp?: {text: string; at: number; color?: Tone | string};
  // Vertical position of the glasses' centre line.
  cy?: number;
};

const W = 1080;
const H = 620;
const CX = 540;

// Hero: generic, unbranded smart glasses seen from the front (what a bystander sees).
// A camera sits in one corner, the outward recording LED in the other. The LED can switch on (with light rays),
// get covered by tape (camera then shows as blocked), and a bystander question can float above.
// Smart glasses, wearables privacy, camera / recording stories.
export const SmartGlasses: React.FC<Props> = ({kicker, ledAt, ledOffAt, rec, coverAt, question, labels, chips = [], stamp, cy = 300}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const enter = progress(frame, 0, 18);
  const bob = Math.sin(frame / 26) * 6;

  const cover = coverAt === undefined ? 0 : progress(frame, coverAt, 12);
  const blocked = coverAt === undefined ? 0 : progress(frame, coverAt + 12, 10);
  const ledOn = ledAt === undefined ? 0 : progress(frame, ledAt, 6) * (ledOffAt === undefined ? 1 : 1 - progress(frame, ledOffAt, 6));
  const pulse = 0.75 + 0.25 * Math.sin(frame / 4);
  const ledGlow = ledOn * (1 - cover) * pulse;

  const frameCol = t.dark ? '#E9ECF2' : '#1E2430';
  const lensFill = t.dark ? 'rgba(160,190,255,0.10)' : 'rgba(40,70,120,0.08)';
  const ledCol = '#FF3B4A';
  const bad = t.bad;

  // Geometry (svg coords). Lenses: left and right rounded rects.
  const LW = 360, LH = 250, GAP = 70;
  const lx = CX - GAP / 2 - LW;
  const rx = CX + GAP / 2;
  const top = cy - LH / 2;
  const cam = {x: lx + 46, y: top - 4};
  const led = {x: rx + LW - 46, y: top - 4};

  const rays = [0, 1, 2, 3, 4].map((k) => ((frame + k * 9) % 45) / 45);

  return (
    <AbsoluteFill>
      {kicker && (
        <div style={{position: 'absolute', top: SAFE.top + 10, width: '100%', textAlign: 'center', ...kickerStyle(t), ...fadeUp(enter)}}>{kicker}</div>
      )}

      {question && (() => {
        const p = progress(frame, question.at, 12);
        return (
          <div style={{position: 'absolute', top: SAFE.top + 70, width: '100%', display: 'flex', justifyContent: 'center', opacity: p,
            transform: `translateY(${(1 - p) * 30}px) scale(${0.8 + p * 0.2})`}}>
            <div style={{position: 'relative', background: t.panel, border: `3px solid ${t.line}`, borderRadius: 40, padding: '22px 44px',
              fontFamily: t.display, fontWeight: t.displayWeight, fontSize: 64, color: t.text, boxShadow: '0 18px 40px rgba(0,0,0,0.12)'}}>
              {question.text}
              <div style={{position: 'absolute', bottom: -22, left: '50%', marginLeft: -20, width: 40, height: 40, background: t.panel,
                borderRight: `3px solid ${t.line}`, borderBottom: `3px solid ${t.line}`, transform: 'rotate(45deg)'}} />
            </div>
          </div>
        );
      })()}

      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', top: SAFE.top + 200, opacity: enter}}>
        <defs>
          <radialGradient id="sgLed">
            <stop offset="0%" stopColor={ledCol} stopOpacity={0.9} />
            <stop offset="100%" stopColor={ledCol} stopOpacity={0} />
          </radialGradient>
          <linearGradient id="sgLens" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={t.dark ? 0.16 : 0.5} />
            <stop offset="60%" stopColor="#FFFFFF" stopOpacity={0} />
          </linearGradient>
        </defs>

        <g transform={`translate(0 ${bob})`}>
          {/* LED light rays */}
          <circle cx={led.x} cy={led.y} r={150} fill="url(#sgLed)" opacity={ledGlow * 0.55} />
          {rays.map((p, k) => (
            <circle key={k} cx={led.x} cy={led.y} r={24 + p * 150} fill="none" stroke={ledCol} strokeWidth={4} opacity={ledGlow * (1 - p) * 0.7} />
          ))}

          {/* Temples (stubs) */}
          <rect x={lx - 70} y={top + 18} width={80} height={26} rx={13} fill={frameCol} />
          <rect x={rx + LW - 10} y={top + 18} width={80} height={26} rx={13} fill={frameCol} />
          {/* Lenses */}
          {[lx, rx].map((x) => (
            <g key={x}>
              <rect x={x} y={top} width={LW} height={LH} rx={90} fill={lensFill} stroke={frameCol} strokeWidth={26} />
              <rect x={x + 30} y={top + 26} width={LW - 60} height={LH - 52} rx={70} fill="url(#sgLens)" />
            </g>
          ))}
          {/* Bridge */}
          <path d={`M ${lx + LW - 4} ${top + 60} Q ${CX} ${top + 18} ${rx + 4} ${top + 60}`} stroke={frameCol} strokeWidth={22} fill="none" strokeLinecap="round" />

          {/* Camera */}
          <circle cx={cam.x} cy={cam.y} r={22} fill={t.dark ? '#0B0E14' : '#0B0E14'} stroke={blocked > 0.5 ? bad : '#5A6475'} strokeWidth={5} />
          <circle cx={cam.x - 6} cy={cam.y - 6} r={6} fill="#8FA6FF" opacity={0.8 * (1 - blocked)} />
          <g opacity={blocked}>
            <circle cx={cam.x} cy={cam.y} r={40} fill="none" stroke={bad} strokeWidth={7} />
            <line x1={cam.x - 28} y1={cam.y + 28} x2={cam.x + 28} y2={cam.y - 28} stroke={bad} strokeWidth={7} strokeLinecap="round" />
          </g>

          {/* LED */}
          <circle cx={led.x} cy={led.y} r={13} fill={ledOn > 0 ? ledCol : '#5A6475'} opacity={0.35 + 0.65 * Math.max(ledGlow, ledOn > 0 ? 0.6 : 0)} />
          <circle cx={led.x} cy={led.y} r={13} fill="none" stroke={t.dark ? '#2A303A' : '#0B0E14'} strokeWidth={3} />

          {/* Tape over the LED */}
          {cover > 0 && (
            <rect x={led.x - 46} y={led.y - 22 - (1 - cover) * 120} width={92} height={44} rx={6}
              fill={t.dark ? '#D9C9A3' : '#E8D9B0'} opacity={0.97 * cover} transform={`rotate(-8 ${led.x} ${led.y})`} stroke="#B8A57A" strokeWidth={2} />
          )}

          {/* Labels */}
          {labels?.camera && (() => {
            const p = progress(frame, labels.camera.at, 10);
            return (
              <g opacity={p}>
                <line x1={cam.x} y1={cam.y - 30} x2={cam.x} y2={cam.y - 90 * p} stroke={t.muted} strokeWidth={3} strokeDasharray="6 6" />
                <text x={cam.x - 10} y={cam.y - 104} fill={t.muted} fontFamily={t.body} fontWeight={800} fontSize={34}>{labels.camera.text}</text>
              </g>
            );
          })()}
          {labels?.led && (() => {
            const p = progress(frame, labels.led.at, 10);
            return (
              <g opacity={p}>
                <line x1={led.x} y1={led.y - 30} x2={led.x} y2={led.y - 90 * p} stroke={ledCol} strokeWidth={3} strokeDasharray="6 6" />
                <text x={led.x + 10} y={led.y - 104} fill={ledCol} fontFamily={t.body} fontWeight={800} fontSize={34} textAnchor="end">{labels.led.text}</text>
              </g>
            );
          })()}

          {/* REC badge */}
          {rec && (
            <g opacity={ledOn * (1 - cover)}>
              <rect x={led.x - 170} y={top + LH + 40} width={150} height={56} rx={28} fill={ledCol} />
              <circle cx={led.x - 140} cy={top + LH + 68} r={9} fill="#FFFFFF" opacity={pulse} />
              <text x={led.x - 82} y={top + LH + 80} fill="#FFFFFF" fontFamily={t.body} fontWeight={900} fontSize={32} textAnchor="middle">REC</text>
            </g>
          )}
        </g>
      </svg>

      {/* Chips */}
      <div style={{position: 'absolute', top: SAFE.top + 200 + H + 10, width: '100%', display: 'flex', justifyContent: 'center', gap: 20, flexWrap: 'wrap', padding: '0 80px'}}>
        {chips.map((c) => {
          const p = progress(frame, c.at, 12);
          const col = tone(t, c.color ?? 'accent');
          return (
            <div key={c.text} style={{...fadeUp(p, 24), transform: `${fadeUp(p, 24).transform} scale(${0.85 + p * 0.15})`, padding: '14px 28px', borderRadius: 999,
              border: `3px solid ${col}`, color: col, fontFamily: t.body, fontWeight: 800, fontSize: 36, background: t.panel}}>
              {c.text}
            </div>
          );
        })}
      </div>

      {stamp && (() => {
        const p = progress(frame, stamp.at, 10);
        const col = tone(t, stamp.color ?? 'bad');
        return (
          <div style={{position: 'absolute', top: SAFE.top + 200 + H - 60, width: '100%', display: 'flex', justifyContent: 'center', opacity: p}}>
            <div style={{transform: `rotate(-6deg) scale(${interpolate(p, [0, 1], [1.8, 1])})`, border: `6px solid ${col}`, color: col, padding: '12px 26px',
              borderRadius: 14, fontFamily: t.display, fontWeight: 900, fontSize: 56, letterSpacing: 2,
              background: t.dark ? 'rgba(0,0,0,0.45)' : 'rgba(255,255,255,0.85)'}}>
              {stamp.text}
            </div>
          </div>
        );
      })()}
    </AbsoluteFill>
  );
};
