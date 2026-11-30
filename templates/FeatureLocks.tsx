import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {Logo} from './Logo';
import {SAFE, headingStyle, kickerStyle, tone, useTheme, type Tone} from './theme';

// Hero: a generic in-car screen whose built-in features sit behind monthly fees
// (feature subscriptions, paywalled hardware, software unlocks, "pay again for what you own").
// Each tile appears, then can lock (padlock drops + price tag), unlock (shackle lifts, value counts up)
// or show as included for free. The screen is a neutral illustration, not any carmaker's UI.
// All `at` values are frames inside the scene; a negative value starts that beat already done.

export type FeatureIcon = 'remote' | 'power' | 'seat' | 'location' | 'wifi' | 'camera';

export type Feature = {
  label: string;
  icon: FeatureIcon;
  at: number;
  // Locked behind a fee from `lockAt` (price shown on the tag, e.g. "£16.50/mo").
  price?: string;
  lockAt?: number;
  // Lock opens (paid) from `unlockAt`; `value` counts from → to at the same time.
  unlockAt?: number;
  value?: {from: number; to: number; unit: string};
  // Shown as included / free (`freeText` defaults to "✓ Free").
  free?: boolean;
  freeText?: string;
  sub?: string;
};

type Beat = {text: string; at: number; tone?: Tone | string};

type Props = {
  title?: string;
  vehicle?: string;
  // Company logo in the screen header (logo library name); otherwise a "FEATURES" label.
  logo?: string;
  features: Feature[];
  notes?: Beat[];
  stamp?: Beat;
};

const NEVER = 99999;
const TILE_H = 360;
const SCREEN = {bg: '#0B0E14', tile: '#141924', line: '#252C3B', text: '#F4F6FA', muted: '#8A93A6'};

const Icon: React.FC<{name: FeatureIcon; color: string; size?: number}> = ({name, color, size = 92}) => {
  const p = {fill: 'none', stroke: color, strokeWidth: 6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      {name === 'remote' && (
        <>
          <rect x="34" y="34" width="32" height="54" rx="12" {...p} />
          <circle cx="50" cy="52" r="6" {...p} />
          <path d="M44 70 H56" {...p} />
          <path d="M36 22 Q50 12 64 22" {...p} />
          <path d="M28 14 Q50 -2 72 14" {...p} opacity={0.6} />
        </>
      )}
      {name === 'power' && <path d="M56 8 L24 56 H48 L42 92 L76 40 H52 Z" {...p} />}
      {name === 'seat' && (
        <>
          <path d="M30 18 Q26 50 34 66 H70 Q76 66 74 76 H34" {...p} />
          <path d="M34 66 L30 90" {...p} />
          <path d="M56 18 Q50 26 56 34 Q62 42 56 50" {...p} opacity={0.75} />
          <path d="M72 18 Q66 26 72 34 Q78 42 72 50" {...p} opacity={0.75} />
        </>
      )}
      {name === 'location' && (
        <>
          <path d="M50 92 C30 66 22 54 22 40 A28 28 0 0 1 78 40 C78 54 70 66 50 92 Z" {...p} />
          <circle cx="50" cy="40" r="10" {...p} />
        </>
      )}
      {name === 'wifi' && (
        <>
          <path d="M14 40 Q50 10 86 40" {...p} />
          <path d="M26 54 Q50 34 74 54" {...p} />
          <path d="M38 68 Q50 58 62 68" {...p} />
          <circle cx="50" cy="82" r="4" fill={color} />
        </>
      )}
      {name === 'camera' && (
        <>
          <rect x="12" y="30" width="76" height="52" rx="10" {...p} />
          <circle cx="50" cy="56" r="14" {...p} />
          <path d="M36 30 L42 18 H58 L64 30" {...p} />
        </>
      )}
    </svg>
  );
};

