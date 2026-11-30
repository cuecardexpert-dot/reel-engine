import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Logo} from '../../templates/Logo';
import {useTheme, type Tone} from '../../templates/theme';
import {Fine} from '../../templates/reelKit';

// One-off visuals for reel-026 (templates stay locked). Src / PhotoSlide / PunchIn / Stamp / Switch / QuestionBar follow reel-025.

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => 1 - Math.pow(1 - clamp(v), 3);
const tone = (t: ReturnType<typeof useTheme>, c?: Tone | string) =>
  !c ? t.text : c in t ? ((t as unknown as Record<string, string>)[c] ?? c) : c;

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

export const PhotoSlide: React.FC<{src: string; at: number; top: number; height?: number; label?: string}> = ({src, at, top, height = 250, label}) => {
  const f = useCurrentFrame();
  const t = useTheme();
  const k = ease((f - at) / 10);
  return (
    <>
      <div style={{position: 'absolute', left: 90, right: 90, top, height, opacity: k, transform: `translateY(${(1 - k) * 120}px)`, borderRadius: 24, overflow: 'hidden', boxShadow: '0 18px 40px rgba(0,0,0,.25)'}}>
        <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.05 + 0.05 * clamp((f - at) / 90)})`}} />
      </div>
      {label ? <div style={{position: 'absolute', left: 90, top: top + height + 14, opacity: k, color: t.text, fontFamily: t.body, fontWeight: 800, fontSize: 28}}>{label}</div> : null}
    </>
  );
};

// Hard swap inside one scene: `a` until `at`, then `b` (both complete on their first frame).
export const SwapAt: React.FC<{at: number; a: React.ReactNode; b: React.ReactNode}> = ({at, a, b}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill>{f < at ? a : b}</AbsoluteFill>;
};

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

export const Switch: React.FC<{at: number; before: React.ReactNode; after: React.ReactNode}> = ({at, before, after}) => {
  const f = useCurrentFrame();
  return (
    <>
      {f < at ? before : null}
      <Sequence from={at}>{after}</Sequence>
    </>
  );
};

export const QuestionBar: React.FC<{text: string; at: number; top: number; size?: number}> = ({text, at, top, size = 64}) => {
  const t = useTheme();
  return (
    <Pop at={at} style={{position: 'absolute', top, left: 70, right: 70, padding: '14px 24px', borderRadius: 18, background: t.bad,
      color: '#fff', fontFamily: t.display, fontWeight: 900, fontSize: size, lineHeight: 1.05, textAlign: 'center'}}>{text}</Pop>
  );
};

// S02 (split top): the two partners, then (at `ratioAt`) ₹1 sold vs ~98 paise lost as two bars.
export const PartnersRatio: React.FC<{ratioAt: number}> = ({ratioAt}) => {
  const t = useTheme();
  const f = useCurrentFrame();
  const k = ease((f - ratioAt) / 10);
  const card: React.CSSProperties = {flex: 1, background: t.panel, borderRadius: 24, border: `5px solid ${t.text}`, padding: '26px 18px',
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14};
  return (
    <AbsoluteFill style={{padding: '230px 60px 0', display: 'flex', flexDirection: 'column', gap: 26}}>
      <div style={{display: 'flex', gap: 22, alignItems: 'center'}}>
        <div style={card}><div style={{fontFamily: t.display, fontWeight: 900, fontSize: 56, color: t.text, lineHeight: 1}}>Reliance</div>
          <div style={{fontFamily: t.body, fontWeight: 800, fontSize: 32, color: t.text, textAlign: 'center'}}>ran the stores</div></div>
        <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 90, color: t.accent}}>+</div>
        <div style={card}><Logo name="7-Eleven" height={110} maxWidth={300} />
          <div style={{fontFamily: t.body, fontWeight: 800, fontSize: 32, color: t.text, textAlign: 'center'}}>brand owner: Seven & i, Japan</div></div>
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 16}}>
        <div style={{fontFamily: t.mono, fontWeight: 800, fontSize: 34, letterSpacing: 2, color: t.text, textAlign: 'center'}}>FY26 · PER RUPEE OF SALES</div>
        {[{l: '₹1 SOLD', w: 100, c: t.text}, {l: f >= ratioAt ? 'NEARLY ₹1 LOST' : 'LOST', w: 98 * (0.6 + 0.4 * k), c: t.bad}].map((r, i) => (
          <div key={i} style={{height: 130, width: `${r.w}%`, background: r.c, borderRadius: 18, display: 'flex', alignItems: 'center', paddingLeft: 28,
            fontFamily: t.display, fontWeight: 900, fontSize: 68, color: t.panel}}>{r.l}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// S04: one dot per store. All 63 lit at the cut; at `shrinkAt` the count drops to 31 (Mumbai + Pune), at `shutAt` all go dark → 0.
export const StoreDots: React.FC<{shrinkAt: number; shutAt: number}> = ({shrinkAt, shutAt}) => {
  const t = useTheme();
  const f = useCurrentFrame();
  const total = 63;
  const phase = f < shrinkAt ? 0 : f < shutAt ? 1 : 2;
  // Auto-fix 1: the headline hits 0 on the shut frame itself (no countdown frames like '6 OPEN'); only the dots empty out.
  const lit = phase === 0 ? 63 : phase === 1 ? 31 : Math.round(31 * (1 - ease((f - shutAt) / 6)));
  const head = phase === 0 ? {n: '63', l: 'STORES · PEAK (DEC 2025)', c: t.good} : phase === 1 ? {n: '31', l: 'LEFT · MUMBAI + PUNE', c: t.accent} : {n: '0', l: 'OPEN · 30 SEP 2026', c: t.bad};
  return (
    <AbsoluteFill style={{padding: '230px 70px 0', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
        <Logo name="7-Eleven" height={84} />
        <div style={{fontFamily: t.mono, fontWeight: 800, fontSize: 38, letterSpacing: 2, color: t.text}}>STORES IN INDIA</div>
      </div>
      <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 230, lineHeight: 1, color: head.c, marginTop: 10}}>{head.n}</div>
      <div style={{fontFamily: t.mono, fontWeight: 800, fontSize: 40, letterSpacing: 2, color: t.text}}>{head.l}</div>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(9, 1fr)', gap: 16, marginTop: 34, width: '100%'}}>
        {Array.from({length: total}).map((_, i) => {
          const on = i < lit;
          return <div key={i} style={{height: 62, borderRadius: 12, background: on ? (phase === 0 ? t.good : t.accent) : 'transparent',
            border: `4px solid ${on ? 'transparent' : `${t.text}55`}`}} />;
        })}
      </div>
    </AbsoluteFill>
  );
};

// S08 (split top): the three costs land on their words, then the verdict bar.
export const CostTiles: React.FC<{items: {label: string; sub: string; at: number}[]; verdict: string; verdictAt: number}> = ({items, verdict, verdictAt}) => {
  const t = useTheme();
  return (
    <AbsoluteFill style={{padding: '230px 60px 0', display: 'flex', flexDirection: 'column', gap: 20}}>
      <div style={{fontFamily: t.mono, fontWeight: 800, fontSize: 36, letterSpacing: 2, color: t.text, textAlign: 'center'}}>EVERY BRANDED STORE PAYS · ANALYST VIEW</div>
      {items.map((it) => (
        <Pop key={it.label} at={it.at} style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 32px', borderRadius: 20,
          background: t.panel, border: `5px solid ${t.text}`}}>
          <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 62, color: t.text, lineHeight: 1}}>{it.label}</div>
          <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 32, color: t.text, opacity: 0.85}}>{it.sub}</div>
        </Pop>
      ))}
      <Pop at={verdictAt} style={{padding: '18px 26px', borderRadius: 20, background: t.bad, color: '#fff', textAlign: 'center',
        fontFamily: t.display, fontWeight: 900, fontSize: 56, lineHeight: 1.05}}>{verdict}</Pop>
    </AbsoluteFill>
  );
};

// S08 (auto-fix 2, split top): per-store maths from the figures already on screen. ₹92 Cr sales and ₹90 Cr loss ÷ ~45 stores on average
// ≈ ₹2 Cr sold and ≈ ₹2 Cr lost per store a year → costs ≈ ₹4 Cr, stacked as rent / staff / brand fee (split not disclosed; analyst view).
export const CostBars: React.FC<{segAt: [number, number, number]; lossAt: number}> = ({segAt, lossAt}) => {
  const t = useTheme();
  const f = useCurrentFrame();
  const lbl: React.CSSProperties = {fontFamily: t.mono, fontWeight: 800, fontSize: 32, letterSpacing: 1, color: t.text, marginBottom: 8};
  const seg = (name: string, at: number, c: string) => {
    const k = ease((f - at) / 8);
    return <div key={name} style={{flex: 1, height: 110, background: f >= at ? c : 'transparent', opacity: f >= at ? 0.4 + 0.6 * k : 1,
      border: `4px solid ${t.text}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: t.display, fontWeight: 900,
      fontSize: 40, color: f >= at ? '#fff' : `${t.text}66`}}>{name}</div>;
  };
  return (
    <AbsoluteFill style={{padding: '228px 60px 0', display: 'flex', flexDirection: 'column', gap: 12}}>
      <div style={{fontFamily: t.mono, fontWeight: 800, fontSize: 36, letterSpacing: 2, color: t.text, textAlign: 'center'}}>EACH STORE · PER YEAR · FY26</div>
      <div><div style={lbl}>SOLD ≈ ₹2 Cr</div>
        <div style={{width: '50%', height: 110, background: t.text, borderRadius: 14, display: 'flex', alignItems: 'center', paddingLeft: 24,
          fontFamily: t.display, fontWeight: 900, fontSize: 60, color: t.panel}}>₹2 Cr</div></div>
      <div><div style={lbl}>COST ≈ ₹4 Cr · RENT + STAFF + FEE</div>
        <div style={{display: 'flex', width: '100%', borderRadius: 14, overflow: 'hidden'}}>
          {seg('Rent', segAt[0], t.bad)}{seg('Staff', segAt[1], t.accent)}{seg('Brand fee', segAt[2], t.text)}
        </div></div>
      <div style={{height: 96}}>
        <Pop at={lossAt} style={{background: t.bad, color: '#fff', borderRadius: 18, padding: '14px 24px', textAlign: 'center',
          fontFamily: t.display, fontWeight: 900, fontSize: 60, lineHeight: 1.1}}>≈ ₹2 Cr LOST per store</Pop>
      </div>
      <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 28, color: t.text, lineHeight: 1.2}}>Our maths: ₹92 Cr sales, ₹90 Cr loss (ThePrint) ÷ ~45 stores avg · cost split not disclosed (analyst view)</div>
    </AbsoluteFill>
  );
};

