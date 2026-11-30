import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {SAFE, headingStyle, kickerStyle, tone, useTheme, type Tone} from './theme';

type Beat = {text: string; at: number; tone?: Tone | string};
type PackState = {count: number; label: string};

type Props = {
  kicker?: string;
  title?: string;
  // Price on the tag; it never changes (that's the point).
  price: string;
  from: PackState;
  to?: PackState;
  // Frame the biscuits start dropping out (one every `step` frames) and the pack narrows.
  shrinkAt?: number;
  step?: number;
  // Frame the price tag pins on (default 6).
  priceAt?: number;
  // Pulse the grams label (e.g. "check this").
  focusAt?: number;
  chips?: Beat[];
  stamp?: Beat;
  note?: string;
};

// Hero: a generic, unbranded snack pack with a fixed price tag. The window shows the biscuits inside;
// at `shrinkAt` they drop out one by one and the pack narrows while the price stays put (shrinkflation,
// grammage cuts, "same price, less product"). Label it illustrative unless the counts are real.
export const PackShrink: React.FC<Props> = ({kicker, title, price, from, to, shrinkAt = 9999, step = 6, priceAt = 6, focusAt, chips = [], stamp, note}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const target = to ?? from;
  const lost = Math.max(0, from.count - target.count);
  const shrink = lost ? progress(frame, shrinkAt, Math.max(12, lost * step + 10)) : 0;
  const packW = interpolate(shrink, [0, 1], [820, 820 * Math.max(0.55, target.count / from.count)]);
  const packH = 500;
  const bW = 66;
  const gone = (i: number) => (i >= target.count ? progress(frame, shrinkAt + (from.count - 1 - i) * step, 12) : 0);
  const shownLabel = shrink > 0.5 ? target.label : from.label;
  const enter = progress(frame, 0, 14);
  const tagP = progress(frame, priceAt, 10);
  const pulse = focusAt != null && frame >= focusAt ? 1 + 0.06 * Math.sin((frame - focusAt) / 3) * Math.max(0, 1 - (frame - focusAt) / 60) : 1;
  const focusP = focusAt != null ? progress(frame, focusAt, 10) : 0;
  const ink = t.hard ? t.text : t.line;
  const packFill = t.dark ? t.panel2 : t.panel;
  const stampP = stamp ? progress(frame, stamp.at, 8) : 0;

  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: SAFE.top + 30}}>
      {kicker && <div style={{...kickerStyle(t), ...fadeUp(enter, 20)}}>{kicker}</div>}
      {title && <div style={{...headingStyle(t, 66), ...fadeUp(enter, 30), marginTop: 14, textAlign: 'center', maxWidth: 920}}>{title}</div>}

      <div style={{position: 'relative', width: 940, height: packH + 70, marginTop: 36, ...fadeUp(enter, 60)}}>
        {/* Pack */}
        <div
          style={{
            position: 'absolute', left: (940 - packW) / 2, top: 40, width: packW, height: packH,
            background: packFill, border: `5px solid ${ink}`, borderRadius: 34,
            boxShadow: t.hard ? `12px 12px 0 ${t.text}` : `0 30px 80px rgba(0,0,0,${t.dark ? 0.5 : 0.15})`,
            overflow: 'hidden',
          }}
        >
          {/* Crimped ends */}
          {[0, 1].map((k) => (
            <div key={k} style={{position: 'absolute', left: 0, right: 0, [k ? 'bottom' : 'top']: 0, height: 34,
              background: `repeating-linear-gradient(90deg, ${t.accent} 0 14px, ${t.accent}cc 14px 28px)`}} />
          ))}
          <div style={{position: 'absolute', top: 52, left: 0, right: 0, textAlign: 'center', fontFamily: t.display, fontWeight: 900, fontSize: 56, color: t.text, letterSpacing: 2}}>
            BISCUITS
          </div>
          {/* Window */}
          <div
            style={{
              position: 'absolute', left: 40, right: 40, top: 140, height: 200, borderRadius: 100,
              background: t.dark ? t.bg : t.bg2, border: `4px solid ${ink}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0, overflow: 'hidden',
            }}
          >
            {Array.from({length: from.count}).map((_, i) => {
              const g = gone(i);
              return (
                <div key={i} style={{
                  width: interpolate(g, [0, 1], [bW, 0]), height: 160, flexShrink: 0, display: 'flex', justifyContent: 'center',
                  opacity: 1 - g, transform: `translateY(${g * -160}px) rotate(${g * 40}deg)`,
                }}>
                  <div style={{width: 54, height: 160, borderRadius: 27, background: '#C98B3E', border: '3px solid #8A5A22',
                    backgroundImage: 'radial-gradient(#8A5A22 2.5px, transparent 3px)', backgroundSize: '18px 22px', backgroundPosition: '9px 8px'}} />
                </div>
              );
            })}
          </div>
          {/* Grams label */}
          <div style={{position: 'absolute', bottom: 52, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
            <div style={{
              fontFamily: t.body, fontWeight: 800, fontSize: 40, padding: '10px 28px', borderRadius: 14,
              color: focusP > 0 ? t.onHighlight : t.text, background: focusP > 0 ? t.highlight : 'transparent',
              border: `3px solid ${focusP > 0 ? t.highlight : ink}`, transform: `scale(${pulse})`, whiteSpace: 'nowrap',
            }}>
              {shownLabel}
            </div>
          </div>
        </div>

        {/* Price tag: fixed */}
        <div
          style={{
            position: 'absolute', right: (940 - packW) / 2 - 30, top: 0, padding: '14px 34px', borderRadius: 18,
            background: t.accent, color: t.onAccent, fontFamily: t.display, fontWeight: 900, fontSize: 84,
            border: t.hard ? `5px solid ${t.text}` : undefined, boxShadow: t.hard ? `8px 8px 0 ${t.text}` : '0 16px 40px rgba(0,0,0,.3)',
            opacity: tagP, transform: `rotate(${interpolate(tagP, [0, 1], [-30, 8])}deg) scale(${interpolate(tagP, [0, 1], [1.8, 1])})`,
          }}
        >
          {price}
        </div>

        {stamp && (
          <div style={{
            position: 'absolute', left: 0, right: 0, top: 210, textAlign: 'center', pointerEvents: 'none',
            opacity: stampP, transform: `rotate(-8deg) scale(${interpolate(stampP, [0, 1], [2.4, 1])})`,
          }}>
            <span style={{fontFamily: t.display, fontWeight: 900, fontSize: 80, padding: '6px 30px', color: tone(t, stamp.tone ?? 'bad'),
              border: `7px solid ${tone(t, stamp.tone ?? 'bad')}`, borderRadius: 14, background: t.dark ? `${t.bg}dd` : `${t.bg}ee`}}>{stamp.text}</span>
          </div>
        )}
      </div>

      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 18, maxWidth: 940, marginTop: 10}}>
        {chips.map((c, i) => {
          const p = progress(frame, c.at, 10);
          return (
            <div key={i} style={{...fadeUp(p, 24), fontFamily: t.body, fontWeight: 700, fontSize: 38, padding: '12px 26px', borderRadius: 999,
              color: tone(t, c.tone ?? 'text'), background: t.panel, border: `3px solid ${t.hard ? t.text : tone(t, c.tone ?? 'muted')}`}}>
              {c.text}
            </div>
          );
        })}
      </div>
      {note && <div style={{position: 'absolute', top: 1250, left: 80, right: 80, textAlign: 'center', fontFamily: t.body, fontSize: 28, color: t.muted}}>{note}</div>}
    </AbsoluteFill>
  );
};
