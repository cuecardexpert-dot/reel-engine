import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {useTheme, type Tone} from '../../templates/theme';
import {Fine} from '../../templates/reelKit';

// One-off visuals for reel-028 (templates stay locked). Src / SwapAt / Pop / Stamp follow reel-027.

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => 1 - Math.pow(1 - clamp(v), 3);
const tone = (t: ReturnType<typeof useTheme>, c?: Tone | string) =>
  !c ? t.text : c in t ? ((t as unknown as Record<string, string>)[c] ?? c) : c;

export const Src: React.FC<{text: string; top?: number}> = ({text, top}) => {
  const t = useTheme();
  const css = `[data-fit="fine"]{color:${t.text} !important;font-weight:700 !important;opacity:.75;font-size:30px !important;line-height:1.2 !important}`;
  return (
    <>
      <style>{css}</style>
      <Fine text={text} top={top} />
    </>
  );
};

export const SwapAt: React.FC<{at: number; a: React.ReactNode; b: React.ReactNode}> = ({at, a, b}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill>{f < at ? a : b}</AbsoluteFill>;
};

export const Pop: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at, children, style}) => {
  const f = useCurrentFrame();
  const k = ease((f - at) / 6);
  if (f < at) return null;
  return <div style={{...style, opacity: k, transform: `${style?.transform ?? ''} scale(${0.6 + 0.4 * k})`}}>{children}</div>;
};

const Pill: React.FC<{text: string; color: string; size?: number}> = ({text, color, size = 34}) => {
  const t = useTheme();
  return (
    <div style={{alignSelf: 'center', fontFamily: t.mono, fontWeight: 800, fontSize: size, letterSpacing: 2, color, textAlign: 'center', lineHeight: 1.2}}>{text}</div>
  );
};

// S01 hook, complete at frame 0: the price huge, the question under it, the IV bag photo below (never over the number).
// Punch-in at `zoomAt`; the verdict bar lands at `stampAt` (on "No").
export const HookDrip: React.FC<{zoomAt: number; stampAt: number}> = ({zoomAt, stampAt}) => {
  const t = useTheme();
  const f = useCurrentFrame();
  const z = ease((f - zoomAt) / 8);
  const v = ease((f - stampAt) / 6);
  return (
    <AbsoluteFill style={{padding: '230px 60px 0', display: 'flex', flexDirection: 'column', gap: 22}}>
      <Pill text="ONE NAD+ DRIP · ONE BENGALURU CLINIC" color={t.accent} />
      <div style={{textAlign: 'center', fontFamily: t.display, fontWeight: 800, fontSize: 215, lineHeight: 0.95, color: t.text,
        letterSpacing: -5, transform: `scale(${1 + 0.05 * z})`}}>₹40,000</div>
      <div style={{textAlign: 'center', fontFamily: t.body, fontWeight: 800, fontSize: 34, color: t.muted}}>+ tax · as reported, Open Magazine, Aug 2026</div>
      <div style={{position: 'relative', height: 440, borderRadius: 22, overflow: 'hidden', border: `3px solid ${t.line}`}}>
        <Img src={staticFile('photos/iv-bags.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%',
          transform: `scale(${1.05 + 0.04 * (f / 90)})`}} />
      </div>
      <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 28, color: t.muted, textAlign: 'left'}}>Representative photo · IV bags · NIAID / Wikimedia, CC BY 2.0</div>
      <div style={{height: 150, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22,
        background: v > 0 ? t.bad : t.panel, border: `4px solid ${v > 0 ? t.bad : t.accent}`}}>
        <div style={{fontFamily: t.display, fontWeight: 800, fontSize: 62, color: v > 0 ? '#fff' : t.accent, lineHeight: 1.05, textAlign: 'center'}}>
          {v > 0 ? 'NO TRIAL SAYS SO' : 'Slows your ageing?'}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// S04 beat 2: the review's 113 studies split 80 rodent / 33 human, then the verdict in its own words.
