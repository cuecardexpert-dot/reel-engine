import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {fadeUp, progress, useEnter} from './anim';
import {SAFE, tone, useTheme, type Tone} from './theme';

type Props = {
  // Regulator as TEXT ("Securities and Exchange Board of India"). Never an emblem or seal.
  regulator: string;
  short?: string; // "SEBI" — shown as the tag
  kind?: string; // "Final order", "Circular", "Show-cause notice", "Press release"
  refNo?: string; // order / circular number
  date: string;
  // "In the matter of …"
  matter?: string;
  // Verbatim excerpt from the document (paragraphs). Exact wording only; use "…" for cuts.
  excerpt: string[];
  // Exact phrase inside the excerpt to sweep with a highlighter.
  highlight?: string;
  // Stamp on the document ("₹10 CR PENALTY", "BANNED 2 YEARS").
  stamp?: {text: string; at?: number; color?: Tone | string};
  // Fairness: the company's response or caveat, shown under the document.
  response?: {who: string; text: string};
  source: string; // "sebi.gov.in · order dated 14 Nov 2026"
  delay?: number;
};

const W = 1080 - SAFE.side * 2;
// A document looks like paper in every theme.
const PAPER = '#fbfaf5';
const INK = '#1b1b1f';
const FADED = '#6b6b72';
// Fraunces is loaded by theme.ts for every reel; Georgia is only a fallback.
const SERIF = 'Fraunces, Georgia, "Times New Roman", serif';

// A regulator's order / circular as a paper document: header with the regulator's name (text only),
// type + reference + date, an exact excerpt that types in line by line, a highlighter sweep on the key phrase,
// an optional stamp, the company's response underneath and the source line. RBI, SEBI, CCI, TRAI, MCA, courts.
export const RegulatorOrder: React.FC<Props> = ({regulator, short, kind = 'Order', refNo, date, matter, excerpt, highlight, stamp, response, source, delay = 2}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const doc = useEnter(delay);
  const paraStart = delay + 16;
  const paraGap = 12;
  const hlAt = paraStart + excerpt.length * paraGap + 4;
  const hl = progress(frame, hlAt, 18);
  const stampAt = stamp?.at ?? hlAt + 22;
  const stampP = stamp ? progress(frame, stampAt, 7) : 0;
  const sc = tone(t, stamp?.color ?? 'bad');
  const resp = useEnter(stampAt + 14, 16);
  const marker = t.highlight && t.highlight !== PAPER ? t.highlight : '#ffd84d';

  const renderPara = (p: string) => {
    if (!highlight || !p.includes(highlight)) return p;
    const [a, ...rest] = p.split(highlight);
    return (
      <>
        {a}
        <span
          style={{
            backgroundImage: `linear-gradient(${marker}, ${marker})`, backgroundRepeat: 'no-repeat', backgroundSize: `${hl * 100}% 78%`,
            backgroundPosition: '0 70%', fontWeight: 800, color: INK, padding: '0 3px', boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone',
          }}
        >
          {highlight}
        </span>
        {rest.join(highlight)}
      </>
    );
  };

  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: SAFE.top + 10}}>
      <div
        style={{
          position: 'relative', width: W, padding: stamp ? '44px 48px 130px' : '44px 48px 40px', boxSizing: 'border-box', background: PAPER, color: INK, borderRadius: t.hard ? 4 : 10,
          border: t.hard ? `4px solid ${t.text}` : '1px solid rgba(0,0,0,0.08)', boxShadow: t.hard ? `10px 10px 0 ${t.text}` : '0 30px 80px rgba(0,0,0,0.35)',
          opacity: doc, transform: `translateY(${(1 - doc) * 140}px) rotate(${(1 - doc) * -3}deg)`,
        }}
      >
        <div style={{display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 20}}>
          <div style={{fontFamily: SERIF, fontSize: 34, fontWeight: 700, lineHeight: 1.2, maxWidth: 640}}>{regulator}</div>
          {short && <div style={{padding: '6px 16px', border: `3px solid ${INK}`, borderRadius: 6, fontFamily: t.mono, fontSize: 26, fontWeight: 800, letterSpacing: 2, whiteSpace: 'nowrap'}}>{short}</div>}
        </div>
        <div style={{display: 'flex', flexWrap: 'wrap', gap: '6px 22px', marginTop: 16, fontFamily: t.mono, fontSize: 26, fontWeight: 700, color: FADED, letterSpacing: 0.5}}>
          <span style={{color: INK, textTransform: 'uppercase', letterSpacing: 2}}>{kind}</span>
          {refNo && <span>{refNo}</span>}
          <span>{date}</span>
        </div>
        <div style={{height: 3, background: INK, margin: '22px 0 6px'}} />
        <div style={{height: 1, background: INK, marginBottom: 22}} />
        {matter && <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 28, color: FADED, marginBottom: 18, ...fadeUp(progress(frame, delay + 10, 12), 10)}}>{matter}</div>}

        {excerpt.map((p, i) => (
          <p key={i} style={{margin: '0 0 18px', fontFamily: SERIF, fontSize: 34, lineHeight: 1.45, color: INK, ...fadeUp(progress(frame, paraStart + i * paraGap, 12), 14)}}>
            {renderPara(p)}
          </p>
        ))}

        {stamp && stampP > 0 && (
          <div
            style={{
              position: 'absolute', right: 40, bottom: 34, transform: `rotate(-12deg) scale(${1.9 - 0.9 * stampP})`, transformOrigin: 'center', opacity: stampP * 0.92,
              padding: '10px 26px', border: `7px solid ${sc}`, borderRadius: 10, color: sc, fontFamily: t.display, fontWeight: 900, fontSize: 54,
              letterSpacing: 3, whiteSpace: 'nowrap', textTransform: 'uppercase', mixBlendMode: 'multiply',
            }}
          >
            {stamp.text}
          </div>
        )}
      </div>

      {response && (
        <div
          style={{
            width: W - 60, marginTop: 26, padding: '20px 26px', boxSizing: 'border-box', borderRadius: Math.min(16, t.radius), ...t.card,
            borderLeft: `8px solid ${t.blue}`, opacity: resp, transform: `translateY(${(1 - resp) * 30}px)`,
          }}
        >
          <div style={{fontFamily: t.mono, fontSize: 26, fontWeight: 800, color: t.blue, letterSpacing: 2, textTransform: 'uppercase'}}>{response.who}</div>
          <div style={{fontFamily: t.body, fontSize: 30, fontWeight: 600, color: t.text, lineHeight: 1.3, marginTop: 6}}>{response.text}</div>
        </div>
      )}

      <div style={{...fadeUp(progress(frame, delay + 24, 12), 10), display: 'flex', alignItems: 'center', gap: 12, marginTop: 22, fontFamily: t.mono, fontSize: 26, fontWeight: 700, color: t.muted, letterSpacing: 1, maxWidth: W}}>
        <span style={{padding: '4px 12px', borderRadius: 6, background: t.text, color: t.bg, letterSpacing: 2}}>SOURCE</span>
        {source}
      </div>
    </AbsoluteFill>
  );
};
