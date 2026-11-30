import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {SAFE, kickerStyle, useTheme} from './theme';

// Obviously fake demo values only (test card number, made-up addresses). Never show a real victim's or attacker's data.
type Crypto = {
  mode: 'crypto';
  coin?: string; // "BTC"
  from: string; // address the user meant to pay
  to: string; // address the script swaps in (same length looks best)
  swapAt: number;
};
type Card = {
  mode: 'card';
  // Frame typing starts; fields fill one after another, then the copy flies to the attacker box.
  typeAt: number;
  leakAt: number;
  number?: string;
  expiry?: string;
  cvv?: string;
};
type Props = (Crypto | Card) & {kicker?: string; title?: string; attacker?: string; attackerSub?: string; swapNote?: string};

const W = 1080 - SAFE.side * 2;
const GLYPHS = 'abcdefghjkmnpqrstuvwxyz023456789';

const Field: React.FC<{label: string; value: string; color?: string; mono?: boolean; flash?: number}> = ({label, value, color, mono = true, flash = 0}) => {
  const t = useTheme();
  return (
    <div style={{marginTop: 26}}>
      <div style={{fontFamily: t.body, fontWeight: 700, fontSize: 30, color: t.muted, textTransform: 'uppercase', letterSpacing: 2}}>{label}</div>
      <div style={{marginTop: 10, minHeight: 104, display: 'flex', alignItems: 'center', padding: '0 24px', borderRadius: 14, border: `3px solid ${color ?? t.line}`,
        background: flash > 0 ? `rgba(255,77,109,${0.18 * flash})` : t.bg, fontFamily: mono ? t.mono : t.body, fontSize: 40, color: color ?? t.text, overflow: 'hidden', whiteSpace: 'nowrap'}}>
        {value}
      </div>
    </div>
  );
};