// S07 beat 1 (auto-fix 2): under the hero 0, the Future Group logo and the 2019 → 2021 deal timeline.
export const ZeroTimeline: React.FC<{top: number}> = ({top}) => {
  const t = useTheme();
  const dot = (y: string, l: string, c: string) => (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, width: 300}}>
      <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 72, color: c, lineHeight: 1}}>{y}</div>
      <div style={{fontFamily: t.body, fontWeight: 800, fontSize: 32, color: t.text, textAlign: 'center'}}>{l}</div>
    </div>
  );
  return (
    <div style={{position: 'absolute', top, left: 60, right: 60, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
      <div style={{background: '#fff', borderRadius: 18, padding: '10px 26px'}}><Logo name="Future Group" height={70} maxWidth={360} badge="never" /></div>
      <div style={{display: 'flex', alignItems: 'center', width: '100%', justifyContent: 'space-between'}}>
        {dot('2019', 'deal signed', t.text)}
        <div style={{flex: 1, height: 10, background: t.bad, borderRadius: 5, margin: '0 10px 50px'}} />
        {dot('2021', 'deal ended', t.bad)}
      </div>
    </div>
  );
};

// S03: over the store photo, a big dated card (the photo is representative; the card carries the place + date).
export const FirstStoreCard: React.FC<{at: number; pinAt: number}> = ({at, pinAt}) => {
  const t = useTheme();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{padding: '250px 70px 0', display: 'flex', flexDirection: 'column', gap: 24}}>
      <Pop at={at} style={{background: t.panel, borderRadius: 26, border: `6px solid ${t.text}`, padding: '30px 36px', boxShadow: '0 20px 50px rgba(0,0,0,.35)'}}>
        <div style={{fontFamily: t.mono, fontWeight: 800, fontSize: 36, letterSpacing: 2, color: t.text}}>INDIA'S FIRST 7-ELEVEN</div>
        <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 170, lineHeight: 1, color: t.bad, marginTop: 8}}>Oct 2021</div>
      </Pop>
      {f >= pinAt ? (
        <Pop at={pinAt} style={{background: t.bad, color: '#fff', borderRadius: 24, padding: '30px 36px', fontFamily: t.display, fontWeight: 900, fontSize: 96, lineHeight: 1}}>
          Andheri East
          <div style={{fontFamily: t.body, fontWeight: 800, fontSize: 40, marginTop: 12}}>Mumbai · the first store</div>
        </Pop>
      ) : <div style={{height: 206}} />}
      <Pop at={at} style={{background: t.panel, borderRadius: 24, border: `5px solid ${t.text}`, padding: '30px 36px', boxShadow: '0 20px 50px rgba(0,0,0,.35)'}}>
        <div style={{fontFamily: t.mono, fontWeight: 800, fontSize: 34, letterSpacing: 2, color: t.text}}>MASTER FRANCHISEE</div>
        <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 84, color: t.bad, lineHeight: 1.05, marginTop: 6}}>Reliance Retail</div>
        <div style={{fontFamily: t.body, fontWeight: 800, fontSize: 32, color: t.text, marginTop: 6}}>via 7-India Convenience Retail</div>
      </Pop>
    </AbsoluteFill>
  );
};