const Padlock: React.FC<{open: number; color: string}> = ({open, color}) => (
  <svg width="70" height="84" viewBox="0 0 70 84">
    <path d={`M18 ${38 - open * 14} V24 A17 17 0 0 1 52 24 V${38 - open * 2}`} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" />
    <rect x="8" y="36" width="54" height="44" rx="10" fill={color} />
    <circle cx="35" cy="56" r="6" fill={SCREEN.bg} />
    <path d="M35 58 V68" stroke={SCREEN.bg} strokeWidth="5" strokeLinecap="round" />
  </svg>
);

const Tile: React.FC<{f: Feature; w: number}> = ({f, w}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const appear = progress(frame, f.at, 12);
  const lock = f.lockAt !== undefined ? progress(frame, f.lockAt, 10) : 0;
  const unlock = f.unlockAt !== undefined ? progress(frame, f.unlockAt, 14) : 0;
  const freeIn = f.free ? progress(frame, f.at + 8, 10) : 0;
  const locked = lock > 0 && unlock < 1;
  const bad = tone(t, 'bad');
  const good = tone(t, 'good');
  const accent = t.accent;
  const iconColor = unlock > 0.5 ? accent : f.free ? good : lock > 0.5 ? SCREEN.muted : SCREEN.text;
  const drop = interpolate(lock, [0, 0.7, 1], [-70, 8, 0]);
  const val = f.value ? f.value.from + (f.value.to - f.value.from) * progress(frame, f.unlockAt ?? NEVER, 22) : 0;
  const border = unlock > 0.5 ? accent : f.free && freeIn > 0.5 ? good : lock > 0.5 ? bad : SCREEN.line;
  return (
    <div
      style={{
        ...fadeUp(appear, 40), width: w, height: TILE_H, borderRadius: 30, background: SCREEN.tile, position: 'relative', overflow: 'hidden',
        border: `3px solid ${border}`, padding: '30px 30px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
        boxShadow: unlock > 0.5 ? `0 0 50px ${accent}55` : lock > 0.5 ? `0 0 40px ${bad}33` : 'none',
      }}
    >
      <div style={{opacity: 1 - lock * 0.45 + unlock * 0.45}}>
        <Icon name={f.icon} color={iconColor} />
      </div>
      <div>
        {f.value && (
          <div style={{fontFamily: t.display, fontWeight: 800, fontSize: 64, color: unlock > 0.5 ? accent : SCREEN.text, lineHeight: 1, marginBottom: 6}}>
            {Math.round(val)}
            <span style={{fontSize: 34, marginLeft: 8, color: SCREEN.muted}}>{f.value.unit}</span>
          </div>
        )}
        <div style={{fontFamily: t.body, fontWeight: 800, fontSize: 38, color: SCREEN.text, opacity: 1 - lock * 0.3 + unlock * 0.3}}>{f.label}</div>
        {f.sub && <div style={{fontFamily: t.body, fontWeight: 600, fontSize: 26, color: SCREEN.muted, marginTop: 4}}>{f.sub}</div>}
        {f.price && (
          <div
            style={{
              display: 'inline-block', marginTop: 12, opacity: lock, transform: `translateX(${(1 - lock) * 40}px) rotate(-3deg)`, transformOrigin: 'left center',
              background: locked ? bad : accent, color: '#FFFFFF', fontFamily: t.body, fontWeight: 800, fontSize: 30, padding: '6px 18px', borderRadius: 14,
            }}
          >
            {f.price}
          </div>
        )}
      </div>
      {f.lockAt !== undefined && (
        <div style={{position: 'absolute', top: 24, right: 24, opacity: lock, transform: `translateY(${drop}px)`}}>
          <Padlock open={unlock} color={unlock > 0.5 ? accent : bad} />
        </div>
      )}
      {f.free && (
        <div
          style={{
            position: 'absolute', top: 30, right: 26, opacity: freeIn, transform: `scale(${interpolate(freeIn, [0, 0.7, 1], [0.5, 1.1, 1])})`,
            background: good, color: '#FFFFFF', fontFamily: t.body, fontWeight: 800, fontSize: 30, padding: '8px 18px', borderRadius: 999,
          }}
        >
          {f.freeText ?? '✓ Free'}
        </div>
      )}
    </div>
  );
};

