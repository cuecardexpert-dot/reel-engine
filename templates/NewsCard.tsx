import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {fadeUp, progress, useEnter} from './anim';
import {Logo} from './Logo';
import {SAFE, headingStyle, useTheme} from './theme';

// Shows what someone else published, always with its source on screen. Generic frames only:
// never copy a site's or app's exact UI, and never invent a quote or post — use real, verified text.
type Common = {
  // Outlet or platform shown as the source line ("Economic Times", "Reuters", "Company filing").
  source: string;
  date?: string;
  // Phrase inside the main text that gets a marker sweep.
  highlight?: string;
  delay?: number;
  // Small tilt for a "pinned clipping" feel (defaults on hard themes).
  tilt?: number;
};
type HeadlineVariant = Common & {variant?: 'headline'; headline: string; deck?: string; logo?: string; tag?: string};
type PostVariant = Common & {variant: 'post'; author: string; handle?: string; text: string; avatar?: string; logo?: string; verified?: boolean; stats?: string};
type ScreenshotVariant = Common & {variant: 'screenshot'; image: string; url?: string; caption?: string; imageHeight?: number};
type Props = HeadlineVariant | PostVariant | ScreenshotVariant;

const W = 1080 - SAFE.side * 2;

const Marked: React.FC<{text: string; highlight?: string; frame: number; at: number; style: React.CSSProperties}> = ({text, highlight, frame, at, style}) => {
  const t = useTheme();
  const i = highlight ? text.indexOf(highlight) : -1;
  const sweep = progress(frame, at, 14);
  if (i < 0) return <div style={style}>{text}</div>;
  return (
    <div style={style}>
      {text.slice(0, i)}
      <span
        style={{
          backgroundImage: `linear-gradient(${t.highlight}, ${t.highlight})`, backgroundRepeat: 'no-repeat', backgroundSize: `${sweep * 100}% 100%`,
          color: sweep > 0.5 ? t.onHighlight : undefined, padding: '0 4px', boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone',
        }}
      >
        {highlight}
      </span>
      {text.slice(i + highlight!.length)}
    </div>
  );
};

export const NewsCard: React.FC<Props> = (props) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const delay = props.delay ?? 2;
  const enter = useEnter(delay);
  const tilt = props.tilt ?? (t.hard ? -1.5 : 0);
  const sourceIn = progress(frame, delay + 20, 12);
  const card: React.CSSProperties = {
    width: W, borderRadius: t.radius, ...t.card, overflow: 'hidden',
    opacity: enter, transform: `translateY(${(1 - enter) * 140}px) rotate(${tilt * enter}deg) scale(${0.94 + 0.06 * enter})`,
  };
  const sourceLine = (
    <div style={{...fadeUp(sourceIn, 16), display: 'flex', alignItems: 'center', gap: 12, marginTop: 26, fontFamily: t.mono, fontSize: 26, fontWeight: 700, color: t.muted, letterSpacing: 1}}>
      <span style={{padding: '4px 12px', borderRadius: 6, background: t.text, color: t.bg, letterSpacing: 2}}>SOURCE</span>
      {props.source}
      {props.date ? ` · ${props.date}` : ''}
    </div>
  );

  if (props.variant === 'post') {
    const initials = props.author.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
    return (
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 240}}>
        <div style={{...card, padding: 48}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
            {props.avatar ? (
              <Img src={staticFile(props.avatar)} style={{width: 96, height: 96, borderRadius: 48, objectFit: 'cover', border: `3px solid ${t.line}`}} />
            ) : props.logo ? (
              <div style={{width: 96, height: 96, borderRadius: 48, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: `2px solid ${t.line}`}}>
                <Logo name={props.logo} height={44} badge="never" maxWidth={76} />
              </div>
            ) : (
              <div style={{width: 96, height: 96, borderRadius: 48, background: t.accent, color: t.onAccent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: t.display, fontWeight: 800, fontSize: 40}}>{initials}</div>
            )}
            <div>
              <div style={{display: 'flex', alignItems: 'center', gap: 10, fontFamily: t.body, fontSize: 38, fontWeight: 800, color: t.text}}>
                {props.author}
                {props.verified && (
                  <svg width="34" height="34" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="11" fill={t.blue} />
                    <path d="M7 12.5l3.2 3.2L17 9" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
              {props.handle && <div style={{fontFamily: t.body, fontSize: 30, fontWeight: 500, color: t.muted}}>{props.handle}</div>}
            </div>
          </div>
          <Marked
            text={props.text}
            highlight={props.highlight}
            frame={frame}
            at={delay + 26}
            style={{...fadeUp(progress(frame, delay + 8, 14), 20), fontFamily: t.body, fontSize: 46, fontWeight: 600, lineHeight: 1.35, color: t.text, marginTop: 30}}
          />
          {props.stats && <div style={{marginTop: 26, paddingTop: 22, borderTop: `2px solid ${t.line}`, fontFamily: t.body, fontSize: 28, fontWeight: 600, color: t.muted}}>{props.stats}</div>}
          {sourceLine}
        </div>
      </AbsoluteFill>
    );
  }

  if (props.variant === 'screenshot') {
    return (
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 240}}>
        <div style={card}>
          <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '18px 24px', background: t.panel2, borderBottom: `2px solid ${t.line}`}}>
            {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
              <span key={c} style={{width: 18, height: 18, borderRadius: 9, background: t.hard ? t.text : c}} />
            ))}
            {props.url && (
              <div style={{flex: 1, marginLeft: 14, padding: '8px 18px', borderRadius: 999, background: t.panel, fontFamily: t.mono, fontSize: 26, color: t.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
                🔒 {props.url}
              </div>
            )}
          </div>
          <div style={{position: 'relative', height: props.imageHeight ?? 820, overflow: 'hidden', background: '#fff'}}>
            {/* Slow scroll so a still screenshot feels alive. */}
            <Img src={staticFile(props.image)} style={{width: '100%', transform: `translateY(${-progress(frame, delay + 10, 120) * 60}px) scale(1.02)`}} />
          </div>
          <div style={{padding: '8px 34px 30px'}}>
            {props.caption && (
              <Marked text={props.caption} highlight={props.highlight} frame={frame} at={delay + 26} style={{...headingStyle(t, 42), marginTop: 22}} />
            )}
            {sourceLine}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 240}}>
      <div style={{...card, padding: 52}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, paddingBottom: 24, borderBottom: `${t.hard ? 4 : 2}px solid ${t.hard ? t.text : t.line}`}}>
          {props.logo ? (
            <Logo name={props.logo} height={56} />
          ) : (
            <div style={{fontFamily: t.display, fontWeight: t.displayWeight, fontSize: 40, color: t.text, letterSpacing: -0.5}}>{props.source}</div>
          )}
          {props.tag && (
            <div style={{padding: '8px 18px', borderRadius: t.hard ? 0 : 8, background: t.bad, color: '#fff', fontFamily: t.kicker, fontSize: 26, fontWeight: 800, letterSpacing: 3, textTransform: 'uppercase'}}>
              {props.tag}
            </div>
          )}
        </div>
        <Marked text={props.headline} highlight={props.highlight} frame={frame} at={delay + 24} style={{...fadeUp(progress(frame, delay + 6, 14), 24), ...headingStyle(t, 72), marginTop: 30}} />
        {props.deck && <div style={{...fadeUp(progress(frame, delay + 14, 14), 20), fontFamily: t.body, fontSize: 36, fontWeight: 500, color: t.muted, lineHeight: 1.35, marginTop: 22}}>{props.deck}</div>}
        {sourceLine}
      </div>
    </AbsoluteFill>
  );
};
