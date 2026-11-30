import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Logo} from '../../templates/Logo';
import {useTheme, type Tone} from '../../templates/theme';
import {Fine} from '../../templates/reelKit';

// One-off visuals for reel-027 (templates stay locked). Src / SwapAt / PunchIn / Stamp / Pop follow reel-026.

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

export const Pop: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at, children, style}) => {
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

// S01 hook, complete at frame 0: the two duty rates side by side, a mini bar of the same two figures under them,
// the question bar on screen from frame 0. Punch-in at `zoomAt`, 'MORE THAN DOUBLE' stamp at `stampAt`.
export const HookDuty: React.FC<{zoomAt: number; stampAt: number}> = ({zoomAt, stampAt}) => {
  const t = useTheme();
  const f = useCurrentFrame();
  const z = ease((f - zoomAt) / 8); // beat: the bulk card flashes and its bar gets a bracket
  // Each card: who pays, the duty, and a real bottle photo under the number (fills the band, names a brand).
  const side = (kick: string, value: string, sub: string, c: string, filled: boolean, photo: string, label: string, focus: string) => (
    <div style={{flex: 1, background: filled ? c : t.panel, border: `6px solid ${c}`, borderRadius: 26, padding: '28px 18px 22px',
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
      <div style={{fontFamily: t.mono, fontWeight: 800, fontSize: 34, letterSpacing: 1, color: filled ? '#fff' : t.text, textAlign: 'center', lineHeight: 1.15, minHeight: 80}}>{kick}</div>
      <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 190, lineHeight: 1, color: filled ? '#fff' : c}}>{value}</div>
      <div style={{fontFamily: t.body, fontWeight: 800, fontSize: 40, color: filled ? '#fff' : t.text}}>{sub}</div>
      <div style={{marginTop: 10, width: '100%', height: 330, overflow: 'hidden', borderRadius: 16}}>
        <Img src={staticFile(photo)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: focus}} /></div>
      <div style={{fontFamily: t.body, fontWeight: 800, fontSize: 30, lineHeight: 1.15, textAlign: 'center', color: filled ? '#fff' : t.text}}>{label}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{padding: '228px 64px 0', display: 'flex', flexDirection: 'column', gap: 18}}>
      <div style={{display: 'flex', gap: 22, filter: f >= zoomAt && f < zoomAt + 4 ? 'brightness(1.25)' : 'none'}}>
        {side('IMPORTED BOTTLE', '75%', 'duty', t.text, false, 'photos/scotch-bottle-jw.jpg', 'Johnnie Walker Red · bottled in Scotland', '50% 55%')}
        {side('SCOTCH IN YOUR INDIAN WHISKY', '150%', 'duty', t.bad, true, 'photos/indian-whisky-mcdowells.jpg', "McDowell's No.1 · “blended with Scotch”", '50% 68%')}
      </div>
      <div style={{height: 120, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
        <Pop at={stampAt} style={{border: `7px solid ${t.bad}`, color: t.bad, borderRadius: 14, padding: '4px 26px', fontFamily: t.display,
          fontWeight: 900, fontSize: 92, letterSpacing: 2, lineHeight: 1.05, transform: 'rotate(-3deg)'}}>2× THE DUTY</Pop>
      </div>
      <div style={{background: t.bad, color: '#fff', borderRadius: 18, padding: '14px 20px', textAlign: 'center',
        fontFamily: t.display, fontWeight: 900, fontSize: 56, lineHeight: 1.05}}>The UK deal cut it. Why pay double?</div>
      <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 28, color: t.text, opacity: 0.85}}>Customs duty only: deal rate vs the rate the DRI seeks (Reuters, Nov 2026) · Photos: Indrajit Das (CC BY-SA 4.0), Gargarapalvin (CC BY 4.0) / Wikimedia Commons</div>
    </AbsoluteFill>
  );
};