// S09: over the kirana photo, Inside Retail's headline and the two sides that squeeze the store.
export const SqueezeSides: React.FC<{sideAt: [number, number]; barAt: number}> = ({sideAt, barAt}) => {
  const t = useTheme();
  const f = useCurrentFrame();
  const side: React.CSSProperties = {display: 'flex', alignItems: 'center', gap: 24, background: t.panel, borderRadius: 24, padding: '22px 26px',
    boxShadow: '0 20px 50px rgba(0,0,0,.35)'};
  return (
    <AbsoluteFill style={{padding: '240px 60px 0', display: 'flex', flexDirection: 'column', gap: 22}}>
      <div style={{background: t.panel, borderRadius: 22, borderLeft: `14px solid ${t.bad}`, padding: '22px 30px'}}>
        <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 64, lineHeight: 1.05, color: t.text}}>“Squeezed from both sides”</div>
        <div style={{fontFamily: t.body, fontWeight: 800, fontSize: 30, color: t.text, opacity: 0.8, marginTop: 8}}>Inside Retail Asia, 9 Oct 2026</div>
      </div>
      <Pop at={sideAt[0]} style={{...side, border: `6px solid ${t.good}`}}>
        <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 90, color: t.good, minWidth: 90}}>1</div>
        <div><div style={{fontFamily: t.display, fontWeight: 900, fontSize: 58, color: t.text, lineHeight: 1}}>Your kirana</div>
          <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 32, color: t.text, marginTop: 6}}>next door · no brand fee</div></div>
      </Pop>
      {f >= sideAt[1] ? (
        <Pop at={sideAt[1]} style={{...side, border: `6px solid ${t.bad}`}}>
          <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 90, color: t.bad, minWidth: 90}}>2</div>
          <div style={{flex: 1}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 18}}><Logo name="Blinkit" height={56} maxWidth={200} /><Logo name="Swiggy" height={56} maxWidth={200} /></div>
            <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 32, color: t.text, marginTop: 8}}>Blinkit, Instamart · no store visit</div>
          </div>
          <Img src={staticFile('photos/blinkit-bike.jpg')} style={{width: 220, height: 170, objectFit: 'cover', borderRadius: 14}} />
        </Pop>
      ) : null}
      <div style={{flex: 1}} />
      {f >= barAt ? (
        <Pop at={barAt} style={{background: t.bad, color: '#fff', borderRadius: 22, padding: '24px 30px', marginBottom: 600, textAlign: 'center',
          fontFamily: t.display, fontWeight: 900, fontSize: 58, lineHeight: 1.1}}>
          7-Eleven, stuck in the middle
          <div style={{fontFamily: t.body, fontWeight: 800, fontSize: 32, marginTop: 6}}>rent + staff + brand fee · analyst view</div>
        </Pop>
      ) : <div style={{height: 160, marginBottom: 600}} />}
    </AbsoluteFill>
  );
};