export const StudyVerdict: React.FC<{at: number}> = ({at}) => {
  const t = useTheme();
  const f = useCurrentFrame();
  const g = ease((f + 8) / 10);
  const v = ease((f - at) / 6);
  return (
    <AbsoluteFill style={{padding: '236px 60px 0', display: 'flex', flexDirection: 'column', gap: 30}}>
      <Pill text="2026 SYSTEMATIC REVIEW · NAD+ ANTI-AGEING" color={t.accent} />
      <div style={{textAlign: 'center', fontFamily: t.display, fontWeight: 800, fontSize: 210, color: t.text, lineHeight: 0.95}}>113 studies</div>
      <div style={{display: 'flex', height: 200, borderRadius: 18, overflow: 'hidden'}}>
        <div style={{width: `${(80 / 113) * 100 * g}%`, background: t.bad, display: 'flex', alignItems: 'center', paddingLeft: 26,
          fontFamily: t.display, fontWeight: 800, fontSize: 60, color: '#fff', whiteSpace: 'nowrap'}}>80 rodents</div>
        <div style={{flex: 1, background: t.blue, display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: t.display, fontWeight: 800, fontSize: 48, color: '#0A0F1A', whiteSpace: 'nowrap'}}>33 human</div>
      </div>
      <div style={{background: v > 0 ? t.accent : t.panel, border: `5px solid ${t.accent}`, borderRadius: 20, padding: '28px 30px', minHeight: 230,
        transform: `scale(${1 + 0.04 * v * (1 - v)})`}}>
        <div style={{fontFamily: t.mono, fontWeight: 800, fontSize: 34, color: v > 0 ? t.onAccent : t.accent, letterSpacing: 2}}>THE VERDICT</div>
        <div style={{fontFamily: t.display, fontWeight: 800, fontSize: 92, color: v > 0 ? t.onAccent : t.muted, lineHeight: 1.05, marginTop: 8}}>
          {v > 0 ? '“inconclusive”' : 'benefits for ageing?'}</div>
      </div>
      <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 30, color: t.text, opacity: 0.8}}>Ageing Research Reviews, 2026, via Science-Based Medicine</div>
    </AbsoluteFill>
  );
};

// S06 (split top): the membership bill, then the same bill repeating month after month.
export const MonthlyBill: React.FC<{at: number}> = ({at}) => {
  const t = useTheme();
  const months = ['JAN', 'FEB', 'MAR', 'APR'];
  return (
    <AbsoluteFill style={{padding: '236px 60px 0', display: 'flex', flexDirection: 'column', gap: 20}}>
      <Pill text="THE WELLNESS CO · MEMBERSHIP" color={t.accent} />
      <div style={{textAlign: 'center', fontFamily: t.display, fontWeight: 800, fontSize: 160, color: t.text, lineHeight: 0.95}}>
        ≈₹1 lakh<span style={{fontSize: 70, color: t.accent}}> /month</span></div>
      <div style={{textAlign: 'center', fontFamily: t.body, fontWeight: 800, fontSize: 36, color: t.text}}>a set number of IV drips included</div>
      <div style={{display: 'flex', gap: 14, justifyContent: 'center', marginTop: 8}}>
        {months.map((m, i) => (
          <Pop key={m} at={at + i * 3} style={{width: 220, padding: '14px 0', borderRadius: 14, background: t.bad, textAlign: 'center'}}>
            <div style={{fontFamily: t.mono, fontWeight: 800, fontSize: 44, color: '#fff'}}>{m}</div>
            <div style={{fontFamily: t.display, fontWeight: 800, fontSize: 56, color: '#fff'}}>₹1L</div>
          </Pop>
        ))}
      </div>
      <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 28, color: t.text, opacity: 0.8, textAlign: 'center'}}>Company figure, as reported by Open Magazine, Aug 2026</div>
    </AbsoluteFill>
  );
};

// S10: what to watch, three big dated cards filling the band; the open one lands at `at`.
export const WatchCards: React.FC<{at: number}> = ({at}) => {
  const t = useTheme();
  const card = (date: string, title: string, sub: string, a: number, hot?: boolean) => (
    <Pop key={date} at={a} style={{display: 'flex', alignItems: 'center', gap: 28, padding: '62px 30px', borderRadius: 22,
      background: hot ? t.bad : t.panel, border: `5px solid ${hot ? t.bad : t.line}`}}>
      <div style={{minWidth: 230, fontFamily: t.display, fontWeight: 800, fontSize: 60, color: hot ? '#fff' : t.accent, lineHeight: 1}}>{date}</div>
      <div style={{flex: 1}}>
        <div style={{fontFamily: t.display, fontWeight: 800, fontSize: 52, color: hot ? '#fff' : t.text, lineHeight: 1.05}}>{title}</div>
        <div style={{fontFamily: t.body, fontWeight: 800, fontSize: 32, color: hot ? '#fff' : t.muted, marginTop: 8}}>{sub}</div>
      </div>
    </Pop>
  );
  return (
    <AbsoluteFill style={{padding: '236px 60px 0', display: 'flex', flexDirection: 'column', gap: 24}}>
      <Pill text="WHAT TO WATCH" color={t.accent} size={40} />
      {card('May 2026', 'CDSCO: no injected cosmetics', 'glutathione named (per a dermatologist)', -8)}
      {card('Now', 'NAD+ drips still sold', 'as "wellness", not beauty', -8)}
      {card('Next?', 'CDSCO names NAD+?', 'no date announced', at, true)}
    </AbsoluteFill>
  );
};

