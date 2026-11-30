import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {useTheme, type Tone} from '../../templates/theme';
import {Fine} from '../../templates/reelKit';

// One-off visuals for reel-025 (templates stay locked). Src / PhotoSlide / Stamp follow reel-024's versions.

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => 1 - Math.pow(1 - clamp(v), 3);
const tone = (t: ReturnType<typeof useTheme>, c?: Tone | string) =>
  !c ? t.text : c in t ? ((t as unknown as Record<string, string>)[c] ?? c) : c;

// Source line at full contrast (bold, text colour at 70%, 36 px).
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

// A real photo band sliding up into an empty lower third (hook second beat).
export const PhotoSlide: React.FC<{src: string; at: number; top: number; height?: number; label?: string}> = ({src, at, top, height = 250, label}) => {
  const f = useCurrentFrame();
  const t = useTheme();
  const k = ease((f - at) / 10);
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top, height, opacity: k, transform: `translateY(${(1 - k) * 120}px)`, borderRadius: 24, overflow: 'hidden', boxShadow: '0 18px 40px rgba(0,0,0,.25)'}}>
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.05 + 0.05 * clamp((f - at) / 90)})`}} />
      {label ? <div style={{position: 'absolute', left: 16, bottom: 12, background: 'rgba(0,0,0,.72)', color: '#fff', fontFamily: t.body, fontWeight: 700, fontSize: 26, padding: '5px 12px', borderRadius: 10}}>{label}</div> : null}
    </div>
  );
};

// Zoom to `scale` around `origin` from frame `at` (8 f) and stay.
export const PunchIn: React.FC<{at: number; scale: number; origin?: string; children: React.ReactNode}> = ({at, scale, origin = '50% 40%', children}) => {
  const f = useCurrentFrame();
  const k = ease((f - at) / 8);
  return <AbsoluteFill style={{transform: `scale(${1 + (scale - 1) * k})`, transformOrigin: origin}}>{children}</AbsoluteFill>;
};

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

// S05 second beat: the verbatim PTI quote under the headline, filling the lower half.
export const QuoteStrip: React.FC<{quote: string; who: string; src: string; at: number; top: number; right?: number}> = ({quote, who, src, at, top, right = 70}) => {
  const t = useTheme();
  return (
    <Pop at={at} style={{position: 'absolute', top, left: 70, right, padding: '30px 36px', borderRadius: 22, background: t.panel,
      borderLeft: `14px solid ${t.bad}`, boxShadow: '0 18px 40px rgba(0,0,0,.18)'}}>
      <div style={{fontFamily: t.display, fontWeight: 800, fontSize: 50, lineHeight: 1.15, color: t.text}}>“{quote}”</div>
      <div style={{fontFamily: t.body, fontWeight: 800, fontSize: 34, color: t.text, marginTop: 18}}>{who}</div>
      <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 28, color: t.text, opacity: 0.7, marginTop: 6}}>{src}</div>
    </Pop>
  );
};

// S11: what to watch, as two big dated cards filling the band above the face.
export const WatchCards: React.FC<{title: string; items: {date: string; label: string; sub: string; at: number; hot?: boolean}[]}> = ({title, items}) => {
  const t = useTheme();
  return (
    <AbsoluteFill style={{padding: '230px 60px 0', display: 'flex', flexDirection: 'column', gap: 26}}>
      <div style={{fontFamily: t.mono, fontWeight: 800, fontSize: 40, letterSpacing: 3, color: t.text, textAlign: 'center'}}>{title}</div>
      {items.map((it) => (
        <Pop key={it.label} at={it.at} style={{display: 'flex', alignItems: 'center', gap: 30, padding: '26px 32px', borderRadius: 22,
          background: it.hot ? t.bad : t.panel, border: `5px solid ${it.hot ? t.bad : t.text}`}}>
          <div style={{minWidth: 210, fontFamily: t.display, fontWeight: 900, fontSize: 52, color: it.hot ? '#fff' : t.bad, lineHeight: 1}}>{it.date}</div>
          <div>
            <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 60, color: it.hot ? '#fff' : t.text, lineHeight: 1}}>{it.label}</div>
            <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 34, color: it.hot ? '#fff' : t.text, opacity: 0.85, marginTop: 8}}>{it.sub}</div>
          </div>
        </Pop>
      ))}
    </AbsoluteFill>
  );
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

// S02 second beat: three loss quarters in a row. Only this quarter carries a number (earlier quarters' bases differ across reports).
export const LossStreak: React.FC<{quarters: {label: string; sub: string; value?: string}[]; at: number}> = ({quarters, at}) => {
  const t = useTheme();
  return (
    <AbsoluteFill style={{padding: '250px 60px 0', display: 'flex', flexDirection: 'column', gap: 26}}>
      <div style={{fontFamily: t.mono, fontWeight: 800, fontSize: 40, letterSpacing: 3, color: t.text, textAlign: 'center'}}>INDIGO · NET RESULT</div>
      {quarters.map((q, i) => {
        const last = i === quarters.length - 1;
        return (
          <Pop key={q.label} at={at + i * 4} style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '30px 36px', borderRadius: 22,
            background: last ? t.bad : t.panel, border: `6px solid ${t.bad}`, minHeight: 210}}>
            <div>
              <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 66, color: last ? '#fff' : t.text, lineHeight: 1}}>{q.label}</div>
              <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 34, color: last ? '#fff' : t.text, opacity: 0.85, marginTop: 8}}>{q.sub}</div>
            </div>
            <div style={{fontFamily: t.display, fontWeight: 900, fontSize: last ? 84 : 70, color: last ? '#fff' : t.bad}}>{q.value ?? 'LOSS'}</div>
          </Pop>
        );
      })}
    </AbsoluteFill>
  );
};

// S10: share of the fuel-cost rise passed on to fares, as one big bar (fits the split's top half; Gauge overflows it).
export const RecoveredBar: React.FC<{title: string; pct: number; label: string; rest: string; note: string; at: number}> = ({title, pct, label, rest, note, at}) => {
  const t = useTheme();
  const f = useCurrentFrame();
  const k = 0.7 + 0.3 * ease((f - at) / 12);
  return (
    <AbsoluteFill style={{padding: '240px 60px 0'}}>
      <div style={{fontFamily: t.mono, fontWeight: 800, fontSize: 38, letterSpacing: 2, color: t.text, textAlign: 'center'}}>{title}</div>
      <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 190, lineHeight: 1, color: t.accent, textAlign: 'center', marginTop: 16}}>{label}</div>
      <div style={{position: 'relative', height: 120, marginTop: 26, borderRadius: 20, overflow: 'hidden', border: `5px solid ${t.text}`,
        background: `repeating-linear-gradient(135deg, ${t.bad}33 0 18px, transparent 18px 36px)`}}>
        <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${pct * k}%`, background: t.accent}} />
        <div style={{position: 'absolute', right: 24, top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontFamily: t.display, fontWeight: 900, fontSize: 44, color: t.bad}}>{rest}</div>
      </div>
      <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 32, color: t.text, opacity: 0.8, textAlign: 'center', marginTop: 16}}>{note}</div>
    </AbsoluteFill>
  );
};

