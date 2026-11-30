import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CAPTION_TOP, SAFE, tone, useTheme, type Tone} from './theme';

// Big kinetic typography in the middle of the frame: each word (or short phrase) pops in on the frame it's spoken
// (pass `at` from reelKit's at()), stacked in lines that fill the band above the captions. Emphasised words are larger
// and coloured. For the punchline, the twist, the "so what" — 3 to 9 words, never a paragraph.
type Word = {text: string; at: number; emph?: boolean; color?: Tone | string; br?: boolean};
type Props = {words: Word[]; align?: 'center' | 'left'};

export const KineticLine: React.FC<Props> = ({words, align = 'center'}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  // Group into lines at `br` (or every ~2 words).
  const lines: Word[][] = [[]];
  words.forEach((w, i) => {
    lines[lines.length - 1].push(w);
    if (w.br || (lines[lines.length - 1].length >= 2 && i < words.length - 1 && !words.some((x) => x.br))) lines.push([]);
  });
  const rows = lines.filter((l) => l.length);
  const longest = Math.max(...rows.map((l) => l.map((w) => w.text).join(' ').length));
  const base = Math.min(200, Math.max(96, ((1700 / Math.max(4, longest)) * 0.64) / Math.max(0.64, t.displayWidth)));
  const band = CAPTION_TOP - SAFE.top;
  return (
    <AbsoluteFill style={{top: SAFE.top, height: band, bottom: undefined, justifyContent: 'center', alignItems: align === 'center' ? 'center' : 'flex-start', padding: `0 ${SAFE.side}px`}}>
      {rows.map((row, r) => (
        <div key={r} style={{display: 'flex', gap: base * 0.25, justifyContent: align === 'center' ? 'center' : 'flex-start', flexWrap: 'wrap', lineHeight: 1}}>
          {row.map((w, i) => {
            const p = spring({frame: frame - w.at, fps, config: {damping: 12, stiffness: 200}});
            const size = w.emph ? base * 1.18 : base;
            const c = w.emph ? tone(t, w.color ?? 'accent') : tone(t, w.color ?? 'text');
            return (
              <span
                key={i}
                style={{
                  fontFamily: t.display, fontWeight: 900, fontSize: size, color: c, letterSpacing: t.displaySpacing,
                  textTransform: t.hard ? 'uppercase' : undefined, display: 'inline-block', padding: '0.06em 0',
                  opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 70}px) scale(${0.7 + 0.3 * p})`,
                  textShadow: w.emph && t.glow ? `0 0 60px ${c}88` : t.hard && w.emph ? `6px 6px 0 ${t.text}` : undefined,
                }}
              >
                {w.text}
              </span>
            );
          })}
        </div>
      ))}
    </AbsoluteFill>
  );
};