// S01 (auto-fix 1): the hook, complete at frame 0. Big logo + loss, a real 7-Eleven store (Pune) under the number,
// at `shutAt` the photo goes grey and the 'every store shut' banner lands under it; at `zoomAt` the photo pushes in on the sign.
export const HookStore: React.FC<{shutAt: number; zoomAt: number; question: string; src?: string}> = ({shutAt, zoomAt, question, src}) => {
  const t = useTheme();
  const f = useCurrentFrame();
  const g = ease((f - shutAt) / 8);
  const z = 1.08 + 0.18 * ease((f - zoomAt) / 20) + 0.0006 * f;
  return (
    <AbsoluteFill style={{padding: '228px 60px 0', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 30}}>
        <Logo name="7-Eleven" height={150} maxWidth={200} />
        <div style={{fontFamily: t.mono, fontWeight: 800, fontSize: 42, letterSpacing: 2, color: t.text, lineHeight: 1.2}}>LOST IN ONE YEAR<br />FY26 · INDIA</div>
      </div>
      <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 250, lineHeight: 0.95, color: t.bad, marginTop: 6, textShadow: `6px 6px 0 ${t.text}`}}>₹90 Cr</div>
      <div style={{fontFamily: t.body, fontWeight: 800, fontSize: 50, color: t.text, marginTop: 4}}>on just ₹92 Cr of sales</div>
      {/* background-image (not a scaled <img>) so the push-in never spills past the photo's own box */}
      <div style={{width: '100%', height: 390, marginTop: 14, borderRadius: 22, overflow: 'hidden', border: `5px solid ${t.text}`,
        backgroundImage: `url(${staticFile('photos/seven-eleven-pune.jpg')})`, backgroundSize: `${950 * z}px auto`, backgroundPosition: '50% 30%',
        backgroundRepeat: 'no-repeat', filter: `grayscale(${g}) brightness(${1 - 0.35 * g})`}} />
      <div style={{alignSelf: 'flex-start', fontFamily: t.body, fontWeight: 700, fontSize: 28, color: t.text, opacity: 0.8, marginTop: 8}}>7-Eleven, Pune · DesiBoy101 / Wikimedia, CC BY 4.0</div>
      <div style={{height: 78, marginTop: 8, width: '100%'}}>
        <Pop at={shutAt} style={{background: t.text, color: t.panel, borderRadius: 16, padding: '10px 20px', textAlign: 'center',
          fontFamily: t.display, fontWeight: 900, fontSize: 52, lineHeight: 1.1}}>EVERY STORE NOW SHUT</Pop>
      </div>
      <div style={{width: '100%', marginTop: 12, background: t.bad, color: '#fff', borderRadius: 18, padding: '12px 20px', textAlign: 'center',
        fontFamily: t.display, fontWeight: 900, fontSize: 54, lineHeight: 1.05}}>{question}</div>
      {src ? <div style={{alignSelf: 'flex-start', fontFamily: t.body, fontWeight: 700, fontSize: 28, color: t.text, opacity: 0.8, marginTop: 8}}>{src}</div> : null}
    </AbsoluteFill>
  );
};