// v2 · S01: the on-screen question, a full-width red bar (lands on "Why").
export const QuestionBar: React.FC<{text: string; at: number; top: number}> = ({text, at, top}) => {
  const t = useTheme();
  return (
    <Pop at={at} style={{position: 'absolute', top, left: 70, right: 70, padding: '14px 24px', borderRadius: 18, background: t.bad,
      color: '#fff', fontFamily: t.display, fontWeight: 900, fontSize: 64, lineHeight: 1.05, textAlign: 'center'}}>{text}</Pop>
  );
};

// v2 · S06: fuel bill counts up, then a year-ago vs now bar pair with +67% (beat at ~3 s).
export const FuelJump: React.FC<{from: number; to: number; prev: string; now: string; prevLabel: string; nowLabel: string; pct: string; barAt: number; top: number}> =
  ({from, to, prev, now, prevLabel, nowLabel, pct, barAt, top}) => {
  const t = useTheme();
  const f = useCurrentFrame();
  const v = Math.round(from + (to - from) * ease((f + 6) / 26));
  const k = ease((f - barAt) / 12);
  const row = (label: string, value: string, w: number, c: string) => (
    <div style={{marginTop: 18}}>
      <div style={{fontFamily: t.body, fontWeight: 800, fontSize: 34, color: '#fff'}}>{label}</div>
      <div style={{display: 'flex', alignItems: 'center', gap: 18, marginTop: 6}}>
        <div style={{height: 74, width: `${w * k * 70}%`, background: c, borderRadius: 12}} />
        <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 52, color: '#fff', opacity: k}}>{value}</div>
      </div>
    </div>
  );
  return (
    <div style={{position: 'absolute', top, left: 60, right: 60, padding: '26px 34px 34px', borderRadius: 26, background: 'rgba(10,10,12,.78)'}}>
      <div style={{fontFamily: t.mono, fontWeight: 800, fontSize: 34, letterSpacing: 2, color: '#fff', opacity: 0.85}}>INDIGO FUEL BILL · JUL–SEP</div>
      <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 150, lineHeight: 1, color: t.bad, marginTop: 8}}>₹{v.toLocaleString('en-IN')} Cr</div>
      {f >= barAt ? (
        <>
          {row(prevLabel, prev, 0.6, '#9a9a9a')}
          {row(nowLabel, now, 1, t.bad)}
          <div style={{position: 'absolute', right: 30, top: 230, transform: `rotate(-6deg) scale(${0.6 + 0.4 * k})`, opacity: k, background: t.bad, color: '#fff',
            fontFamily: t.display, fontWeight: 900, fontSize: 92, padding: '4px 22px', borderRadius: 14, border: '6px solid #fff'}}>{pct}</div>
        </>
      ) : null}
    </div>
  );
};

