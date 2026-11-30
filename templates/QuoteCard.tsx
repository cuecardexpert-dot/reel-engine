import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {fadeUp, progress, useEnter} from './anim';
import {Logo} from './Logo';
import {SAFE, headingStyle, useTheme} from './theme';

type Props = {
  // Exact, verified wording only. Shorten with "…", never paraphrase inside quote marks.
  quote: string;
  name: string;
  role?: string; // "CEO, Zerodha"
  // Photo path under assets/ (only with rights to use it); initials badge otherwise.
  photo?: string;
  logo?: string;
  // Phrase in the quote that gets the marker / accent.
  highlight?: string;
  // Where/when it was said ("Podcast · Nov 2026").
  source?: string;
  delay?: number;
};

const W = 1080 - SAFE.side * 2;

// Big pull-quote: oversized quote mark, words landing one by one, highlighted phrase,
// speaker strip with photo or initials and company logo. CEO statements, founder interviews.
export const QuoteCard: React.FC<Props> = ({quote, name, role, photo, logo, highlight, source, delay = 4}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const mark = useEnter(delay, 14);
  const words = quote.split(/\s+/);
  const hiWords = highlight ? highlight.split(/\s+/) : [];
  // Index range of the highlighted phrase.
  let hiStart = -1;
  if (hiWords.length) {
    for (let i = 0; i + hiWords.length <= words.length; i++) {
      if (hiWords.every((w, k) => words[i + k].replace(/[^\p{L}\p{N}]/gu, '').toLowerCase() === w.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase())) {
        hiStart = i;
        break;
      }
    }
  }
  const per = Math.max(1.2, Math.min(3, 40 / words.length));
  const textEnd = delay + 8 + words.length * per;
  const speaker = progress(frame, textEnd + 4, 14);
  const size = quote.length > 140 ? 56 : quote.length > 80 ? 66 : 78;
  const initials = name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 240}}>
      <div style={{position: 'relative', width: W, padding: '90px 56px 50px', borderRadius: t.radius, ...t.card}}>
        <div
          style={{
            position: 'absolute', top: -70, left: 40, fontFamily: t.display, fontWeight: 900, fontSize: 300, lineHeight: 1, color: t.accent,
            opacity: mark, transform: `scale(${0.5 + 0.5 * mark}) rotate(${(1 - mark) * -20}deg)`, transformOrigin: 'left bottom',
            textShadow: t.glow ? `0 0 50px ${t.accent}88` : t.hard ? `6px 6px 0 ${t.text}` : undefined,
          }}
        >
          “
        </div>
        <div style={{...headingStyle(t, size), lineHeight: 1.22}}>
          {words.map((w, i) => {
            const p = progress(frame, delay + 8 + i * per, 8);
            const hot = hiStart >= 0 && i >= hiStart && i < hiStart + hiWords.length;
            const sweep = progress(frame, textEnd, 12);
            return (
              <span key={i}>
                <span
                  style={{
                    display: 'inline-block', ...fadeUp(p, 24), color: hot ? (t.hard ? t.onHighlight : t.accent) : undefined,
                    backgroundImage: hot && t.hard ? `linear-gradient(${t.highlight}, ${t.highlight})` : undefined,
                    backgroundRepeat: 'no-repeat', backgroundSize: `${sweep * 100}% 100%`,
                  }}
                >
                  {w}
                </span>{' '}
              </span>
            );
          })}
        </div>
        <div style={{...fadeUp(speaker, 20), display: 'flex', alignItems: 'center', gap: 22, marginTop: 44, paddingTop: 30, borderTop: `2px solid ${t.hard ? t.text : t.line}`}}>
          {photo ? (
            <Img src={staticFile(photo)} style={{width: 110, height: 110, borderRadius: t.hard ? 8 : 55, objectFit: 'cover', border: `4px solid ${t.accent}`}} />
          ) : (
            <div style={{width: 110, height: 110, borderRadius: t.hard ? 8 : 55, background: t.accent, color: t.onAccent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: t.display, fontWeight: 900, fontSize: 44, border: t.hard ? `4px solid ${t.text}` : undefined}}>
              {initials}
            </div>
          )}
          <div style={{flex: 1, minWidth: 0}}>
            <div style={{fontFamily: t.body, fontSize: 40, fontWeight: 800, color: t.text}}>{name}</div>
            {role && <div style={{fontFamily: t.body, fontSize: 30, fontWeight: 600, color: t.muted}}>{role}</div>}
          </div>
          {logo && <Logo name={logo} height={56} maxWidth={200} />}
        </div>
        {source && <div style={{...fadeUp(progress(frame, textEnd + 10, 12)), marginTop: 18, fontFamily: t.mono, fontSize: 26, color: t.muted}}>{source}</div>}
      </div>
    </AbsoluteFill>
  );
};