// S09 beat 1 (auto-fix 1): the headline full frame, the two sides pushing on 7-Eleven.
export const SqueezeHeadline: React.FC = () => {
  const t = useTheme();
  const f = useCurrentFrame();
  const push = 30 * Math.sin(Math.min(1, f / 20) * Math.PI / 2);
  // Auto-fix 2: the two sides as full-width photo columns (kirana | Blinkit + Instamart) pushing on the 7-Eleven logo in the middle.
  const col = (src: string, name: string, logos: React.ReactNode, arrow: string, dx: number) => (
    <div style={{width: 330, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, transform: `translateX(${dx}px)`}}>
      <Img src={staticFile(src)} style={{width: 330, height: 400, objectFit: 'cover', borderRadius: 20, border: `5px solid ${t.text}`}} />
      <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 46, color: t.text, lineHeight: 1.05, textAlign: 'center'}}>{name}</div>
      <div style={{height: 60, display: 'flex', alignItems: 'center', gap: 12}}>{logos}</div>
      <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 100, color: t.bad, lineHeight: 1}}>{arrow}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{padding: '240px 50px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
      <div style={{fontFamily: t.mono, fontWeight: 800, fontSize: 36, letterSpacing: 2, color: t.text}}>INSIDE RETAIL ASIA · 9 OCT 2026</div>
      <div style={{borderLeft: `16px solid ${t.bad}`, paddingLeft: 30, fontFamily: t.display, fontWeight: 900, fontSize: 112, lineHeight: 1, color: t.text}}>
        “Squeezed from <span style={{color: t.bad}}>both sides</span>”</div>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', marginTop: 6}}>
        {col('photos/kirana-store.jpg', 'Your kirana', <div style={{fontFamily: t.body, fontWeight: 800, fontSize: 32, color: t.good}}>no brand fee</div>, '→', push)}
        <Logo name="7-Eleven" height={170} maxWidth={200} />
        {col('photos/blinkit-bike.jpg', 'Quick commerce', <><Logo name="Blinkit" height={50} maxWidth={150} /><Logo name="Swiggy" height={50} maxWidth={150} /></>, '←', -push)}
      </div>
    </AbsoluteFill>
  );
};