// v2 · S08: reported loss vs loss without currency losses; at `gapAt` a ghost of the full loss and a red bracket mark the gap.
export const LossBridge: React.FC<{title: string; big: number; small: number; bigLabel: string; smallLabel: string; gapLabel: string; gapSub: string; gapAt: number}> =
  ({title, big, small, bigLabel, smallLabel, gapLabel, gapSub, gapAt}) => {
  const t = useTheme();
  const f = useCurrentFrame();
  const base = 1180;
  const hb = 720;
  const hs = (hb * small) / big;
  const g = ease((f - gapAt) / 12);
  const bar = (x: number, h: number, c: string, value: string, label: string) => (
    <>
      <div style={{position: 'absolute', left: x, width: 300, top: base - h, height: h, background: c, borderRadius: '14px 14px 0 0'}} />
      <div style={{position: 'absolute', left: x, width: 300, top: base - h - 90, textAlign: 'center', fontFamily: t.display, fontWeight: 900, fontSize: 76, color: c}}>{value}</div>
      <div style={{position: 'absolute', left: x - 20, width: 340, top: base + 14, textAlign: 'center', fontFamily: t.body, fontWeight: 800, fontSize: 36, color: t.text}}>{label}</div>
    </>
  );
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 240, left: 60, right: 60, textAlign: 'center', fontFamily: t.mono, fontWeight: 800, fontSize: 38, letterSpacing: 2, color: t.text}}>{title}</div>
      <div style={{position: 'absolute', left: 80, right: 80, top: base, height: 6, background: t.text}} />
      {bar(110, hb, t.bad, `₹${big.toLocaleString('en-IN')}`, bigLabel)}
      {bar(560, hs, t.accent, `₹${small.toLocaleString('en-IN')}`, smallLabel)}
      {f >= gapAt ? (
        <>
          <div style={{position: 'absolute', left: 560, width: 300, top: base - hb, height: (hb - hs) * g, border: `6px dashed ${t.bad}`, borderBottom: 'none',
            background: `repeating-linear-gradient(135deg, ${t.bad}33 0 18px, transparent 18px 36px)`, borderRadius: '14px 14px 0 0', boxSizing: 'border-box'}} />
          <div style={{position: 'absolute', left: 880, width: 40, top: base - hb, height: (hb - hs - 90) * g, borderTop: `8px solid ${t.bad}`, borderRight: `8px solid ${t.bad}`, borderBottom: `8px solid ${t.bad}`, boxSizing: 'border-box'}} />
          <div style={{position: 'absolute', left: 540, width: 340, top: base - hb + (hb - hs) / 2 - 90, opacity: g, textAlign: 'center'}}>
            <div style={{display: 'inline-block', background: t.bad, color: '#fff', fontFamily: t.display, fontWeight: 900, fontSize: 64, padding: '6px 18px', borderRadius: 12}}>{gapLabel}</div>
            <div style={{fontFamily: t.body, fontWeight: 900, fontSize: 38, color: t.bad, marginTop: 10, background: `${t.panel}E6`, borderRadius: 10, padding: '2px 8px', display: 'inline-block'}}>{gapSub}</div>
          </div>
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// v2 · S09: the lease mechanism as a $ → ₹ flow over the plane photo; each card lands on its word, arrows draw in between.
export const FxFlow: React.FC<{top: number; items: {icon: string; label: string; sub: string; at: number; hot?: boolean}[]}> = ({top, items}) => {
  const t = useTheme();
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', top, left: 70, right: 70, display: 'flex', flexDirection: 'column', alignItems: 'stretch'}}>
      {items.map((it, i) => {
        // Cards sit ghosted from the cut (frame never empty) and light up on their word.
        const on = f >= it.at;
        const hot = !!it.hot && on;
        return (
          <React.Fragment key={it.label}>
            {i > 0 ? (
              <div style={{height: 76, display: 'flex', justifyContent: 'center'}}>
                <div style={{width: 14, height: 50 * ease((f - it.at + 8) / 8), background: '#fff', borderRadius: 7, position: 'relative', boxShadow: '0 4px 12px rgba(0,0,0,.4)'}}>
                  {f >= it.at - 2 ? <div style={{position: 'absolute', left: -16, bottom: -22, width: 0, height: 0, borderLeft: '23px solid transparent', borderRight: '23px solid transparent', borderTop: '26px solid #fff'}} /> : null}
                </div>
              </div>
            ) : null}
            <div style={{display: 'flex', alignItems: 'center', gap: 28, padding: '22px 30px', borderRadius: 22, opacity: on ? 1 : 0.4,
              transform: `scale(${on ? 0.92 + 0.08 * ease((f - it.at) / 6) : 0.96})`,
              background: hot ? t.bad : `${t.panel}F2`, border: `5px solid ${hot ? '#fff' : t.text}`, boxShadow: '0 18px 40px rgba(0,0,0,.3)'}}>
              <div style={{width: 110, height: 110, borderRadius: 55, background: hot ? '#fff' : t.bad, color: hot ? t.bad : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: t.display, fontWeight: 900, fontSize: 70, flexShrink: 0}}>{it.icon}</div>
              <div>
                <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 62, color: hot ? '#fff' : t.text, lineHeight: 1}}>{it.label}</div>
                <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 36, color: hot ? '#fff' : t.text, opacity: 0.85, marginTop: 8}}>{it.sub}</div>
              </div>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

// S09 (v1): two dollar-linked cost tags on the plane photo, each with a $ badge, landing as they are named.
export const DollarTags: React.FC<{items: {label: string; sub: string; at: number}[]; top: number}> = ({items, top}) => {
  const t = useTheme();
  return (
    <div style={{position: 'absolute', top, left: 70, right: 70, display: 'flex', flexDirection: 'column', gap: 26}}>
      {items.map((it) => (
        <Pop key={it.label} at={it.at} style={{display: 'flex', alignItems: 'center', gap: 28, padding: '22px 30px', borderRadius: 22,
          background: `${t.panel}F2`, border: `5px solid ${t.text}`, boxShadow: '0 18px 40px rgba(0,0,0,.3)'}}>
          <div style={{width: 110, height: 110, borderRadius: 55, background: t.bad, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: t.display, fontWeight: 900, fontSize: 76}}>$</div>
          <div>
            <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 64, color: t.text, lineHeight: 1}}>{it.label}</div>
            <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 36, color: t.text, opacity: 0.8, marginTop: 8}}>{it.sub}</div>
          </div>
        </Pop>
      ))}
    </div>
  );
};
