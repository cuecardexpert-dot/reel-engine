import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {Logo} from './Logo';
import {CAPTION_TOP, SAFE, headingStyle, kickerStyle, tone, useTheme, type Tone} from './theme';

export type PlanIcon = 'call' | 'data' | 'sms' | 'network' | 'calendar' | 'gift';

export type PlanBenefit = {
  // Row text, e.g. "Free local + STD calls".
  label: string;
  // Small line under it, e.g. "to any network".
  sub?: string;
  icon?: PlanIcon;
  // Frame the row lands.
  at: number;
  tone?: Tone | string;
};

type Props = {
  kicker?: string;
  title?: string;
  // Operator logo from assets/logos (shown in the ticket header).
  logo?: string;
  // Operator / plan name next to the logo, e.g. "Airtel prepaid".
  operator: string;
  // Small header tag, e.g. "Delhi circle · Dec 2016".
  tag?: string;
  // Price before any flip, e.g. "₹345".
  price: string;
  // New price after `flipAt` (old one is struck through). Omit to keep `price`.
  to?: string;
  flipAt?: number;
  // Chip next to the price after the flip, e.g. "+25%".
  delta?: string;
  // Frame the ticket lands (default 0).
  at?: number;
  // Validity pill under the price, e.g. "28 days".
  validity?: string;
  benefits: PlanBenefit[];
  stamp?: {text: string; at: number; tone?: Tone | string};
  // Footnote under the ticket (source / caveat).
  note?: string;
  tone?: Tone | string;
};