// S03: the deal's cut as two big bars, full at the cut; the HALVED stamp lands on "halved".
export const DutyCut: React.FC<{stampAt: number}> = ({stampAt}) => {
  const t = useTheme();
  const f = useCurrentFrame();
  const k = ease((f - stampAt) / 10);
  const col = (label: string, sub: string, h: number, c: string, v: string) => (
    <div style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', gap: 12}}>
      <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 120, color: c, lineHeight: 1}}>{v}</div>
      <div style={{width: '82%', height: h, background: c, borderRadius: '18px 18px 0 0'}} />
      <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 48, color: t.text, lineHeight: 1}}>{label}</div>
      <div style={{fontFamily: t.body, fontWeight: 800, fontSize: 32, color: t.text}}>{sub}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{padding: '228px 60px 0', display: 'flex', flexDirection: 'column', gap: 20}}>
      <div style={{fontFamily: t.mono, fontWeight: 800, fontSize: 40, letterSpacing: 2, color: t.text, textAlign: 'center'}}>INDIA-UK DEAL · DUTY ON SCOTCH</div>
      <div style={{display: 'flex', alignItems: 'flex-end', height: 900, borderBottom: `6px solid ${t.text}`, position: 'relative'}}>
        {col('Before', 'until 14 Jul 2026', 620, t.text, '150%')}
        {col('After', 'from 15 Jul 2026', 310 + (1 - k) * 0, t.good, '75%')}
        <div style={{position: 'absolute', left: 0, right: 0, top: 90, display: 'flex', justifyContent: 'flex-end', paddingRight: 30}}>
          <Pop at={stampAt} style={{border: `8px solid ${t.good}`, color: t.good, background: `${t.panel}E6`, borderRadius: 14, padding: '6px 26px',
            fontFamily: t.display, fontWeight: 900, fontSize: 80, transform: 'rotate(-6deg)'}}>HALVED</Pop>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// S04 beat 2: what "bulk for Indian blends" means: Indian grain spirit + imported Scotch malt → an Indian-bottled blend.
export const BlendCard: React.FC = () => {
  const t = useTheme();
  const box = (title: string, sub: string, c: string) => (
    <div style={{background: t.panel, border: `6px solid ${c}`, borderRadius: 24, padding: '26px 30px'}}>
      <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 70, color: c, lineHeight: 1}}>{title}</div>
      <div style={{fontFamily: t.body, fontWeight: 800, fontSize: 36, color: t.text, marginTop: 8}}>{sub}</div>
    </div>
  );
  const op = (s: string) => <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 90, color: t.text, textAlign: 'center', lineHeight: 1}}>{s}</div>;
  return (
    <AbsoluteFill style={{padding: '236px 64px 0', display: 'flex', flexDirection: 'column', gap: 18}}>
      <div style={{fontFamily: t.mono, fontWeight: 800, fontSize: 38, letterSpacing: 2, color: t.text, textAlign: 'center'}}>HOW AN INDIAN BLEND IS MADE</div>
      {box('Scotch malt', 'shipped in bulk from the UK', t.bad)}
      {op('+')}
      {box('Indian grain spirit', 'made here', t.text)}
      {op('=')}
      <div style={{background: t.bad, borderRadius: 24, padding: '28px 30px', color: '#fff'}}>
        <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 92, lineHeight: 1}}>Blenders Pride</div>
        <div style={{display: 'flex', alignItems: 'center', gap: 18, marginTop: 12}}>
          <div style={{background: '#fff', borderRadius: 12, padding: '6px 14px'}}><Logo name="Pernod Ricard" height={50} maxWidth={240} badge="never" /></div>
          <div style={{fontFamily: t.body, fontWeight: 800, fontSize: 34}}>blended + bottled in India</div>
        </div>
      </div>
      <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 30, color: t.text, opacity: 0.8}}>Recipe: Pernod Ricard brand page</div>
    </AbsoluteFill>
  );
};