// S04 beat 1: the lab-mouse photo full-bleed, complete on frame 0 (slow push-in), question + label in a band above it.
export const RodentPhoto: React.FC = () => {
  const t = useTheme();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{padding: '236px 60px 0', display: 'flex', flexDirection: 'column', gap: 22}}>
      <div style={{textAlign: 'center', fontFamily: t.display, fontWeight: 800, fontSize: 120, color: t.accent, lineHeight: 1}}>The evidence?</div>
      <div style={{height: 700, borderRadius: 22, overflow: 'hidden', border: `3px solid ${t.line}`}}>
        <Img src={staticFile('photos/lab-mouse.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '40% 50%',
          transform: `scale(${1.04 + 0.05 * (f / 90)})`}} />
      </div>
      <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 28, color: t.muted}}>Representative photo · lab mouse · Rama / Wikimedia Commons, CC BY-SA 2.0 fr</div>
    </AbsoluteFill>
  );
};

// Host overlay chip (top third, off the face): a short word on a solid chip, pops in at `at`.
export const HostTag: React.FC<{text: string; at: number; color?: Tone | string}> = ({text, at, color = 'accent'}) => {
  const t = useTheme();
  const c = tone(t, color);
  return (
    <AbsoluteFill style={{alignItems: 'center'}}>
      <Pop at={at} style={{position: 'absolute', top: 250, background: c, color: c === t.accent ? t.onAccent : '#fff', borderRadius: 16,
        padding: '14px 40px 18px', fontFamily: t.display, fontWeight: 800, fontSize: 96, lineHeight: 1.1, whiteSpace: 'nowrap'}}>{text}</Pop>
    </AbsoluteFill>
  );
};

// S08 (split top): the one drip the advisory names (per the dermatologist), with a NAMED tag beside it.
export const NamedDrip: React.FC<{revealAt: number; docAt: number; at: number}> = ({revealAt, docAt, at}) => {
  const t = useTheme();
  const f = useCurrentFrame();
  const shown = f >= revealAt;
  return (
    <AbsoluteFill style={{padding: '236px 60px 0', display: 'flex', flexDirection: 'column', gap: 22}}>
      <Pill text="CDSCO ADVISORY · MAY 2026 · THE DRIP IT NAMES" color={t.accent} size={32} />
      <div style={{background: t.panel, border: `5px solid ${shown ? t.bad : t.line}`, borderRadius: 22, padding: '30px 34px'}}>
        <div style={{fontFamily: t.display, fontWeight: 800, fontSize: 104, color: shown ? t.text : t.muted, lineHeight: 1}}>{shown ? 'Glutathione' : 'Which drip?'}</div>
        <div style={{fontFamily: t.body, fontWeight: 800, fontSize: 42, color: t.muted, marginTop: 8}}>{shown ? 'injected for “skin glow”' : 'the one the notice names'}</div>
      </div>
      <div style={{height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Pop at={at} style={{background: t.bad, color: '#fff', borderRadius: 14, padding: '6px 30px', fontFamily: t.display, fontWeight: 800, fontSize: 72}}>NAMED ✓</Pop>
      </div>
      <Pop at={docAt} style={{display: 'flex', alignItems: 'center', gap: 22, background: t.panel2, borderRadius: 18, padding: '18px 24px'}}>
        <div style={{width: 96, height: 96, borderRadius: 48, background: t.accent, color: t.onAccent, display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: t.display, fontWeight: 800, fontSize: 42}}>DB</div>
        <div>
          <div style={{fontFamily: t.display, fontWeight: 800, fontSize: 52, color: t.text, lineHeight: 1}}>Dr Deepali Bhardwaj</div>
          <div style={{fontFamily: t.body, fontWeight: 800, fontSize: 32, color: t.muted, marginTop: 6}}>dermatologist · her opinion piece</div>
        </div>
      </Pop>
    </AbsoluteFill>
  );
};
