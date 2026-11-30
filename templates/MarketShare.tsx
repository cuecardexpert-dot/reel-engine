import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress} from './anim';
import {num} from './format';
import {Logo} from './Logo';
import {SAFE, headingStyle, kickerStyle, tone, useTheme, type Tone} from './theme';

export type ShareItem = {name: string; share: number; color?: Tone | string; logo?: string};

type Props = {
  title?: string;
  // Shares in % (any total; a remainder < 100 is shown as "Others" automatically).
  items: ShareItem[];
  mode?: 'donut' | 'bar';
  // Text in the donut hole ("UPI · Oct 2026"); defaults to the leader's share.
  center?: string;
  centerSub?: string;
  // Index of the item to pop out / emphasise.
  focus?: number;
  othersLabel?: string;
  delay?: number;
  source?: string;
};

const PALETTE: (Tone | string)[] = ['accent', 'blue', 'good', 'bad', 'muted'];
const W = 1080 - SAFE.side * 2;

// Who owns the market: an animated donut (or stacked bar) filling slice by slice, plus a legend
// with logos and counting percentages. UPI apps, smartphone brands, cloud providers, quick commerce.
export const MarketShare: React.FC<Props> = ({title, items, mode = 'donut', center, centerSub, focus, othersLabel = 'Others', delay = 4, source}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const total = items.reduce((s, i) => s + i.share, 0);
  const list: (ShareItem & {others?: boolean})[] = total < 99.5 ? [...items, {name: othersLabel, share: 100 - total, color: t.dark ? '#ffffff22' : '#00000018', others: true}] : items;
  const sum = list.reduce((s, i) => s + i.share, 0);
  const fill = interpolate(frame, [delay, delay + 50], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const colorOf = (it: ShareItem & {others?: boolean}, i: number) => (it.others ? (it.color as string) : tone(t, it.color ?? PALETTE[i % PALETTE.length]));
  const leader = items.reduce((a, b) => (b.share > a.share ? b : a), items[0]);
  const appear = progress(frame, 0, 14);

  let acc = 0;
  const slices = list.map((it, i) => {
    const start = acc / sum;
    acc += it.share;
    return {it, i, start, end: acc / sum};
  });

  const R = 300;
  const SW = 120;
  const C = 2 * Math.PI * R;

  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: SAFE.top + 10}}>
      {title && <div style={{...fadeUp(appear), ...kickerStyle(t), textAlign: 'center', marginBottom: 20}}>{title}</div>}

      {mode === 'donut' ? (
        <div style={{position: 'relative', width: 2 * R + SW + 40, height: 2 * R + SW + 40, opacity: appear}}>
          <svg width="100%" height="100%" viewBox={`${-R - SW / 2 - 20} ${-R - SW / 2 - 20} ${2 * R + SW + 40} ${2 * R + SW + 40}`} style={{transform: 'rotate(-90deg)', overflow: 'visible'}}>
            <circle r={R} fill="none" stroke={t.dark ? '#ffffff0d' : '#0000000a'} strokeWidth={SW} />
            {slices.map(({it, i, start, end}) => {
              const shown = Math.max(0, Math.min(end, fill) - start);
              if (shown <= 0) return null;
              const pop = focus === i ? progress(frame, delay + 56, 12) : 0;
              const mid = (start + end) / 2;
              const dx = Math.cos(mid * 2 * Math.PI) * 26 * pop;
              const dy = Math.sin(mid * 2 * Math.PI) * 26 * pop;
              const c = colorOf(it, i);
              return (
                <circle
                  key={it.name} r={R} fill="none" stroke={c} strokeWidth={SW + pop * 16}
                  strokeDasharray={`${Math.max(0, shown * C - 6)} ${C}`} strokeDashoffset={-start * C}
                  transform={`translate(${dx} ${dy})`}
                  style={{filter: t.glow && !it.others ? `drop-shadow(0 0 18px ${c}88)` : undefined}}
                />
              );
            })}
            {t.hard && <circle r={R + SW / 2} fill="none" stroke={t.text} strokeWidth={5} />}
            {t.hard && <circle r={R - SW / 2} fill="none" stroke={t.text} strokeWidth={5} />}
          </svg>
          <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center'}}>
            <div style={{...headingStyle(t, center ? 64 : 130), color: center ? t.text : tone(t, leader.color ?? PALETTE[items.indexOf(leader) % PALETTE.length]), opacity: progress(frame, delay + 30, 14), maxWidth: 2 * R - SW - 20}}>
              {center ?? `${num(leader.share * Math.min(1, fill * 1.2), leader.share % 1 ? 1 : 0)}%`}
            </div>
            <div style={{fontFamily: t.body, fontSize: 32, fontWeight: 700, color: t.muted, marginTop: 6, opacity: progress(frame, delay + 36, 14)}}>{centerSub ?? (center ? '' : leader.name)}</div>
          </div>
        </div>
      ) : (
        <div style={{width: W, height: 150, marginTop: 40, display: 'flex', borderRadius: t.hard ? 0 : 24, overflow: 'hidden', border: t.hard ? `5px solid ${t.text}` : undefined, background: t.dark ? '#ffffff0d' : '#0000000a'}}>
          {slices.map(({it, i, start, end}) => {
            const shown = Math.max(0, Math.min(end, fill) - start);
            return (
              <div key={it.name} style={{width: `${shown * 100}%`, height: '100%', background: colorOf(it, i), borderRight: shown > 0 && i < slices.length - 1 ? `4px solid ${t.hard ? t.text : t.bg}` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
                {it.share >= 12 && <span style={{fontFamily: t.display, fontWeight: 900, fontSize: 46, color: it.others ? t.muted : t.onAccent, opacity: progress(frame, delay + 20 + i * 8, 10)}}>{Math.round(it.share)}%</span>}
              </div>
            );
          })}
        </div>
      )}

      <div style={{width: W, marginTop: mode === 'donut' ? 24 : 60, display: 'grid', gridTemplateColumns: list.length > 3 ? '1fr 1fr' : '1fr', gap: '18px 30px'}}>
        {slices.map(({it, i, start}) => {
          const p = progress(frame, delay + start * 50, 14);
          const c = colorOf(it, i);
          const focused = focus === i;
          return (
            <div key={it.name} style={{...fadeUp(p, 20), display: 'flex', alignItems: 'center', gap: 16, padding: '14px 20px', borderRadius: Math.min(t.radius, 20), background: focused ? `${c}22` : t.panel, border: `2px solid ${focused ? c : t.hard ? t.text : t.line}`}}>
              <span style={{width: 22, height: 22, borderRadius: t.hard ? 2 : 11, background: c, flexShrink: 0, border: it.others ? `2px solid ${t.muted}` : undefined}} />
              {it.logo ? <Logo name={it.logo} height={40} maxWidth={150} /> : <span style={{fontFamily: t.body, fontSize: 32, fontWeight: 700, color: t.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{it.name}</span>}
              <span style={{marginLeft: 'auto', fontFamily: t.display, fontSize: 40, fontWeight: 900, color: it.others ? t.muted : c, fontVariantNumeric: 'tabular-nums'}}>{num(it.share * p, it.share % 1 ? 1 : 0)}%</span>
            </div>
          );
        })}
      </div>
      {source && <div style={{...fadeUp(progress(frame, delay + 50, 14)), marginTop: 22, fontFamily: t.mono, fontSize: 26, color: t.muted}}>Source: {source}</div>}
    </AbsoluteFill>
  );
};
