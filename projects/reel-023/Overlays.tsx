import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Logo} from '../../templates/Logo';
import {useTheme} from '../../templates/theme';
import {Fine} from '../../templates/reelKit';

// One-off visuals for reel-023 (templates stay locked).

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => 1 - Math.pow(1 - clamp(v), 3);

// Source line at full contrast (bold, text colour at 70%, 36 px), as in reel-022.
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

// Zoom to `scale` around `origin` from frame `at` (6 f), hold `hold` frames (Infinity = stay), ease back (8 f).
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

// Atomberg has no logo in the library (logo-fetch found none): a plain text name badge, never a drawn logo.
export const NameTag: React.FC<{name: string; size?: number}> = ({name, size = 52}) => {
  const t = useTheme();
  return (
    <div style={{display: 'inline-block', padding: `${size * 0.18}px ${size * 0.45}px`, border: `3px solid ${t.text}`, borderRadius: 12,
      fontFamily: t.display, fontWeight: 900, fontSize: size, color: t.text, letterSpacing: 0.5, background: t.panel, lineHeight: 1.1}}>
      {name}
    </div>
  );
};

// Hero: a split AC (indoor unit on the wall, outdoor unit below) in cut-away. The compressor inside the outdoor
// unit glows; refrigerant runs up the pipe and cold air leaves the indoor unit once `flowAt` passes.
// Generic and unbranded. Drawn in a 1080 × 1100 box placed at `top`.
export const ACHero: React.FC<{top?: number; scale?: number; flowAt?: number; glow?: boolean; tag?: {text: string; sub?: string; at: number}; chips?: {text: string; at: number; x: number; y: number}[]}> = ({top = 300, scale = 1, ...rest}) => (
  <div style={{position: 'absolute', top, left: 0, width: 1080, height: 1100, transform: `scale(${scale})`, transformOrigin: '50% 0%'}}>
    <ACHeroInner {...rest} />
  </div>
);

const ACHeroInner: React.FC<{flowAt?: number; glow?: boolean; tag?: {text: string; sub?: string; at: number}; chips?: {text: string; at: number; x: number; y: number}[]}> = ({flowAt = 9999, glow = true, tag, chips = []}) => {
  const top = 0;
  const f = useCurrentFrame();
  const t = useTheme();
  const flow = clamp((f - flowAt) / 10);
  const blade = (f * 9) % 360;
  const pulse = 0.55 + 0.45 * Math.sin(f / 4);
  // Pipe dash offset makes refrigerant "move".
  const dash = -(f * 6) % 60;
  const unit = t.panel;
  const edge = t.text;
  return (
    <div style={{position: 'absolute', top, left: 0, width: 1080, height: 1100}}>
      <svg width={1080} height={1100} viewBox="0 0 1080 1100">
        {/* Wall line */}
        <line x1={60} y1={40} x2={1020} y2={40} stroke={t.line} strokeWidth={4} />
        {/* Indoor unit */}
        <rect x={140} y={70} width={800} height={190} rx={34} fill={unit} stroke={edge} strokeWidth={5} />
        <rect x={190} y={215} width={700} height={14} rx={7} fill={t.panel2} stroke={edge} strokeWidth={2} />
        <circle cx={880} cy={110} r={9} fill={flow > 0 ? t.good : t.muted} />
        {/* Cold air waves */}
        {[0, 1, 2].map((i) => {
          const y = 270 + i * 34 + ((f * 2 + i * 12) % 30);
          return <path key={i} d={`M ${240 + i * 40} ${y} q 70 22 140 0 t 140 0 t 140 0`} fill="none" stroke={t.blue} strokeWidth={6} strokeLinecap="round" opacity={flow * (0.9 - i * 0.2)} />;
        })}
        {/* Pipe from outdoor unit to indoor unit */}
        <path d="M 790 640 L 790 470 L 990 470 L 990 160 L 940 160" fill="none" stroke={t.line} strokeWidth={22} strokeLinejoin="round" />
        <path d="M 790 640 L 790 470 L 990 470 L 990 160 L 940 160" fill="none" stroke={t.blue} strokeWidth={10} strokeLinejoin="round"
          strokeDasharray="30 30" strokeDashoffset={dash} opacity={flow} />
        {/* Outdoor unit */}
        <rect x={110} y={560} width={860} height={500} rx={30} fill={unit} stroke={edge} strokeWidth={6} />
        {/* Fan grille */}
        <circle cx={360} cy={810} r={200} fill={t.panel2} stroke={edge} strokeWidth={5} />
        {[0, 1, 2, 3].map((i) => (
          <circle key={i} cx={360} cy={810} r={50 + i * 45} fill="none" stroke={t.line} strokeWidth={3} />
        ))}
        <g transform={`rotate(${blade} 360 810)`}>
          {[0, 120, 240].map((a) => (
            <path key={a} transform={`rotate(${a} 360 810)`} d="M 360 810 C 330 720, 380 650, 420 660 C 430 720, 400 780, 360 810 Z" fill={t.muted} opacity={0.75} />
          ))}
        </g>
        <circle cx={360} cy={810} r={26} fill={edge} />
        {/* Cut-away window on the right */}
        <rect x={620} y={600} width={310} height={420} rx={18} fill={t.bg2} stroke={edge} strokeWidth={4} strokeDasharray="14 10" />
        {/* Compressor capsule */}
        {glow ? <ellipse cx={775} cy={830} rx={150} ry={190} fill={t.accent} opacity={0.18 + 0.18 * pulse} /> : null}
        <rect x={700} y={690} width={150} height={290} rx={60} fill={glow ? t.accent : t.muted} stroke={edge} strokeWidth={5} />
        <rect x={700} y={760} width={150} height={16} fill={edge} opacity={0.35} />
        <rect x={700} y={900} width={150} height={16} fill={edge} opacity={0.35} />
        <rect x={760} y={640} width={30} height={55} fill={t.line} />
        <rect x={680} y={975} width={190} height={22} rx={8} fill={edge} />
      </svg>
      {/* Label on the compressor */}
      <div style={{position: 'absolute', left: 560, top: 1000 - 2, width: 430, textAlign: 'center', fontFamily: t.kicker, fontWeight: 800, fontSize: 34, letterSpacing: 4, color: t.text}}>
        COMPRESSOR
      </div>
      {tag && f >= tag.at ? (
        <div style={{position: 'absolute', left: 520, top: 470, width: 520, textAlign: 'center', transform: `scale(${0.85 + 0.15 * ease((f - tag.at) / 6)})`}}>
          <div style={{display: 'inline-block', background: t.bad, color: '#fff', fontFamily: t.display, fontWeight: 900, fontSize: 64, padding: '6px 26px', borderRadius: 14, whiteSpace: 'nowrap'}}>{tag.text}</div>
          {tag.sub ? <div style={{marginTop: 8, fontFamily: t.body, fontWeight: 700, fontSize: 30, color: t.text}}>{tag.sub}</div> : null}
        </div>
      ) : null}
      {chips.map((c) => f >= c.at ? (
        <div key={c.text} style={{position: 'absolute', left: c.x, top: c.y, transform: `scale(${0.8 + 0.2 * ease((f - c.at) / 6)})`, transformOrigin: 'left center',
          background: t.text, color: t.bg, fontFamily: t.body, fontWeight: 800, fontSize: 36, padding: '10px 22px', borderRadius: 12, whiteSpace: 'nowrap'}}>
          {c.text}
        </div>
      ) : null)}
    </div>
  );
};