const IconSvg: React.FC<{icon: PlanIcon; c: string; size?: number}> = ({icon, c, size = 56}) => {
  const p = {fill: 'none', stroke: c, strokeWidth: 4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  return (
    <svg width={size} height={size} viewBox="0 0 48 48">
      {icon === 'call' && <path {...p} d="M14 6l6 9-4 4c2 5 6 9 11 11l4-4 9 6-3 7C23 39 9 25 8 9z" />}
      {icon === 'data' && (<g {...p}><path d="M16 38V14M10 20l6-6 6 6" /><path d="M32 10v24M26 28l6 6 6-6" /></g>)}
      {icon === 'sms' && (<g {...p}><path d="M8 10h32v22H20l-8 7v-7H8z" /><path d="M15 19h18M15 25h11" /></g>)}
      {icon === 'network' && (<g {...p}><path d="M24 40V22" /><circle cx={24} cy={19} r={3} /><path d="M16 12a12 12 0 0 0 0 14M32 12a12 12 0 0 1 0 14M10 7a20 20 0 0 0 0 24M38 7a20 20 0 0 1 0 24" /></g>)}
      {icon === 'calendar' && (<g {...p}><rect x={8} y={11} width={32} height={29} rx={4} /><path d="M8 20h32M16 7v8M32 7v8" /></g>)}
      {icon === 'gift' && (<g {...p}><rect x={8} y={18} width={32} height={22} rx={3} /><path d="M6 18h36M24 18v22M24 18c-4-8-12-8-11-2 1 3 7 2 11 2zM24 18c4-8 12-8 11-2-1 3-7 2-11 2z" /></g>)}
    </svg>
  );
};

// Hero: a prepaid recharge plan "ticket" (perforated card): operator header, big price, validity pill,
// benefit rows landing one by one, optional price flip (old struck → new + delta chip) and a stamp.
// Telecom packs, OTT / subscription plans, "what your recharge buys" and tariff-hike stories.
export const RechargePlan: React.FC<Props> = ({kicker, title, logo, operator, tag, price, to, flipAt, delta, at = 0, validity, benefits, stamp, note, tone: tn}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const c = tone(t, tn ?? 'accent');
  const headIn = progress(frame, 0, 14);
  const cardIn = progress(frame, at, 18);
  const flipP = to && flipAt != null ? progress(frame, flipAt, 12) : 0;
  const flipped = flipP >= 0.5;
  const priceScale = to && flipAt != null ? interpolate(flipP, [0, 0.5, 0.8, 1], [1, 0.6, 1.12, 1]) : interpolate(cardIn, [0, 1], [0.7, 1]);
  const chipP = delta && flipAt != null ? progress(frame, flipAt + 6, 10) : 0;
  const stampP = stamp ? progress(frame, stamp.at, 10) : 0;
  const stampC = stamp ? tone(t, stamp.tone ?? 'bad') : c;

  const hasHead = !!(kicker || title);
  const cardTop = hasHead ? SAFE.top + (title ? 230 : 110) : SAFE.top + 40;
  const cardBottom = (note ? CAPTION_TOP - 70 : CAPTION_TOP - 20);
  const cardH = cardBottom - cardTop;
  const W = 1080 - SAFE.side * 2;
  const inv = t.dark ? '#fff' : t.onAccent;
  const shadow = t.hard ? `10px 10px 0 ${t.text}` : t.glow ? `0 0 60px ${c}44` : '0 30px 60px rgba(0,0,0,0.28)';
  const perfY = 360; // perforation line inside the card (below the price block)

  return (
    <AbsoluteFill>
      {hasHead && (
        <div style={{position: 'absolute', top: SAFE.top + 30, left: SAFE.side, right: SAFE.side, ...fadeUp(headIn)}}>
          {kicker && <div style={kickerStyle(t)}>{kicker}</div>}
          {title && <div style={{...headingStyle(t, 70), lineHeight: 1.05, marginTop: 14}}>{title}</div>}
        </div>
      )}

      {/* ticket */}
      <div style={{position: 'absolute', left: SAFE.side, top: cardTop, width: W, height: cardH, opacity: cardIn,
        transform: `translateY(${(1 - cardIn) * 80}px) rotate(${(1 - cardIn) * -3}deg)`,
        background: t.panel, border: `3px solid ${t.hard ? t.text : t.line}`, borderRadius: 34, boxShadow: shadow, overflow: 'hidden'}}>
        {/* header band */}
        <div style={{height: 110, background: c, display: 'flex', alignItems: 'center', gap: 22, padding: '0 34px'}}>
          {logo && (
            <div style={{background: '#fff', borderRadius: 16, padding: '8px 14px', display: 'flex', alignItems: 'center'}}>
              <Logo name={logo} height={56} maxWidth={170} badge="never" />
            </div>
          )}
          <div style={{flex: 1, fontFamily: t.display, fontWeight: 900, fontSize: 44, color: inv, letterSpacing: -0.5, lineHeight: 1}}>{operator}</div>
          {tag && <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 26, color: inv, opacity: 0.9, textAlign: 'right', maxWidth: 300, lineHeight: 1.2, whiteSpace: 'pre-line'}}>{tag}</div>}
        </div>

        {/* price block */}
        <div style={{height: perfY - 110, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30, position: 'relative'}}>
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            {flipped && <div style={{fontFamily: t.body, fontSize: 40, fontWeight: 800, color: t.muted, textDecoration: 'line-through', lineHeight: 1}}>{price}</div>}
            <div style={{fontFamily: t.display, fontWeight: 900, fontSize: flipped ? 150 : 170, lineHeight: 1, letterSpacing: -4,
              color: flipped ? c : t.text, transform: `scale(${priceScale})`}}>{flipped ? to : price}</div>
            {validity && (
              <div style={{marginTop: 12, padding: '8px 22px', borderRadius: 999, border: `3px solid ${t.text}`, fontFamily: t.body, fontWeight: 800, fontSize: 28, color: t.text}}>
                {validity}
              </div>
            )}
          </div>
          {delta && (
            <div style={{opacity: chipP, transform: `scale(${interpolate(chipP, [0, 0.7, 1], [0.3, 1.15, 1])}) rotate(-6deg)`,
              padding: '14px 24px', borderRadius: 999, background: tone(t, 'bad'), color: t.dark ? '#fff' : t.onAccent,
              fontFamily: t.display, fontWeight: 900, fontSize: 52, boxShadow: t.hard ? `5px 5px 0 ${t.text}` : undefined, border: t.hard ? `3px solid ${t.text}` : undefined}}>
              {delta}
            </div>
          )}
        </div>

        {/* perforation */}
        <div style={{position: 'absolute', top: perfY, left: 30, right: 30, borderTop: `4px dashed ${t.line}`}} />
        <div style={{position: 'absolute', top: perfY - 26, left: -28, width: 52, height: 52, borderRadius: 26, background: t.bg, border: `3px solid ${t.hard ? t.text : t.line}`}} />
        <div style={{position: 'absolute', top: perfY - 26, right: -28, width: 52, height: 52, borderRadius: 26, background: t.bg, border: `3px solid ${t.hard ? t.text : t.line}`}} />

        {/* benefits */}
        <div style={{position: 'absolute', top: perfY + 40, left: 40, right: 40, bottom: 30, display: 'flex', flexDirection: 'column', justifyContent: 'space-evenly'}}>
          {benefits.map((b, i) => {
            const p = progress(frame, b.at, 12);
            const bc = tone(t, b.tone ?? 'text');
            return (
              <div key={i} style={{display: 'flex', alignItems: 'center', gap: 26, opacity: p, transform: `translateX(${(1 - p) * 60}px)`}}>
                <div style={{width: 92, height: 92, borderRadius: 24, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: t.panel2, border: `3px solid ${b.tone ? bc : t.line}`}}>
                  <IconSvg icon={b.icon ?? 'gift'} c={b.tone ? bc : c} />
                </div>
                <div style={{minWidth: 0}}>
                  <div style={{fontFamily: t.display, fontWeight: 800, fontSize: 46, color: b.tone ? bc : t.text, lineHeight: 1.08, letterSpacing: -0.5}}>{b.label}</div>
                  {b.sub && <div style={{fontFamily: t.body, fontWeight: 600, fontSize: 28, color: t.muted, marginTop: 6}}>{b.sub}</div>}
                </div>
              </div>
            );
          })}
        </div>

        {stamp && (
          <div style={{position: 'absolute', right: 40, top: perfY - 100, opacity: stampP,
            transform: `rotate(-12deg) scale(${interpolate(stampP, [0, 0.6, 1], [2.2, 0.92, 1])})`,
            padding: '12px 26px', border: `6px solid ${stampC}`, borderRadius: 14, color: stampC,
            fontFamily: t.display, fontWeight: 900, fontSize: 50, letterSpacing: 2, background: t.panel}}>
            {stamp.text}
          </div>
        )}
      </div>

      {note && (
        <div style={{position: 'absolute', left: SAFE.side, right: SAFE.side, top: cardBottom + 16, textAlign: 'center', fontFamily: t.body, fontSize: 26, fontWeight: 600, color: t.muted, opacity: headIn}}>{note}</div>
      )}
    </AbsoluteFill>
  );
};
