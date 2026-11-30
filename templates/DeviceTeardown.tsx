import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {Logo} from './Logo';
import {SAFE, headingStyle, kickerStyle, tone, useTheme, type Tone} from './theme';

// Hero: a generic laptop being taken apart (repairability, teardowns, right-to-repair, hardware design).
// Four views of the same device, so one reel can walk through a teardown scene by scene:
//   'lid'    front view: hinge screws pulse, cable brackets glow, the whole lid lifts off.
//   'layers' exploded lid: glass / touch / display / shell separate, then crack lines run through them.
//   'ports'  top-down base: a module lifts out cleanly (MagSafe), ports blocked by the board, soldered chips.
//   'logo'   back of the lid: LED strip lights a diffuser behind a logo, the display panel slides over it.
// The device is a neutral illustration (no brand shapes); the only brand mark is a real logo via <Logo>.
// All `*At` values are frames inside the scene; pass a negative value to start a beat already done.

type Beat = {text: string; at: number; tone?: Tone | string};
type Chip = {label: string; at: number};

type Props = {
  mode: 'lid' | 'layers' | 'ports' | 'logo';
  title?: string;
  // lid
  screws?: number;
  screwsAt?: number;
  bracketsAt?: number;
  liftAt?: number;
  // layers
  layers?: string[];
  separateAt?: number;
  crackAt?: number;
  // ports
  module?: {label: string; at: number; note?: string};
  blocked?: {label: string; at: number; note?: string};
  soldered?: Chip[];
  // logo
  logo?: string;
  ledAt?: number;
  panelAt?: number;
  // shared
  stamp?: Beat;
  notes?: Beat[];
};

const NEVER = 99999;

const Stamp: React.FC<{beat: Beat; y: number}> = ({beat, y}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const p = progress(frame, beat.at, 8);
  const c = tone(t, beat.tone ?? 'bad');
  return (
    <div style={{position: 'absolute', top: y, width: '100%', display: 'flex', justifyContent: 'center', pointerEvents: 'none'}}>
      <div
        style={{
          ...headingStyle(t, 78), color: c, border: `7px solid ${c}`, padding: '10px 34px', borderRadius: Math.min(t.radius, 18),
          background: t.dark ? 'rgba(0,0,0,0.55)' : 'rgba(255,255,255,0.88)', textTransform: 'uppercase', whiteSpace: 'nowrap',
          opacity: p, transform: `rotate(-7deg) scale(${interpolate(p, [0, 1], [2.4, 1])})`,
          boxShadow: t.hard ? `8px 8px 0 ${t.text}` : t.glow ? `0 0 50px ${c}66` : '0 20px 50px rgba(0,0,0,0.2)',
        }}
      >
        {beat.text}
      </div>
    </div>
  );
};

const Pill: React.FC<{beat: Beat; x: number; y: number; anchor?: 'left' | 'center' | 'right'}> = ({beat, x, y, anchor = 'center'}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const p = progress(frame, beat.at, 12);
  const c = tone(t, beat.tone ?? 'accent');
  const shift = anchor === 'center' ? '-50%' : anchor === 'right' ? '-100%' : '0%';
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, transform: `translateX(${shift}) translateY(${(1 - p) * 24}px) scale(${0.9 + 0.1 * p})`, opacity: p,
        background: c, color: t.onAccent, fontFamily: t.body, fontWeight: 800, fontSize: 32, padding: '12px 24px',
        borderRadius: Math.min(t.radius, 40), whiteSpace: 'nowrap', border: t.hard ? `3px solid ${t.text}` : undefined,
        boxShadow: t.hard ? `5px 5px 0 ${t.text}` : '0 12px 30px rgba(0,0,0,0.25)',
      }}
    >
      {beat.text}
    </div>
  );
};

// Deterministic zig-zag crack across a band.
const crackPath = (x0: number, x1: number, y: number, h: number, seed: number) => {
  const pts: string[] = [];
  const n = 9;
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    const j = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
    const r = j - Math.floor(j);
    pts.push(`${i ? 'L' : 'M'} ${x.toFixed(1)} ${(y + (r - 0.5) * h).toFixed(1)}`);
  }
  return pts.join(' ');
};