// S01 hook head: both names + the stake/question, full brightness from frame 0.
export const HookHead: React.FC<{top?: number; whyAt: number}> = ({top = 150, whyAt}) => {
  const f = useCurrentFrame();
  const t = useTheme();
  const why = ease((f - whyAt) / 5);
  return (
    <div style={{position: 'absolute', top, left: 60, right: 60, textAlign: 'center', fontFamily: t.display, fontWeight: 900, lineHeight: 1.05}}>
      <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26, marginBottom: 22}}>
        <Logo name="Voltas" height={70} badge="always" maxWidth={330} />
        <span style={{fontSize: 56, color: t.text}}>+</span>
        <NameTag name="Atomberg" size={50} />
      </div>
      <div style={{color: t.text, fontSize: 62}}>
        Up to <span style={{color: t.bad, display: 'inline-block', transform: `scale(${1 + 0.04 * Math.sin(f / 3.2)})`}}>₹200 Cr</span> on your AC's heart.
        <span style={{display: 'inline-block', marginLeft: 16, color: t.accent, opacity: f < whyAt ? 1 : 1, transform: `scale(${1 + 0.35 * (1 - Math.abs(2 * why - 1)) })`}}>Why?</span>
      </div>
    </div>
  );
};

// S08 (split top): what each side brings. Both panels land complete; the active one lights on its word.
export const BringsCard: React.FC<{techAt: number; demandAt: number; sumAt: number}> = ({techAt, demandAt, sumAt}) => {
  const f = useCurrentFrame();
  const t = useTheme();
  const sum = ease((f - sumAt) / 6);
  const panel = (on: boolean, c: string): React.CSSProperties => ({
    flex: 1, background: t.panel, border: `4px solid ${on ? c : t.line}`, borderRadius: 22, padding: '26px 22px', textAlign: 'center',
    transform: `scale(${on ? 1.03 : 1})`, boxShadow: on ? `0 0 30px ${c}55` : 'none',
  });
  const big: React.CSSProperties = {fontFamily: t.display, fontWeight: 900, fontSize: 64, lineHeight: 1.05, marginTop: 18};
  const sub: React.CSSProperties = {fontFamily: t.body, fontWeight: 700, fontSize: 30, color: t.text, marginTop: 10};
  return (
    <AbsoluteFill style={{padding: '150px 60px 40px', display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
      <div style={{textAlign: 'center', fontFamily: t.kicker, fontSize: 32, fontWeight: 800, letterSpacing: 4, color: t.text, marginBottom: 26}}>WHO BRINGS WHAT</div>
      <div style={{display: 'flex', gap: 30}}>
        <div style={panel(f >= techAt, t.accent)}>
          <NameTag name="Atomberg" size={44} />
          <div style={{...big, color: t.accent}}>TECH&shy;NOLOGY</div>
          <div style={sub}>The compressor know-how</div>
        </div>
        <div style={panel(f >= demandAt, t.good)}>
          <div style={{height: 70, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Logo name="Voltas" height={56} badge="always" maxWidth={300} /></div>
          <div style={{...big, color: t.good}}>DEMAND</div>
          <div style={sub}>Anchor customer for the output</div>
        </div>
      </div>
      <div style={{marginTop: 26, textAlign: 'center', height: 80}}>
        {sum > 0 ? (
          <div style={{display: 'inline-block', background: t.text, color: t.bg, fontFamily: t.display, fontWeight: 900, fontSize: 46, padding: '10px 28px', borderRadius: 14, transform: `scale(${0.7 + 0.3 * sum}) rotate(-1.5deg)`}}>
            Design + a guaranteed buyer
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

// S09 hero: one compressor maker fanning out to Voltas and to rival AC brands (unnamed: no rival is reported).
export const FanOut: React.FC<{rivalAt: number}> = ({rivalAt}) => {
  const f = useCurrentFrame();
  const t = useTheme();
  const r = ease((f - rivalAt) / 8);
  const dash = -(f * 5) % 50;
  const card: React.CSSProperties = {position: 'absolute', background: t.panel, border: `4px solid ${t.text}`, borderRadius: 22, textAlign: 'center', padding: '22px 18px'};
  return (
    <AbsoluteFill>
      <div style={{...card, left: 150, top: 230, width: 780 - 36}}>
        <div style={{fontFamily: t.kicker, fontSize: 28, fontWeight: 800, letterSpacing: 4, color: t.text}}>THE NEW COMPRESSOR MAKER</div>
        <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 70, color: t.text, marginTop: 6}}>Atomberg Airtech</div>
        <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 32, color: t.text, marginTop: 4}}>Voltas-controlled · made in India</div>
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <path d="M 540 500 L 540 590 L 290 590 L 290 720" fill="none" stroke={t.good} strokeWidth={12} strokeDasharray="25 25" strokeDashoffset={dash} />
        <path d="M 540 590 L 790 590 L 790 720" fill="none" stroke={t.bad} strokeWidth={12} strokeDasharray="25 25" strokeDashoffset={dash} opacity={r} />
        <circle cx={540} cy={590} r={16} fill={t.text} />
      </svg>
      <div style={{...card, left: 60, top: 730, width: 460 - 36, border: `4px solid ${t.good}`}}>
        <div style={{height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Logo name="Voltas" height={60} badge="always" maxWidth={320} /></div>
        <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 50, color: t.good, marginTop: 10}}>Anchor buyer</div>
        <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 30, color: t.text, marginTop: 6}}>Its own ACs</div>
      </div>
      <div style={{...card, left: 560, top: 730, width: 460 - 36, border: `4px ${r > 0 ? 'solid' : 'dashed'} ${t.bad}`, transform: `scale(${1 + 0.05 * Math.sin(Math.PI * r)})`}}>
        <div style={{height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: t.display, fontWeight: 900, fontSize: 56, color: t.bad}}>? ? ?</div>
        <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 50, color: t.bad, marginTop: 10}}>Rival AC brands</div>
        <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 30, color: t.text, marginTop: 6}}>May buy too</div>
      </div>
      <div style={{position: 'absolute', left: 60, right: 60, top: 1060, textAlign: 'center', opacity: r}}>
        <div style={{display: 'inline-block', background: t.bad, color: '#fff', fontFamily: t.display, fontWeight: 900, fontSize: 52, padding: '10px 30px', borderRadius: 14, transform: `rotate(-2deg) scale(${0.8 + 0.2 * r})`}}>
          Your rival's AC, Voltas's part?
        </div>
      </div>
    </AbsoluteFill>
  );
};