// Hero: a generic payment form being hijacked by an injected script.
// crypto: the wallet address scrambles into the attacker's · card: typed card details get copied out to an attacker box.
export const PaymentHijack: React.FC<Props> = (props) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const enter = progress(frame, 0, 16);
  const top = SAFE.top + (props.kicker ? 90 : 40);
  const attacker = props.attacker ?? 'Attacker server';

  let body: React.ReactNode;
  let leak = 0;
  if (props.mode === 'crypto') {
    const {from, to, swapAt, coin = 'BTC'} = props;
    const p = progress(frame, swapAt, 22);
    // Scramble sweeps left → right: done chars show `to`, the edge flickers, the rest still shows `from`.
    const n = Math.max(from.length, to.length);
    const edge = p * (n + 4);
    const shown = Array.from({length: n}, (_, i) => {
      if (i < edge - 4) return to[i] ?? '';
      if (i < edge) return GLYPHS[(i * 7 + frame * 3) % GLYPHS.length];
      return from[i] ?? '';
    }).join('');
    const swapped = p >= 1;
    leak = p;
    body = (
      <>
        <Field label={`Send ${coin} to`} value={shown} color={p > 0 ? t.bad : undefined} flash={p > 0 && !swapped ? 1 : 0} />
        <div style={{marginTop: 18, display: 'flex', justifyContent: 'space-between', fontFamily: t.body, fontSize: 30, fontWeight: 700}}>
          <span style={{color: t.muted}}>Amount</span>
          <span style={{color: t.text}}>0.05 {coin}</span>
        </div>
        <div style={{marginTop: 30, display: 'flex', gap: 18, alignItems: 'center', opacity: progress(frame, swapAt + 18, 10)}}>
          <div style={{fontFamily: t.mono, fontSize: 28, color: t.muted, textDecoration: 'line-through'}}>{from.slice(0, 12)}…</div>
          <div style={{fontFamily: t.body, fontWeight: 900, fontSize: 32, color: t.bad}}>{props.swapNote ?? "→ attacker's address"}</div>
        </div>
      </>
    );
  } else {
    const {typeAt, leakAt, number = '4111 1111 1111 1111', expiry = '08/29', cvv = '123'} = props;
    const typed = (s: string, start: number, cps = 1.6) => s.slice(0, Math.max(0, Math.floor((frame - start) * cps)));
    const nEnd = typeAt + number.length / 1.6;
    const eEnd = nEnd + 4 + expiry.length / 1.6;
    leak = progress(frame, leakAt, 24);
    const flash = leak > 0 && leak < 1 ? 1 : 0;
    body = (
      <>
        <Field label="Card number" value={typed(number, typeAt)} color={leak > 0 ? t.bad : undefined} flash={flash} />
        <div style={{display: 'flex', gap: 24}}>
          <div style={{flex: 1}}><Field label="Expiry" value={typed(expiry, nEnd + 4)} color={leak > 0 ? t.bad : undefined} flash={flash} /></div>
          <div style={{flex: 1}}><Field label="CVV" value={typed(cvv, eEnd + 4)} color={leak > 0 ? t.bad : undefined} flash={flash} /></div>
        </div>
      </>
    );
  }

  const boxP = progress(frame, (props.mode === 'crypto' ? props.swapAt : props.leakAt) - 6, 12);

  return (
    <AbsoluteFill>
      {props.kicker && <div style={{position: 'absolute', top: SAFE.top + 10, width: '100%', textAlign: 'center', ...kickerStyle(t), ...fadeUp(enter)}}>{props.kicker}</div>}

      <div style={{position: 'absolute', left: SAFE.side, top, width: W, display: 'flex', flexDirection: 'column', alignItems: 'center', ...fadeUp(enter, 60)}}>
        <div style={{...t.card, width: '100%', borderRadius: Math.max(t.radius, 18), padding: '40px 44px 48px', border: leak > 0 ? `3px solid ${t.bad}` : (t.card.border as string)}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <div style={{fontFamily: t.display, fontWeight: t.displayWeight, fontSize: 60, color: t.text}}>{props.title ?? (props.mode === 'crypto' ? 'Crypto payment' : 'Checkout')}</div>
            <div style={{display: 'flex', alignItems: 'center', gap: 10, fontFamily: t.mono, fontSize: 28, color: t.good}}>
              <svg width={24} height={28} viewBox="0 0 28 32"><rect x={3} y={13} width={22} height={17} rx={4} fill={t.good} /><path d="M8 13 V9 a6 6 0 0 1 12 0 V13" stroke={t.good} strokeWidth={4} fill="none" /></svg>
              secure
            </div>
          </div>
          {body}
        </div>

        {/* Connector: dashed line with data packets flowing out to the attacker */}
        <div style={{position: 'relative', width: 8, height: 150, opacity: boxP}}>
          <div style={{position: 'absolute', left: 2, top: 0, bottom: 0, borderLeft: `5px dashed ${t.bad}`}} />
          {[0, 1, 2].map((k) => {
            const q = ((frame + k * 10) % 30) / 30;
            return <div key={k} style={{position: 'absolute', left: -9, top: q * 130, width: 26, height: 26, borderRadius: 6, background: t.bad, opacity: boxP * (1 - q * 0.5),
              boxShadow: t.glow ? `0 0 16px ${t.bad}` : undefined}} />;
          })}
        </div>

        <div style={{opacity: boxP, transform: `scale(${interpolate(boxP, [0, 1], [0.8, 1])})`, display: 'flex', alignItems: 'center', gap: 24, padding: '26px 44px', borderRadius: 18,
          border: `4px dashed ${t.bad}`, background: t.dark ? 'rgba(255,60,90,0.12)' : 'rgba(225,6,0,0.06)'}}>
          <svg width={64} height={58} viewBox="0 0 64 58">
            <path d="M32 3 L61 55 H3 Z" fill={t.bad} stroke={t.bad} strokeWidth={4} strokeLinejoin="round" />
            <rect x={29} y={19} width={6} height={20} rx={3} fill="#FFFFFF" />
            <circle cx={32} cy={46} r={4} fill="#FFFFFF" />
          </svg>
          <div>
            <div style={{fontFamily: t.body, fontWeight: 900, fontSize: 46, color: t.bad}}>{attacker}</div>
            <div style={{fontFamily: t.mono, fontSize: 30, color: t.muted}}>{props.attackerSub ?? (props.mode === 'crypto' ? 'funds land here' : `received ${'•'.repeat(Math.round(leak * 12))}`)}</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