// S05 (split top): 80+ containers held, with the three companies.
export const HeldContainers: React.FC<{namesAt: [number, number, number]}> = ({namesAt}) => {
  const t = useTheme();
  const f = useCurrentFrame();
  const chip = (name: string, at: number, logo?: string) => {
    const on = f >= at;
    const k = ease((f - at) / 6);
    return (
      <div key={name} style={{flex: 1, background: '#fff', borderRadius: 18, border: `7px solid ${on ? t.bad : `${t.text}55`}`, height: 150,
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 12px', transform: `scale(${on ? 1 + 0.06 * (1 - k) : 1})`}}>
        {logo ? <Logo name={logo} height={78} maxWidth={260} badge="never" /> :
          <div style={{fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 56, color: '#111'}}>{name}</div>}
      </div>
    );
  };
  return (
    <AbsoluteFill style={{padding: '232px 56px 0', display: 'flex', flexDirection: 'column', gap: 20}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 26}}>
        <Img src={staticFile('photos/container-port.jpg')} style={{width: 400, height: 330, objectFit: 'cover', borderRadius: 20, border: `5px solid ${t.text}`}} />
        <div>
          <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 230, lineHeight: 0.95, color: t.bad}}>80+</div>
          <div style={{fontFamily: t.mono, fontWeight: 800, fontSize: 36, letterSpacing: 1, color: t.text, lineHeight: 1.15}}>CONTAINERS<br />HELD AT<br />INDIAN PORTS</div>
        </div>
      </div>
      <div style={{display: 'flex', gap: 16}}>
        {chip('Pernod Ricard', namesAt[0], 'Pernod Ricard')}
        {chip('Diageo', namesAt[1], 'Diageo')}
        {chip('Bacardi', namesAt[2])}
      </div>
      <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 28, color: t.text, opacity: 0.85}}>Reuters, 18 Nov 2026 · firms say bulk Scotch should get 75% · photo: representative port</div>
    </AbsoluteFill>
  );
};

// S09 beat 1: why bulk isn't "Scotch whisky" at the border, as three big steps.
export const ClassSteps: React.FC<{at: [number, number, number]}> = ({at}) => {
  const t = useTheme();
  const step = (n: string, title: string, sub: string, a: number, c: string, hot?: boolean) => (
    <Pop key={n} at={a} style={{display: 'flex', alignItems: 'center', gap: 26, background: hot ? c : t.panel, border: `6px solid ${c}`,
      borderRadius: 24, padding: '26px 30px'}}>
      <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 130, color: hot ? '#fff' : c, minWidth: 80, lineHeight: 1}}>{n}</div>
      <div>
        <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 64, color: hot ? '#fff' : t.text, lineHeight: 1.02}}>{title}</div>
        <div style={{fontFamily: t.body, fontWeight: 800, fontSize: 34, color: hot ? '#fff' : t.text, marginTop: 8}}>{sub}</div>
      </div>
    </Pop>
  );
  return (
    <AbsoluteFill style={{padding: '236px 60px 0', display: 'flex', flexDirection: 'column', gap: 24}}>
      <div style={{fontFamily: t.mono, fontWeight: 800, fontSize: 38, letterSpacing: 2, color: t.text, textAlign: 'center'}}>WHY BULK ISN'T "WHISKY" AT CUSTOMS</div>
      {step('1', 'Lands strong', 'a concentrate, in bulk tanks', at[0], t.text)}
      {step('2', 'Diluted here', 'blended + bottled in India', at[1], t.text)}
      {step('3', '"Preparation"', 'the DRI\'s customs line · 150%', at[2], t.bad, true)}
      <MemoLine />
      <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 30, color: t.text, opacity: 0.8}}>DRI memo, as reported by Reuters · GTRI</div>
    </AbsoluteFill>
  );
};

