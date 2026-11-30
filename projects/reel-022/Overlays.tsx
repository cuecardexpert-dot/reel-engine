import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Logo} from '../../templates/Logo';
import {useTheme} from '../../templates/theme';
import {Fine} from '../../templates/reelKit';

// One-off visuals for reel-022 (templates stay locked).

// Hook burn-in: full-brightness, pulsing "Up to ₹28 LOST / litre" above the pump and a small
// Indian Oil logo on the pump's grille, both visible from frame 0.
export const HookBurn: React.FC = () => {
  const f = useCurrentFrame();
  const t = useTheme();
  const pulse = 1 + 0.045 * Math.sin(f / 3.2);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', top: 1140, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div style={{
          transform: `scale(${pulse})`, background: t.bad, color: '#fff', fontFamily: t.display, fontWeight: 900,
          fontSize: 50, letterSpacing: 1, padding: '6px 26px', borderRadius: 14, boxShadow: `0 0 ${24 + 16 * Math.sin(f / 3.2)}px ${t.bad}`,
          whiteSpace: 'nowrap',
        }}>
          Up to ₹28 LOST / litre
        </div>
      </div>
      <div style={{position: 'absolute', top: 994, left: 170, width: 620, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18}}>
        <Logo name="Indian Oil" height={64} badge="always" />
      </div>
    </AbsoluteFill>
  );
};

// S13: how far each number fell since October (crude −19% vs diesel loss −4%), plus the reason.
export const DropBars: React.FC<{at: number; reasonAt: number; top?: number}> = ({at, reasonAt, top = 930}) => {
  const f = useCurrentFrame();
  const t = useTheme();
  const grow = (d: number) => Math.max(0, Math.min(1, (f - at - d) / 14));
  const rows = [
    {label: 'Crude price', pct: 19.2, text: '−19%', color: t.good, d: 0},
    {label: 'Diesel loss / litre', pct: 3.6, text: '−4%', color: t.bad, d: 8},
  ];
  const reason = Math.max(0, Math.min(1, (f - reasonAt) / 8));
  return (
    <div style={{position: 'absolute', top, left: 90, right: 90, fontFamily: t.body}}>
      <div style={{color: t.muted, fontSize: 26, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 18, fontFamily: t.kicker}}>Fall since October</div>
      {rows.map((r) => (
        <div key={r.label} style={{display: 'flex', alignItems: 'center', gap: 20, marginBottom: 18}}>
          <div style={{width: 300, color: t.text, fontSize: 32, fontWeight: 700}}>{r.label}</div>
          <div style={{flex: 1, height: 46, background: t.panel2, borderRadius: 10, overflow: 'hidden'}}>
            <div style={{width: `${(r.pct / 22) * 100 * grow(r.d)}%`, height: '100%', background: r.color}} />
          </div>
          <div style={{width: 110, textAlign: 'right', color: r.color, fontSize: 40, fontWeight: 800, fontFamily: t.display}}>{grow(r.d) > 0.5 ? r.text : ''}</div>
        </div>
      ))}
      <div style={{marginTop: 10, textAlign: 'center', opacity: reason, transform: `scale(${0.85 + 0.15 * reason})`}}>
        <span style={{background: t.bad, color: '#fff', fontWeight: 800, fontSize: 36, padding: '8px 22px', borderRadius: 12, letterSpacing: 1}}>WORLD DIESEL STAYED HIGH</span>
      </div>
    </div>
  );
};

// Source line at full contrast: same position/size as reelKit's Fine (30 px), but bold text colour
// instead of muted grey so it reads on a phone (critic v3). The style only lives while the scene is mounted.
export const Src: React.FC<{text: string; top?: number}> = ({text, top}) => {
  const t = useTheme();
  // v5 (critic v4): bigger again, text colour at 70% opacity.
  const css = `[data-fit="fine"]{color:${t.text} !important;font-weight:700 !important;opacity:.7;font-size:36px !important;line-height:1.2 !important}`;
  return (
    <>
      <style>{css}</style>
      <Fine text={text} top={top} />
    </>
  );
};

// S01 hook headline: the viewer's stake + the question, visible from frame 0 (critic v3).
export const HookHead: React.FC<{top?: number}> = ({top = 222}) => {
  const f = useCurrentFrame();
  const t = useTheme();
  return (
    <div style={{position: 'absolute', top, left: 70, right: 70, textAlign: 'center', fontFamily: t.display, fontWeight: 900, lineHeight: 1.08, letterSpacing: -0.5}}>
      <div style={{color: t.text, fontSize: 58}}>Your diesel: <span style={{color: t.accent}}>frozen.</span></div>
      <div style={{color: t.text, fontSize: 58}}>Who pays <span style={{color: t.bad, display: 'inline-block', transform: `scale(${1 + 0.04 * Math.sin(f / 3.2)})`}}>₹28/L?</span></div>
    </div>
  );
};