export const FeatureLocks: React.FC<Props> = ({title, vehicle = 'Your car', logo, features, notes = [], stamp}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const screen = progress(frame, 0, 14);
  const cols = features.length === 1 ? 1 : 2;
  const W = 936;
  const tileW = cols === 1 ? W - 64 : (W - 64 - 24) / 2;
  const rows = Math.ceil(features.length / cols);
  const screenH = 140 + rows * TILE_H + (rows - 1) * 24 + 32;
  const s = stamp ? progress(frame, stamp.at, 8) : 0;
  const sc = tone(t, stamp?.tone ?? 'bad');
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: SAFE.top + 10}}>
      {title && <div style={{...fadeUp(progress(frame, 0, 12)), ...kickerStyle(t), marginBottom: 26}}>{title}</div>}
      <div
        style={{
          ...fadeUp(screen, 60), width: W, height: screenH, borderRadius: 48, background: SCREEN.bg, padding: 32, boxSizing: 'border-box', position: 'relative',
          border: t.hard ? `5px solid ${t.text}` : '3px solid #2A3142',
          boxShadow: t.hard ? `12px 12px 0 ${t.text}` : t.dark ? '0 40px 100px rgba(0,0,0,0.6)' : '0 40px 90px rgba(15,23,42,0.28)',
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 76, marginBottom: 32, borderBottom: `2px solid ${SCREEN.line}`}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
            <svg width="64" height="40" viewBox="0 0 64 40">
              <path d="M4 30 V22 L12 10 H46 L58 22 V30 Z" fill="none" stroke={SCREEN.text} strokeWidth="4" strokeLinejoin="round" />
              <circle cx="16" cy="31" r="6" fill={SCREEN.bg} stroke={SCREEN.text} strokeWidth="4" />
              <circle cx="46" cy="31" r="6" fill={SCREEN.bg} stroke={SCREEN.text} strokeWidth="4" />
            </svg>
            <div style={{fontFamily: t.body, fontWeight: 800, fontSize: 34, color: SCREEN.text}}>{vehicle}</div>
          </div>
          {logo ? (
            <Logo name={logo} height={44} badge="always" maxWidth={220} />
          ) : (
            <div style={{fontFamily: t.mono, fontSize: 26, color: SCREEN.muted, letterSpacing: 2}}>FEATURES</div>
          )}
        </div>
        <div style={{display: 'grid', gridTemplateColumns: `repeat(${cols}, ${tileW}px)`, gap: 24}}>
          {features.map((f, i) => (
            <Tile key={i} f={f} w={tileW} />
          ))}
        </div>
        {stamp && (
          <div style={{position: 'absolute', left: 0, right: 0, top: screenH / 2 - 40, display: 'flex', justifyContent: 'center', pointerEvents: 'none'}}>
            <div
              style={{
                ...headingStyle(t, 76), color: sc, border: `7px solid ${sc}`, padding: '10px 34px', borderRadius: Math.min(t.radius, 18),
                background: 'rgba(255,255,255,0.94)', textTransform: 'uppercase', whiteSpace: 'nowrap',
                opacity: s, transform: `rotate(-7deg) scale(${interpolate(s, [0, 1], [2.4, 1])})`, boxShadow: '0 20px 50px rgba(0,0,0,0.35)',
              }}
            >
              {stamp.text}
            </div>
          </div>
        )}
      </div>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, marginTop: 30}}>
        {notes.map((n) => {
          const p = progress(frame, n.at, 12);
          const c = tone(t, n.tone ?? 'accent');
          return (
            <div
              key={n.text}
              style={{
                ...fadeUp(p, 24), background: t.dark ? t.panel : '#FFFFFF', color: t.text, fontFamily: t.body, fontWeight: 700, fontSize: 32,
                padding: '14px 28px', borderRadius: Math.min(t.radius, 40), whiteSpace: 'nowrap',
                border: t.hard ? `3px solid ${t.text}` : undefined, borderLeft: `10px solid ${c}`, boxShadow: t.hard ? `5px 5px 0 ${t.text}` : '0 12px 30px rgba(15,23,42,0.14)',
              }}
            >
              {n.text}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