// S09 beat 2: the two customs lines; the deal cut only one.
export const TwoLines: React.FC<{cutAt: number}> = ({cutAt}) => {
  const t = useTheme();
  const row = (kick: string, name: string, from: string, to: string | null, c: string) => (
    <div style={{background: t.panel, border: `6px solid ${c}`, borderRadius: 26, padding: '28px 30px'}}>
      <div style={{fontFamily: t.mono, fontWeight: 800, fontSize: 34, letterSpacing: 1, color: c}}>{kick}</div>
      <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 70, color: t.text, lineHeight: 1.02, marginTop: 6}}>{name}</div>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 24, marginTop: 10}}>
        <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 120, lineHeight: 1, color: to ? t.text : c, textDecoration: to ? 'line-through' : 'none',
          textDecorationThickness: 10, opacity: to ? 0.55 : 1}}>{from}</div>
        {to ? <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 120, lineHeight: 1, color: c}}>→ {to}</div> : null}
      </div>
    </div>
  );
  return (
    <AbsoluteFill style={{padding: '236px 60px 0', display: 'flex', flexDirection: 'column', gap: 22}}>
      <div style={{fontFamily: t.mono, fontWeight: 800, fontSize: 38, letterSpacing: 2, color: t.text, textAlign: 'center'}}>TWO CUSTOMS LINES · ONE CUT</div>
      {row('CUT BY THE DEAL', 'Scotch whisky', '150%', '75%', t.good)}
      <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 110, color: t.bad, textAlign: 'center', lineHeight: 0.9}}>≠</div>
      {row('NEVER CUT', '"Alcoholic preparation"', '150%', null, t.bad)}
      <div style={{height: 90, display: 'flex', justifyContent: 'center'}}>
        <Pop at={cutAt} style={{border: `7px solid ${t.bad}`, color: t.bad, borderRadius: 14, padding: '4px 26px', fontFamily: t.display,
          fontWeight: 900, fontSize: 60, transform: 'rotate(-3deg)'}}>WHERE BULK GOES</Pop>
      </div>
    </AbsoluteFill>
  );
};

// S08 beat 2: the three rates as bars, each labelled with what it covers, and how the release is paid.
export const ReleaseBars: React.FC<{payAt: number}> = ({payAt}) => {
  const t = useTheme();
  const row = (label: string, sub: string, v: number, txt: string, c: string) => (
    <div>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8}}>
        <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 52, color: t.text, lineHeight: 1}}>{label}</div>
        <div style={{fontFamily: t.body, fontWeight: 800, fontSize: 32, color: t.text}}>{sub}</div>
      </div>
      <div style={{width: `${(v / 162.5) * 100}%`, height: 110, background: c, borderRadius: 14, display: 'flex', alignItems: 'center', paddingLeft: 24,
        fontFamily: t.display, fontWeight: 900, fontSize: 72, color: '#fff'}}>{txt}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{padding: '236px 60px 0', display: 'flex', flexDirection: 'column', gap: 26}}>
      <div style={{fontFamily: t.mono, fontWeight: 800, fontSize: 38, letterSpacing: 2, color: t.text, textAlign: 'center'}}>BULK SCOTCH · WHAT IT PAYS</div>
      {row('Before the deal', 'duty only', 150, '150%', t.text)}
      {row('The deal\'s rate', 'Scotch whisky · duty', 75, '75%', t.good)}
      <div>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8}}>
          <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 52, color: t.text, lineHeight: 1}}>To release bulk</div>
          <div style={{fontFamily: t.body, fontWeight: 800, fontSize: 32, color: t.text}}>= 162.5% in all</div>
        </div>
        <div style={{display: 'flex', height: 110, gap: 6}}>
          <div style={{width: `${(150 / 162.5) * 100}%`, background: t.bad, borderRadius: '14px 0 0 14px', display: 'flex', alignItems: 'center', paddingLeft: 24,
            fontFamily: t.display, fontWeight: 900, fontSize: 64, color: '#fff'}}>150% duty</div>
          <div style={{flex: 1, background: t.text, borderRadius: '0 14px 14px 0'}} />
        </div>
        <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 44, color: t.bad, marginTop: 6}}>+ 12.5% tax on top (dark bar)</div>
      </div>
      <Pop at={payAt} style={{display: 'flex', gap: 16, alignItems: 'stretch'}}>
        <div style={{flex: 1, background: t.bad, color: '#fff', borderRadius: 18, padding: '20px 22px', fontFamily: t.display, fontWeight: 900, fontSize: 50, lineHeight: 1.05}}>
          75% paid now</div>
        <div style={{flex: 1, background: t.panel, border: `6px solid ${t.bad}`, color: t.text, borderRadius: 18, padding: '20px 22px', fontFamily: t.display, fontWeight: 900, fontSize: 50, lineHeight: 1.05}}>
          the rest on bank guarantees</div>
      </Pop>
      <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 30, color: t.text, opacity: 0.8}}>Release terms, as reported · Reuters, 18 Nov 2026</div>
    </AbsoluteFill>
  );
};