// S09 beat 3 end: the verdict banner at the top of the Blinkit photo (deliberate overlay on the photo's top band).
export const MiddleBar: React.FC<{at: number}> = ({at}) => {
  const t = useTheme();
  return (
    <Pop at={at} style={{position: 'absolute', top: 250, left: 60, right: 60, background: t.bad, color: '#fff', borderRadius: 22, padding: '22px 30px',
      textAlign: 'center', fontFamily: t.display, fontWeight: 900, fontSize: 66, lineHeight: 1.1, boxShadow: '0 20px 50px rgba(0,0,0,.4)'}}>
      <div data-qa="overlay-ok">7-Eleven, stuck in the middle</div>
    </Pop>
  );
};

// S10 (split top): what to watch, dated cards with a Lawson photo band.
export const WatchCards: React.FC<{title: string; items: {date: string; label: string; sub: string; at: number; hot?: boolean}[]}> = ({title, items}) => {
  const t = useTheme();
  return (
    <AbsoluteFill style={{padding: '230px 60px 0', display: 'flex', flexDirection: 'column', gap: 22}}>
      <div style={{fontFamily: t.mono, fontWeight: 800, fontSize: 40, letterSpacing: 3, color: t.text, textAlign: 'center'}}>{title}</div>
      {items.map((it) => (
        <Pop key={it.label} at={it.at} style={{display: 'flex', alignItems: 'center', gap: 30, padding: '22px 30px', borderRadius: 22,
          background: it.hot ? t.bad : t.panel, border: `5px solid ${it.hot ? t.bad : t.text}`}}>
          <div style={{minWidth: 170, fontFamily: t.display, fontWeight: 900, fontSize: 60, color: it.hot ? '#fff' : t.bad, lineHeight: 1}}>{it.date}</div>
          <div>
            <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 54, color: it.hot ? '#fff' : t.text, lineHeight: 1}}>{it.label}</div>
            <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 32, color: it.hot ? '#fff' : t.text, opacity: 0.85, marginTop: 8}}>{it.sub}</div>
          </div>
        </Pop>
      ))}
    </AbsoluteFill>
  );
};