// Small horizontal bars that grow from `at` (fills the space under a big number).
export const MiniBars: React.FC<{at: number; top: number; title?: string; rows: {label: string; pct: number; text: string; color: string; d?: number}[]}> = ({at, top, title, rows}) => {
  const f = useCurrentFrame();
  const t = useTheme();
  const grow = (d = 0) => Math.max(0, Math.min(1, (f - at - d) / 12));
  const col = (c: string) => ((t as unknown as Record<string, string>)[c] ?? c);
  return (
    <div style={{position: 'absolute', top, left: 90, right: 90, fontFamily: t.body}}>
      {title ? <div style={{color: t.text, opacity: 0.85, fontSize: 26, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 16, fontFamily: t.kicker}}>{title}</div> : null}
      {rows.map((r) => (
        <div key={r.label} style={{display: 'flex', alignItems: 'center', gap: 20, marginBottom: 16}}>
          <div style={{width: 280, color: t.text, fontSize: 32, fontWeight: 700}}>{r.label}</div>
          <div style={{flex: 1, height: 48, background: t.panel2, borderRadius: 10, overflow: 'hidden'}}>
            <div style={{width: `${r.pct * 100 * grow(r.d)}%`, height: '100%', background: col(r.color), borderRadius: 10}} />
          </div>
          <div style={{width: 150, textAlign: 'right', color: col(r.color), fontSize: 38, fontWeight: 800, fontFamily: t.display, opacity: grow(r.d)}}>{r.text}</div>
        </div>
      ))}
    </div>
  );
};