// S09 lower band: the DRI memo's own words (as reported), the real artefact behind the steps.
export const MemoLine: React.FC = () => {
  const t = useTheme();
  return (
    <div style={{background: t.panel, border: `5px solid ${t.text}`, borderRadius: 20, padding: '22px 28px'}}>
      <div style={{fontFamily: t.mono, fontWeight: 800, fontSize: 32, letterSpacing: 1, color: t.bad}}>DRI MEMO · 4 NOV 2026 · AS REPORTED</div>
      <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 60, color: t.text, lineHeight: 1.05, marginTop: 8}}>“substantial revenue implications”</div>
    </div>
  );
};

// Split-top pull quote (QuoteCard's big quote mark runs off a split's top half): the words fill the band,
// the key phrase gets a marker sweep at `at`, speaker + source underneath.
export const SplitQuote: React.FC<{quote: string; highlight: string; name: string; role: string; source: string; at: number; size?: number}> = ({quote, highlight, name, role, source, at, size = 74}) => {
  const t = useTheme();
  const f = useCurrentFrame();
  const k = ease((f - at) / 10);
  const i = quote.indexOf(highlight);
  const pre = i >= 0 ? quote.slice(0, i) : quote;
  const post = i >= 0 ? quote.slice(i + highlight.length) : '';
  return (
    <AbsoluteFill style={{padding: '236px 60px 0', display: 'flex', flexDirection: 'column', gap: 20}}>
      <div style={{background: t.panel, borderLeft: `16px solid ${t.bad}`, borderRadius: 18, padding: '24px 30px', boxShadow: '0 16px 40px rgba(0,0,0,.18)'}}>
        <div style={{fontFamily: t.display, fontWeight: 900, fontSize: size, lineHeight: 1.08, color: t.text}}>
          “{pre}{i >= 0 ? (
            <span style={{backgroundImage: `linear-gradient(${t.bad}, ${t.bad})`, backgroundRepeat: 'no-repeat', backgroundSize: `${k * 100}% 100%`,
              color: k > 0.5 ? '#fff' : t.text, padding: '0 6px'}}>{highlight}</span>) : null}{post}”
        </div>
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
        <div style={{width: 96, height: 96, borderRadius: 48, background: t.bad, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: t.display, fontWeight: 900, fontSize: 42}}>{name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</div>
        <div>
          <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 54, color: t.text, lineHeight: 1}}>{name}</div>
          <div style={{fontFamily: t.body, fontWeight: 800, fontSize: 32, color: t.text, marginTop: 6}}>{role}</div>
        </div>
      </div>
      <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 30, color: t.text, opacity: 0.8}}>{source}</div>
    </AbsoluteFill>
  );
};