export const DeviceTeardown: React.FC<Props> = (p) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const stroke = t.hard ? t.text : t.line;
  const sw = t.hard ? 5 : 3;
  const body = t.dark ? t.panel2 : '#E9ECF1';
  const bodyDeep = t.dark ? t.panel : '#D5DAE2';
  const screen = t.dark ? '#05070A' : '#14171C';
  const enter = progress(frame, 0, 14);
  const accent = t.accent;

  let art: React.ReactNode = null;
  let extra: React.ReactNode = null;

  if (p.mode === 'lid') {
    const screwsAt = p.screwsAt ?? NEVER;
    const bracketsAt = p.bracketsAt ?? NEVER;
    const lift = progress(frame, p.liftAt ?? NEVER, 22);
    const n = p.screws ?? 3;
    const ly = -230 * lift;
    const pulse = (at: number) => (frame >= at ? 0.5 + 0.5 * Math.sin((frame - at) / 3) : 0);
    const hinge = (cx: number) => (
      <g>
        <rect x={cx - 90} y={1000} width={180} height={50} rx={10} fill={bodyDeep} stroke={stroke} strokeWidth={sw} />
        {Array.from({length: n}).map((_, i) => {
          const sx = cx - 55 + (110 * i) / Math.max(1, n - 1);
          const on = progress(frame, screwsAt + i * 5, 8);
          const out = lift;
          return (
            <g key={i} transform={`translate(${sx} ${1025 - 60 * out}) rotate(${on * 360 + out * 540})`} opacity={1 - out}>
              <circle r={14 + 8 * on} fill={on ? accent : t.muted} opacity={0.25 * on + 0.15 * pulse(screwsAt) * on} />
              <circle r={11} fill={on ? accent : t.muted} stroke={stroke} strokeWidth={2} />
              <line x1={-6} y1={0} x2={6} y2={0} stroke={t.dark ? '#000' : '#fff'} strokeWidth={3} />
            </g>
          );
        })}
      </g>
    );
    const bOn = progress(frame, bracketsAt, 12);
    art = (
      <>
        {/* Base */}
        <path d={`M 120 1060 L 960 1060 L 1010 1120 L 70 1120 Z`} fill={body} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
        <rect x={470} y={1066} width={140} height={14} rx={7} fill={bodyDeep} />
        {/* Lid */}
        <g transform={`translate(0 ${ly}) rotate(${-3 * lift} 540 1040)`}>
          <rect x={170} y={560} width={740} height={470} rx={26} fill={body} stroke={stroke} strokeWidth={sw} />
          <rect x={198} y={588} width={684} height={414} rx={12} fill={screen} />
          <rect x={198} y={588} width={684} height={414} rx={12} fill="url(#dt-sheen)" opacity={0.5} />
          {/* Cable brackets */}
          <g opacity={0.6 + 0.4 * bOn}>
            <rect x={430} y={1012} width={90} height={26} rx={6} fill={bOn ? t.blue : bodyDeep} stroke={stroke} strokeWidth={2} />
            <rect x={560} y={1012} width={90} height={26} rx={6} fill={bOn ? t.blue : bodyDeep} stroke={stroke} strokeWidth={2} />
            <path d="M 475 1038 C 475 1070, 605 1070, 605 1038" fill="none" stroke={bOn ? t.blue : t.muted} strokeWidth={5} />
            {bOn > 0 && <rect x={420 - 10 * bOn} y={1004 - 6 * bOn} width={240 + 20 * bOn} height={42 + 12 * bOn} rx={12} fill="none" stroke={t.blue} strokeWidth={3} strokeDasharray="10 8" opacity={bOn} />}
          </g>
        </g>
        {hinge(300)}
        {hinge(780)}
      </>
    );
  }

  if (p.mode === 'layers') {
    const names = p.layers ?? ['Cover glass', 'Touch layer', 'OLED panel', 'Lid shell'];
    const sep = progress(frame, p.separateAt ?? NEVER, 24);
    const crackAt = p.crackAt ?? NEVER;
    const shake = frame >= crackAt && frame < crackAt + 12 ? Math.sin(frame * 3.1) * (12 - (frame - crackAt)) : 0;
    const fills = [t.dark ? 'rgba(180,210,255,0.16)' : 'rgba(160,200,255,0.35)', t.dark ? 'rgba(120,170,255,0.22)' : 'rgba(110,150,230,0.35)', screen, body];
    art = (
      <g transform={`translate(${shake} 0)`}>
        {names.map((name, i) => {
          const k = names.length - 1 - i;
          const y = 470 + i * (40 + 130 * sep) + (1 - sep) * 120;
          const cracks = i < names.length - 1;
          const cp = progress(frame, crackAt + i * 4, 12);
          const quad = `M 250 ${y} L 770 ${y} L 850 ${y + 150} L 330 ${y + 150} Z`;
          return (
            <g key={name} style={{zIndex: k}}>
              <path d={quad} fill={fills[i] ?? body} stroke={cracks && cp > 0 ? t.bad : stroke} strokeWidth={sw} strokeLinejoin="round" />
              {cracks && (
                <>
                  <path d={crackPath(300, 800, y + 70, 70, i + 1)} fill="none" stroke={t.bad} strokeWidth={5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - cp} strokeLinecap="round" />
                  <path d={crackPath(420, 700, y + 100, 50, i + 7)} fill="none" stroke={t.bad} strokeWidth={3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - cp} opacity={0.8} />
                </>
              )}
              <text x={550} y={y + 88} textAnchor="middle" fontFamily={t.body} fontWeight={800} fontSize={34}
                fill={i === 2 || (i === 3 && t.dark) ? '#FFFFFF' : t.text} opacity={0.35 + 0.65 * sep}>{name}</text>
            </g>
          );
        })}
      </g>
    );
  }

  if (p.mode === 'ports') {
    const mod = p.module;
    const blk = p.blocked;
    const mOn = progress(frame, mod?.at ?? NEVER, 14);
    const mOut = progress(frame, (mod?.at ?? NEVER) + 16, 18);
    const bOn = progress(frame, blk?.at ?? NEVER, 12);
    const flash = frame >= (blk?.at ?? NEVER) ? 0.5 + 0.5 * Math.sin((frame - (blk?.at ?? 0)) / 3) : 0;
    const pcb = t.dark ? '#1F3B2C' : '#2E6B4A';
    art = (
      <>
        <rect x={130} y={470} width={820} height={660} rx={36} fill={body} stroke={stroke} strokeWidth={sw} />
        {/* Fans */}
        {[250, 830].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy={600} r={78} fill={bodyDeep} stroke={stroke} strokeWidth={2} />
            {Array.from({length: 7}).map((_, i) => (
              <line key={i} x1={cx} y1={600} x2={cx + 66 * Math.cos(i + frame / 12)} y2={600 + 66 * Math.sin(i + frame / 12)} stroke={t.muted} strokeWidth={4} />
            ))}
          </g>
        ))}
        {/* Logic board, reaching both side edges near the ports */}
        <path d="M 150 700 L 345 700 L 345 520 L 735 520 L 735 700 L 930 700 L 930 800 L 150 800 Z"
          fill={pcb} stroke={bOn ? t.bad : stroke} strokeWidth={bOn ? 6 + 3 * flash : sw} strokeLinejoin="round" />
        <rect x={470} y={570} width={140} height={120} rx={10} fill="#111" stroke="#444" strokeWidth={2} />
        <text x={540} y={640} textAnchor="middle" fontFamily={t.mono} fontSize={24} fill="#9AA" fontWeight={700}>SoC</text>
        {/* Battery cells */}
        {[0, 1, 2].map((i) => (
          <rect key={i} x={180 + i * 245} y={840} width={225} height={250} rx={14} fill={bodyDeep} stroke={stroke} strokeWidth={2} />
        ))}
        {/* Ports on the edge, behind the board */}
        {[720, 770].map((y) => (
          <rect key={y} x={112} y={y} width={44} height={26} rx={8} fill={bOn ? t.bad : t.muted} stroke={stroke} strokeWidth={2} opacity={0.7 + 0.3 * flash} />
        ))}
        {[720, 770].map((y) => (
          <rect key={y} x={924} y={y} width={44} height={26} rx={8} fill={bOn ? t.bad : t.muted} stroke={stroke} strokeWidth={2} opacity={0.7 + 0.3 * flash} />
        ))}
        {/* Clean-out module (left top edge) */}
        {mod && (
          <g transform={`translate(${-60 * mOut} ${-24 * mOut})`}>
            <rect x={112} y={500} width={120} height={48} rx={10} fill={mOn ? t.good : t.muted} stroke={stroke} strokeWidth={3} />
            {[140, 204].map((sx) => <circle key={sx} cx={sx} cy={524} r={9} fill={t.dark ? '#000' : '#fff'} stroke={stroke} strokeWidth={2} opacity={1 - mOut} />)}
          </g>
        )}
      </>
    );
    extra = (
      <>
        {mod && <Pill beat={{text: mod.note ?? mod.label, at: mod.at, tone: 'good'}} x={150} y={392} anchor="left" />}
        {blk && <Pill beat={{text: blk.note ?? blk.label, at: blk.at, tone: 'bad'}} x={540} y={392} />}
        {(p.soldered ?? []).map((c, i) => {
          const cp = progress(frame, c.at, 10);
          const x = 170 + (i % 2) * 380;
          const y = 820 + Math.floor(i / 2) * 120;
          return (
            <div key={c.label} style={{
              position: 'absolute', left: x, top: y, width: 360, opacity: cp, transform: `scale(${interpolate(cp, [0, 1], [1.3, 1])})`,
              background: t.dark ? t.panel : '#FFFFFF', border: `4px solid ${t.bad}`, borderRadius: Math.min(t.radius, 16),
              padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: t.hard ? `6px 6px 0 ${t.text}` : '0 16px 40px rgba(0,0,0,0.3)',
            }}>
              <div style={{width: 22, height: 22, borderRadius: 11, background: t.bad, flexShrink: 0}} />
              <div style={{fontFamily: t.body, fontWeight: 800, fontSize: 32, color: t.text}}>{c.label}</div>
            </div>
          );
        })}
      </>
    );
  }

  if (p.mode === 'logo') {
    const led = progress(frame, p.ledAt ?? NEVER, 20);
    const panel = progress(frame, p.panelAt ?? NEVER, 22);
    art = (
      <>
        <rect x={170} y={480} width={740} height={600} rx={30} fill={body} stroke={stroke} strokeWidth={sw} />
        {/* Diffuser + LED strip along one edge */}
        <rect x={360} y={600} width={360} height={340} rx={20} fill={accent} opacity={0.08 + 0.35 * led} />
        <rect x={360} y={600} width={360} height={340} rx={20} fill="none" stroke={stroke} strokeWidth={2} strokeDasharray="10 8" />
        <rect x={360} y={950} width={360} height={22} rx={8} fill={bodyDeep} stroke={stroke} strokeWidth={2} />
        {Array.from({length: 10}).map((_, i) => {
          const on = progress(frame, (p.ledAt ?? NEVER) + i * 2, 6);
          return <circle key={i} cx={380 + i * 35.5} cy={961} r={7} fill={on ? '#FFF6C2' : t.muted} style={{filter: on ? 'drop-shadow(0 0 8px #FFE27A)' : undefined}} />;
        })}
        {Array.from({length: 5}).map((_, i) => (
          <line key={i} x1={400 + i * 70} y1={945} x2={460 + i * 40} y2={720} stroke="#FFE27A" strokeWidth={3} opacity={0.5 * led} strokeDasharray="6 10" />
        ))}
        {/* The display panel stack it sits behind: a hatched outline sweeps over the whole lid */}
        <defs>
          <pattern id="dt-hatch" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="22" stroke={t.bad} strokeWidth={4} opacity={0.35} />
          </pattern>
        </defs>
        <g opacity={panel}>
          <rect x={196} y={506} width={688 * panel} height={548} rx={16} fill="url(#dt-hatch)" stroke={t.bad} strokeWidth={5} />
          <text x={540} y={1124} textAnchor="middle" fontFamily={t.body} fontWeight={800} fontSize={32} fill={t.bad}>Sealed behind the display panel</text>
        </g>
      </>
    );
    extra = p.logo ? (
      <div style={{position: 'absolute', left: 0, right: 0, top: 690, display: 'flex', justifyContent: 'center', opacity: 0.45 + 0.55 * led,
        filter: led > 0 ? `drop-shadow(0 0 ${30 * led}px #FFE27A)` : undefined}}>
        <Logo name={p.logo} height={150} badge="never" />
      </div>
    ) : null;
  }

  return (
    <AbsoluteFill style={{opacity: enter}}>
      {p.title && (
        <div style={{position: 'absolute', top: SAFE.top + 20, width: '100%', textAlign: 'center', ...fadeUp(enter), ...kickerStyle(t), color: t.text}}>{p.title}</div>
      )}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs>
          <linearGradient id="dt-sheen" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.25} />
            <stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0} />
          </linearGradient>
        </defs>
        {art}
      </svg>
      {extra}
      {p.mode === 'lid' && p.screwsAt !== undefined && (
        <>
          <Pill beat={{text: `${p.screws ?? 3} screws`, at: p.screwsAt + 6}} x={300} y={1140} />
          <Pill beat={{text: `${p.screws ?? 3} screws`, at: p.screwsAt + 10}} x={780} y={1140} />
        </>
      )}
      {p.mode === 'lid' && p.bracketsAt !== undefined && <Pill beat={{text: 'Simple brackets', at: p.bracketsAt, tone: 'blue'}} x={540} y={1210} />}
      {(p.notes ?? []).map((n, i) => <Pill key={i} beat={n} x={540} y={SAFE.top + 90 + i * 80} />)}
      {p.stamp && <Stamp beat={p.stamp} y={p.mode === 'lid' ? 660 : p.mode === 'layers' ? 1150 : 900} />}
    </AbsoluteFill>
  );
};