// S13: crude vs diesel-loss card, both rows full contrast (replaces BeforeAfter, whose old row dims).
export const CrudeDieselCard: React.FC<{switchAt: number; top?: number}> = ({switchAt, top = 250}) => {
  const f = useCurrentFrame();
  const t = useTheme();
  const k = Math.max(0, Math.min(1, (f - switchAt) / 8));
  const panel = (border: string): React.CSSProperties => ({background: t.panel, border: `2px solid ${border}`, borderRadius: 18, padding: '24px 34px'});
  const label: React.CSSProperties = {color: t.text, fontSize: 28, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', fontFamily: t.kicker};
  return (
    <div style={{position: 'absolute', top, left: 80, right: 80, fontFamily: t.body}}>
      <div style={panel(t.good)}>
        <div style={label}>Crude · $ / barrel</div>
        <div style={{color: t.good, fontFamily: t.display, fontWeight: 900, fontSize: 84, lineHeight: 1.1}}>$120 → $97</div>
        <div style={{color: t.text, fontSize: 32, fontWeight: 600}}>Down about a fifth since October</div>
      </div>
      <div style={{textAlign: 'center', color: t.accent, fontSize: 54, lineHeight: 1.2}}>↓</div>
      <div style={{...panel(t.bad), opacity: k, transform: `translateY(${(1 - k) * 30}px)`}}>
        <div style={label}>Diesel loss · ₹ / litre</div>
        <div style={{color: t.bad, fontFamily: t.display, fontWeight: 900, fontSize: 84, lineHeight: 1.1}}>−₹28 → −₹27</div>
        <div style={{color: t.text, fontSize: 32, fontWeight: 600}}>Barely moved</div>
      </div>
    </div>
  );
};

// Quick punch-in: zooms to `scale` around `origin` from frame `at` (6 f), holds `hold` frames, eases back (8 f).
export const PunchIn: React.FC<{at: number; hold: number; scale: number; origin: string; children: React.ReactNode}> = ({at, hold, scale, origin, children}) => {
  const f = useCurrentFrame();
  const k = f < at ? 0 : f < at + 6 ? (f - at) / 6 : f < at + 6 + hold ? 1 : Math.max(0, 1 - (f - at - 6 - hold) / 8);
  const e = 1 - Math.pow(1 - k, 3);
  return <AbsoluteFill style={{transform: `scale(${1 + (scale - 1) * e})`, transformOrigin: origin}}>{children}</AbsoluteFill>;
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

// v6 (critic v5): May diesel step chart with only two price labels (₹87.67 start, ₹95.20 end); the
// in-between hikes are unlabeled dots. ~85% width, centred vertically above the caption line.
type MayStep = {price: number; x: number; at: number};
export const MayStepChart: React.FC<{steps: MayStep[]; badgeAt?: number}> = ({steps, badgeAt}) => {
  const f = useCurrentFrame();
  const t = useTheme();
  const Y = (p: number) => 1150 - ((p - 86) / 11) * 560;
  const k = (at: number, d = 8) => Math.max(0, Math.min(1, (f - at) / d));
  const last = steps[steps.length - 1];
  const prev = steps[steps.length - 2];
  const first = steps[0];
  // Segment i → i+1: flat at price i, then the jump; it draws as point i+1 arrives.
  const segs = steps.slice(1).map((s, i) => {
    const a = steps[i];
    const p = k(s.at);
    if (p <= 0) return null;
    const x = a.x + (s.x - a.x) * p;
    return <path key={i} d={`M${a.x} ${Y(a.price)} H${x}${p >= 1 ? ` V${Y(s.price)}` : ''}`} fill="none" stroke={t.bad} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />;
  });
  const end = k(last.at);
  const tagX = prev.x + (last.x - prev.x) * end;
  const tagIn = k(prev.at, 6);
  const badge = badgeAt === undefined ? 0 : k(badgeAt, 6);
  return (
    <AbsoluteFill style={{fontFamily: t.body}}>
      <div style={{position: 'absolute', top: 330, left: 81, right: 81}}>
        <div style={{color: t.muted, fontFamily: t.kicker, fontSize: 30, letterSpacing: 4, textTransform: 'uppercase'}}>Diesel in Delhi · ₹ per litre</div>
        <div style={{color: t.text, fontFamily: t.display, fontWeight: 800, fontSize: 68, lineHeight: 1.1, marginTop: 8}}>Four hikes, then nothing</div>
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <line x1={150} x2={1000} y1={1160} y2={1160} stroke={t.muted} strokeWidth={2} opacity={0.4} />
        {segs}
        {steps.map((s, i) => {
          const p = k(s.at, 6);
          return p > 0 ? <circle key={i} cx={s.x} cy={Y(s.price)} r={(i === 0 || s === last ? 15 : 11) * p} fill={i === 0 ? t.text : t.bad} /> : null;
        })}
      </svg>
      <div style={{position: 'absolute', left: first.x - 100, width: 200, top: Y(first.price) - 120, textAlign: 'center', opacity: k(first.at, 6)}}>
        <span style={{display: 'inline-block', background: t.panel, border: `3px solid ${t.text}`, borderRadius: 14, padding: '10px 20px', color: t.text, fontFamily: t.display, fontWeight: 900, fontSize: 50}}>₹87.67</span>
      </div>
      <div style={{position: 'absolute', right: 1080 - Math.min(tagX + 140, 1000), top: Y(last.price) - 150, opacity: tagIn, transform: `rotate(-3deg) scale(${0.7 + 0.3 * tagIn})`, transformOrigin: '100% 100%'}}>
        <span style={{display: 'inline-block', background: t.bad, borderRadius: 16, padding: '14px 28px', color: '#fff', fontFamily: t.display, fontWeight: 900, fontSize: 72, boxShadow: t.glow ? `0 0 34px ${t.bad}88` : undefined}}>₹95.20</span>
      </div>
      <div style={{position: 'absolute', top: 1185, left: first.x - 100, width: 200, textAlign: 'center', color: t.text, fontSize: 32, fontWeight: 700}}>14 May</div>
      <div style={{position: 'absolute', top: 1185, right: 80, color: t.text, fontSize: 32, fontWeight: 700, opacity: Math.max(0.5, end)}}>Nov</div>
      {badge > 0 ? (
        <div style={{position: 'absolute', top: 850, left: 640, right: 80, textAlign: 'center', opacity: badge, transform: `rotate(-4deg) scale(${1.25 - 0.25 * badge})`}}>
          <span style={{display: 'inline-block', border: `4px solid ${t.bad}`, color: t.bad, borderRadius: 12, padding: '10px 18px', fontFamily: t.display, fontWeight: 900, fontSize: 46, lineHeight: 1.1}}>FROZEN<br />SINCE 25 MAY</span>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// v6 (critic v5): S13 split into two full-screen beats, each one hero card centred above the caption.
export const BigCard: React.FC<{kicker: string; value: string; sub: string; tone: 'good' | 'bad'; stamp?: {text: string; at: number}}> = ({kicker, value, sub, tone, stamp}) => {
  const f = useCurrentFrame();
  const t = useTheme();
  const c = tone === 'good' ? t.good : t.bad;
  const s = stamp ? Math.max(0, Math.min(1, (f - stamp.at) / 6)) : 0;
  return (
    <AbsoluteFill style={{fontFamily: t.body}}>
      <div style={{position: 'absolute', top: 600, left: 60, right: 60, background: t.panel, border: `3px solid ${c}`, borderRadius: 24, padding: '48px 40px', textAlign: 'center'}}>
        <div style={{color: t.text, fontFamily: t.kicker, fontSize: 34, fontWeight: 700, letterSpacing: 3, textTransform: 'uppercase'}}>{kicker}</div>
        <div style={{color: c, fontFamily: t.display, fontWeight: 900, fontSize: 138, lineHeight: 1.15, marginTop: 18, whiteSpace: 'nowrap'}}>{value}</div>
        <div style={{color: t.text, fontSize: 44, fontWeight: 700, marginTop: 14}}>{sub}</div>
      </div>
      {stamp && s > 0 ? (
        <div style={{position: 'absolute', top: 1110, left: 0, right: 0, textAlign: 'center', opacity: s, transform: `rotate(-3deg) scale(${1.3 - 0.3 * s})`}}>
          <span style={{background: t.bad, color: '#fff', fontFamily: t.display, fontWeight: 900, fontSize: 52, padding: '12px 30px', borderRadius: 14, letterSpacing: 1}}>{stamp.text}</span>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
