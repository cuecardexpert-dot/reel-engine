import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {useTheme, type Tone} from '../../templates/theme';
import {Fine} from '../../templates/reelKit';

// One-off visuals for reel-024 (templates stay locked). All strips are generic and unbranded:
// no real medicine name, pack design or company mark is drawn.

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => 1 - Math.pow(1 - clamp(v), 3);
const tone = (t: ReturnType<typeof useTheme>, c?: Tone | string) =>
  !c ? t.text : c in t ? ((t as unknown as Record<string, string>)[c] ?? c) : c;

// Source line at full contrast (bold, text colour at 70%, 36 px), as in reel-022/023.
export const Src: React.FC<{text: string; top?: number}> = ({text, top}) => {
  const t = useTheme();
  const css = `[data-fit="fine"]{color:${t.text} !important;font-weight:700 !important;opacity:.7;font-size:36px !important;line-height:1.2 !important}`;
  return (
    <>
      <style>{css}</style>
      <Fine text={text} top={top} />
    </>
  );
};

// A real photo band sliding up into an empty lower third (S01 second beat, auto-fix v3).
export const PhotoSlide: React.FC<{src: string; at: number; top: number; height?: number; label?: string}> = ({src, at, top, height = 250, label}) => {
  const f = useCurrentFrame();
  const t = useTheme();
  const k = ease((f - at) / 10);
  return (
    <div style={{position: 'absolute', left: 90, right: 150, top, height, opacity: k, transform: `translateY(${(1 - k) * 120}px)`, borderRadius: 24, overflow: 'hidden', boxShadow: '0 18px 40px rgba(0,0,0,.25)'}}>
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.05 + 0.05 * clamp((f - at) / 90)})`}} />
      {label ? <div style={{position: 'absolute', left: 16, bottom: 12, background: 'rgba(0,0,0,.72)', color: '#fff', fontFamily: t.body, fontWeight: 700, fontSize: 26, padding: '5px 12px', borderRadius: 10}}>{label}</div> : null}
    </div>
  );
};

// Zoom to `scale` around `origin` from frame `at` (6 f), hold `hold` frames (Infinity = stay), ease back (8 f).
export const PunchIn: React.FC<{at: number; hold: number; scale: number; origin: string; children: React.ReactNode}> = ({at, hold, scale, origin, children}) => {
  const f = useCurrentFrame();
  const k = f < at ? 0 : f < at + 6 ? (f - at) / 6 : f < at + 6 + hold ? 1 : Math.max(0, 1 - (f - at - 6 - hold) / 8);
  return <AbsoluteFill style={{transform: `scale(${1 + (scale - 1) * ease(k)})`, transformOrigin: origin}}>{children}</AbsoluteFill>;
};

// Hard switch inside one scene: `before` until frame `at`, then `after` (its clock restarts at 0).
export const Switch: React.FC<{at: number; before: React.ReactNode; after: React.ReactNode}> = ({at, before, after}) => {
  const f = useCurrentFrame();
  return (
    <>
      {f < at ? before : null}
      <Sequence from={at}>{after}</Sequence>
    </>
  );
};

// A label that pops at `at` (scale 0.6 → 1 in 6 frames). Negative `at` = already there.
const Pop: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at, children, style}) => {
  const f = useCurrentFrame();
  const k = ease((f - at) / 6);
  if (f < at) return null;
  return <div style={{...style, opacity: k, transform: `${style?.transform ?? ''} scale(${0.6 + 0.4 * k})`}}>{children}</div>;
};

export const Stamp: React.FC<{text: string; at: number; color?: Tone | string; size?: number; rotate?: number; style?: React.CSSProperties}> = ({text, at, color = 'bad', size = 84, rotate = -8, style}) => {
  const t = useTheme();
  const c = tone(t, color);
  return (
    <Pop at={at} style={{position: 'absolute', transform: `rotate(${rotate}deg)`, ...style}}>
      <div style={{border: `8px solid ${c}`, color: c, padding: '6px 26px', borderRadius: 14, fontFamily: t.display, fontWeight: 900,
        fontSize: size, letterSpacing: 2, background: `${t.panel}E6`, lineHeight: 1.05, whiteSpace: 'nowrap'}}>{text}</div>
    </Pop>
  );
};

// Generic blister strip, 10 pockets (2 × 5). Pockets are on screen from frame 0; capsules drop in from `capsulesAt`
// (one per 2 frames), the printed foil band slides in at `foilAt`. Negative = already done.
export const Strip: React.FC<{w?: number; capsulesAt?: number; foilAt?: number; packAt?: number; dim?: boolean}> = ({w = 900, capsulesAt = -100, foilAt = -100, packAt = -100, dim}) => {
  const t = useTheme();
  const f = useCurrentFrame();
  const h = w * 0.5;
  const pw = w * 0.15;
  const ph = h * 0.3;
  const shine = ease((f - packAt) / 8);
  const foil = ease((f - foilAt) / 8);
  const cols = 5;
  return (
    <div style={{position: 'relative', width: w, height: h, borderRadius: 26, background: 'linear-gradient(135deg,#E9ECF0 0%,#C9CED6 45%,#F4F6F8 60%,#BFC5CE 100%)',
      border: `4px solid ${t.line}`, boxShadow: '0 18px 40px rgba(0,0,0,.25)', overflow: 'hidden', filter: dim ? 'grayscale(.2)' : undefined}}>
      {/* perforation */}
      <div style={{position: 'absolute', left: w / 2 - 2, top: 0, bottom: h * 0.26, borderLeft: '4px dashed rgba(0,0,0,.25)'}} />
      {Array.from({length: 10}).map((_, i) => {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const x = w * 0.06 + c * (w * 0.88 / cols) + (w * 0.88 / cols - pw) / 2;
        const y = h * 0.07 + r * (ph + h * 0.06);
        const cap = ease((f - capsulesAt - i * 2) / 5);
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, width: pw, height: ph, borderRadius: ph / 2,
            background: `rgba(255,255,255,${0.35 + 0.35 * shine})`, border: '3px solid rgba(255,255,255,.95)', boxShadow: 'inset 0 -6px 12px rgba(0,0,0,.18), 0 4px 8px rgba(0,0,0,.15)'}}>
            <div style={{position: 'absolute', inset: '14% 10%', borderRadius: ph, overflow: 'hidden', display: 'flex', opacity: cap,
              transform: `translateY(${(1 - cap) * -ph}px)`}}>
              <div style={{flex: 1, background: t.accent}} />
              <div style={{flex: 1, background: '#F8F4EA'}} />
            </div>
          </div>
        );
      })}
      {/* printed foil band: generic text only */}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: h * 0.26, background: t.accent, opacity: foil,
        transform: `translateY(${(1 - foil) * h * 0.26}px)`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `0 ${w * 0.05}px`,
        color: t.onAccent, fontFamily: t.mono, fontWeight: 800, fontSize: w * 0.04, letterSpacing: 1}}>
        <span>TABLETS · 10 × 1</span><span>B.No ···· EXP ··/··</span>
      </div>
    </div>
  );
};

// S07: the kit, built on the strip as each machine is named.
export const KitBuild: React.FC<{packAt: number; capsAt: number; foilAt: number}> = ({packAt, capsAt, foilAt}) => {
  const t = useTheme();
  const f = useCurrentFrame();
  const steps = [
    {n: '1', text: 'Blister-packing machines', at: packAt},
    {n: '2', text: 'Capsule filling', at: capsAt},
    {n: '3', text: 'Printed foils', at: foilAt},
  ];
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 250, left: 70, right: 70, textAlign: 'center', fontFamily: t.mono, fontWeight: 800, fontSize: 34, color: t.text, letterSpacing: 2}}>
        FOUND AT THE NALAGARH UNIT
      </div>
      <div style={{position: 'absolute', top: 320, left: 90}}><Strip w={900} packAt={packAt} capsulesAt={capsAt} foilAt={foilAt} /></div>
      <div style={{position: 'absolute', top: 820, left: 90, right: 90, display: 'flex', flexDirection: 'column', gap: 22}}>
        {steps.map((s) => {
          const on = f >= s.at;
          return (
            <div key={s.n} style={{display: 'flex', alignItems: 'center', gap: 26, padding: '18px 28px', borderRadius: 18,
              border: `4px solid ${on ? t.accent : t.line}`, background: on ? t.panel : 'transparent', transform: `scale(${on ? 1 : 0.97})`}}>
              <div style={{width: 72, height: 72, borderRadius: 36, background: on ? t.accent : t.panel2, color: on ? t.onAccent : t.text,
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: t.display, fontWeight: 900, fontSize: 44}}>{s.n}</div>
              <div style={{fontFamily: t.display, fontWeight: 800, fontSize: 54, color: t.text}}>{s.text}</div>
              {on && <div style={{marginLeft: 'auto', fontSize: 52, color: t.good, fontWeight: 900}}>✓</div>}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// S01 header: the shock distance and the trail at full value on frame 0; the question stamp lands at `askAt`.
export const HookHead: React.FC<{askAt: number}> = ({askAt}) => {
  const t = useTheme();
  return (
    <div style={{position: 'absolute', top: 210, left: 50, right: 50, textAlign: 'center'}}>
      <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 160, lineHeight: 0.95, whiteSpace: 'nowrap', color: t.accent, letterSpacing: -4}}>1,000+ km</div>
      <div style={{fontFamily: t.display, fontWeight: 800, fontSize: 46, color: t.text, marginTop: 10, whiteSpace: 'nowrap'}}>Varanasi shop → fake-drug factory</div>
      <Pop at={askAt} style={{display: 'inline-block', marginTop: 22, padding: '10px 30px', borderRadius: 14, background: t.bad, color: '#fff',
        fontFamily: t.display, fontWeight: 900, fontSize: 62}}>Is your strip real?</Pop>
    </div>
  );
};

// S09: two identical strips. Which is real? The lookalike gets its tag when the brand is "borrowed".
export const TwinStrips: React.FC<{revealAt: number; priceAt: number}> = ({revealAt, priceAt}) => {
  const t = useTheme();
  const Row: React.FC<{label: string; sub: string; top: number; bad?: boolean}> = ({label, sub, top, bad}) => (
    <div style={{position: 'absolute', top, left: 60, right: 60}}>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 18, marginBottom: 14}}>
        <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 56, color: bad ? t.bad : t.good}}>{label}</div>
        <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 34, color: t.text}}>{sub}</div>
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: 26}}>
        <Strip w={700} />
        <Pop at={priceAt} style={{padding: '14px 20px', borderRadius: 14, border: `4px solid ${t.text}`, background: t.panel, fontFamily: t.display, fontWeight: 900, fontSize: 40, color: t.text, textAlign: 'center', lineHeight: 1.1}}>
          Normal<br />MRP
        </Pop>
      </div>
    </div>
  );
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 230, left: 60, right: 60, textAlign: 'center', fontFamily: t.display, fontWeight: 900, fontSize: 64, color: t.text}}>
        Same strip. Same price.
      </div>
      <Row label="GENUINE" sub="made by the brand" top={340} />
      <Row label="LOOKALIKE" sub="same strip, no brand behind it" top={800} bad />
      <Stamp text="BORROWED BRAND" at={revealAt} size={70} style={{top: 1000, left: 150}} />
    </AbsoluteFill>
  );
};