// S04: the stake split. Two big 50% columns (Voltas, Atomberg) feeding one JV box; "up to ₹100 Cr" chips land on "₹100".
export const StakeSplit: React.FC<{moneyAt: number}> = ({moneyAt}) => {
  const f = useCurrentFrame();
  const t = useTheme();
  const m = ease((f - moneyAt) / 6);
  const dash = -(f * 5) % 50;
  const col = (head: React.ReactNode, sub: string, x: number): React.ReactNode => (
    <div style={{position: 'absolute', left: x, top: 250, width: 440, background: t.panel, border: `4px solid ${t.text}`, borderRadius: 22, padding: '24px 16px', textAlign: 'center'}}>
      <div style={{height: 76, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{head}</div>
      <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 28, color: t.text, marginTop: 6}}>{sub}</div>
      <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 130, color: t.accent, lineHeight: 1, marginTop: 10}}>50%</div>
      <div style={{marginTop: 14, height: 62, display: 'flex', justifyContent: 'center'}}>
        <div style={{background: t.good, color: '#fff', fontFamily: t.display, fontWeight: 900, fontSize: 40, padding: '6px 20px', borderRadius: 12, opacity: m, transform: `scale(${0.7 + 0.3 * m})`}}>up to ₹100 Cr</div>
      </div>
    </div>
  );
  return (
    <AbsoluteFill>
      {col(<Logo name="Voltas" height={64} badge="always" maxWidth={330} />, 'AC maker', 60)}
      {col(<NameTag name="Atomberg" size={46} />, 'via Atomberg Innovation', 580)}
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <path d="M 280 690 L 280 790 L 540 790 L 540 880" fill="none" stroke={t.text} strokeWidth={10} strokeDasharray="25 18" strokeDashoffset={dash} />
        <path d="M 800 690 L 800 790 L 540 790" fill="none" stroke={t.text} strokeWidth={10} strokeDasharray="25 18" strokeDashoffset={dash} />
      </svg>
      <div style={{position: 'absolute', left: 90, right: 90, top: 890, background: t.accent, color: t.onAccent, borderRadius: 24, padding: '28px 30px', textAlign: 'center', border: `4px solid ${t.text}`}}>
        <div style={{fontFamily: t.kicker, fontWeight: 800, fontSize: 30, letterSpacing: 4}}>THE JOINT VENTURE</div>
        <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 76, lineHeight: 1.05, marginTop: 6}}>Atomberg Airtech</div>
        <div style={{fontFamily: t.body, fontWeight: 800, fontSize: 34, marginTop: 8}}>Will make room AC compressors in India</div>
      </div>
    </AbsoluteFill>
  );
};