// Shrinks a full-frame template (e.g. a 6-character HeroNumber) so it keeps 40+ px side margins; `punchAt` adds a small push-in.
export const Shrink: React.FC<{scale: number; punchAt?: number; children: React.ReactNode}> = ({scale, punchAt, children}) => {
  const f = useCurrentFrame();
  const p = punchAt === undefined ? 0 : 0.04 * ease((f - punchAt) / 8);
  return <AbsoluteFill style={{transform: `scale(${scale + p})`, transformOrigin: '50% 40%'}}>{children}</AbsoluteFill>;
};

// S11: what to watch, as a dated strip (17 Nov promise → 20 Nov no ruling → the ruling).
export const WatchStrip: React.FC<{at: [number, number, number]}> = ({at}) => {
  const t = useTheme();
  const card = (date: string, title: string, sub: string, a: number, hot?: boolean) => (
    <Pop key={date} at={a} style={{display: 'flex', alignItems: 'center', gap: 28, padding: '78px 30px', borderRadius: 24,
      background: hot ? t.bad : t.panel, border: `6px solid ${hot ? t.bad : t.text}`}}>
      <div style={{minWidth: 230, fontFamily: t.display, fontWeight: 900, fontSize: 64, color: hot ? '#fff' : t.bad, lineHeight: 1}}>{date}</div>
      <div style={{flex: 1}}>
        <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 54, color: hot ? '#fff' : t.text, lineHeight: 1.05}}>{title}</div>
        <div style={{fontFamily: t.body, fontWeight: 800, fontSize: 32, color: hot ? '#fff' : t.text, marginTop: 8}}>{sub}</div>
      </div>
    </Pop>
  );
  return (
    <AbsoluteFill style={{padding: '236px 60px 0', display: 'flex', flexDirection: 'column', gap: 26}}>
      <div style={{fontFamily: t.mono, fontWeight: 800, fontSize: 40, letterSpacing: 3, color: t.text, textAlign: 'center'}}>WHAT TO WATCH</div>
      {card('17 Nov', '"Resolved in the next few days"', 'Rajesh Agrawal, Commerce Secretary (PTI)', at[0])}
      {card('20 Nov', 'No ruling reported', 'firms arranging bank guarantees (Reuters)', at[1])}
      {card('1 Feb', 'Budget: 75% or 150%?', 'Union Budget 2027 · customs rates can be reset', at[2], true)}
    </AbsoluteFill>
  );
};

// S13 (split top): the stake for the viewer. The two duty bars are on screen at the cut; '2× THE DEAL RATE' lands on "double".
export const EndStake: React.FC<{at: number}> = ({at}) => {
  const t = useTheme();
  const bar = (label: string, v: number, c: string) => (
    <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
      <div style={{width: 250, fontFamily: t.body, fontWeight: 800, fontSize: 34, color: t.text, lineHeight: 1.1}}>{label}</div>
      <div style={{flex: 1}}>
        <div style={{width: `${(v / 150) * 100}%`, height: 96, background: c, borderRadius: 14, display: 'flex', alignItems: 'center', paddingLeft: 22,
          fontFamily: t.display, fontWeight: 900, fontSize: 64, color: '#fff'}}>{v}%</div>
      </div>
    </div>
  );
  return (
    <AbsoluteFill style={{padding: '236px 60px 0', display: 'flex', flexDirection: 'column', gap: 22}}>
      <div style={{fontFamily: t.mono, fontWeight: 800, fontSize: 36, letterSpacing: 1, color: t.text, textAlign: 'center', lineHeight: 1.2}}>THE SCOTCH IN YOUR BLENDERS PRIDE · CUSTOMS DUTY</div>
      {bar('Deal rate', 75, t.good)}
      {bar('If ruled a "preparation"', 150, t.bad)}
      <div style={{height: 120, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
        <Pop at={at} style={{background: t.bad, color: '#fff', borderRadius: 16, padding: '6px 30px', fontFamily: t.display, fontWeight: 900, fontSize: 92, lineHeight: 1.05}}>2× THE DEAL RATE</Pop>
      </div>
    </AbsoluteFill>
  );
};