// S03: two-step deal timeline drawn big (fills the frame; Timeline with 2 items sits small).
export const DealSteps: React.FC<{novAt: number}> = ({novAt}) => {
  const f = useCurrentFrame();
  const t = useTheme();
  const k = ease((f - novAt) / 8);
  const row = (date: string, title: string, sub: string, c: string, o: number): React.ReactNode => (
    <div style={{display: 'flex', gap: 34, alignItems: 'flex-start', opacity: o}}>
      <div style={{width: 46, height: 46, borderRadius: 23, background: c, border: `5px solid ${t.text}`, marginTop: 24, flexShrink: 0}} />
      <div style={{flex: 1, background: t.panel, border: `4px solid ${c}`, borderRadius: 22, padding: '24px 30px'}}>
        <div style={{fontFamily: t.kicker, fontWeight: 800, fontSize: 34, letterSpacing: 3, color: c}}>{date}</div>
        <div style={{fontFamily: t.display, fontWeight: 900, fontSize: 66, color: t.text, lineHeight: 1.05, marginTop: 6}}>{title}</div>
        <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 32, color: t.text, marginTop: 8}}>{sub}</div>
      </div>
    </div>
  );
  // Both steps complete from the cut; on "19" the November card pops and a SIGNED stamp lands on it.
  return (
    <div style={{position: 'absolute', top: 280, left: 70, right: 70}}>
      <div style={{position: 'absolute', left: 21, top: 70, width: 6, height: 420, background: t.text}} />
      {row('14 AUG 2026', 'Term sheet', 'Binding, announced with Q1 results', t.text, 1)}
      <div style={{height: 70}} />
      <div style={{position: 'relative', transform: `scale(${1 + 0.04 * k})`, transformOrigin: '30% 50%'}}>
        {row('19 NOV 2026', 'Final JV deal signed', 'Voltas tells NSE & BSE', t.accent, 1)}
        {k > 0 ? (
          <div style={{position: 'absolute', right: 20, top: -40, transform: `rotate(-8deg) scale(${1.6 - 0.6 * k})`, opacity: k,
            border: `6px solid ${t.bad}`, color: t.bad, fontFamily: t.display, fontWeight: 900, fontSize: 60, padding: '4px 22px', borderRadius: 10, background: t.bg}}>
            SIGNED
          </div>
        ) : null}
      </div>
    </div>
  );
};
