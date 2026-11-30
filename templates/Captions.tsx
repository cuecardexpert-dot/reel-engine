import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {CAPTION_TOP, SAFE, useTheme, type Theme} from './theme';

export type CapWord = {text: string; start: number; end: number; emph: boolean};

// Estimates word timings across a scene. `*phrase*` marks emphasis.
// Replace with transcript timings once real audio exists.
// Timing weight of one caption word. 'chars' (default) = its length. 'spoken' also counts how long
// numbers and symbols take to say ("$787" ≈ "seven hundred and eighty-seven dollars"), so captions and
// word-synced beats don't run ahead of the voice on number-heavy lines. Opt in with buildReel({timing: 'spoken'}).
export type Timing = 'chars' | 'spoken';
const weight = (text: string, timing: Timing) => {
  const base = text.length + 3;
  if (timing !== 'spoken') return base;
  const digits = (text.match(/\d/g) ?? []).length;
  const symbols = (text.match(/[$£€₹%]/g) ?? []).length;
  return base + digits * 5 + symbols * 6;
};

export const timeWords = (line: string, start: number, dur: number, timing: Timing = 'chars'): CapWord[] => {
  const tokens: {text: string; emph: boolean}[] = [];
  line.split(/(\*[^*]+\*)/).forEach((part) => {
    const emph = part.length > 2 && part.startsWith('*') && part.endsWith('*');
    (emph ? part.slice(1, -1) : part)
      .split(/\s+/)
      .filter(Boolean)
      .forEach((text) => {
        // Punctuation left over after an *emphasis* span sticks to the previous word.
        if (/^[.,?!:;…]+$/.test(text) && tokens.length) tokens[tokens.length - 1].text += text;
        else tokens.push({text, emph});
      });
  });
  const a = start + 4;
  const b = start + dur - 6;
  const weights = tokens.map((t) => weight(t.text, timing));
  const total = weights.reduce((x, y) => x + y, 0);
  let acc = 0;
  return tokens.map((t, i) => {
    const s = a + ((b - a) * acc) / total;
    acc += weights[i];
    return {...t, start: Math.round(s), end: Math.round(a + ((b - a) * acc) / total)};
  });
};

// Scene-local frame where `needle` is spoken (same timing model as the captions),
// so animation beats land on the word. Falls back to 0 if the word isn't found.
export const wordAt = (line: string, dur: number, needle: string, offset = 0, timing: Timing = 'chars') => {
  const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}₹,']/gu, '');
  const w = timeWords(line, 0, dur, timing).find((x) => norm(x.text).startsWith(norm(needle)));
  return (w?.start ?? 0) + offset;
};

type Chunk = {words: CapWord[]; start: number; end: number};
const MAX_WORDS = 3;
const MAX_CHARS = 22;

const chunkWords = (words: CapWord[]): Chunk[] => {
  const chunks: Chunk[] = [];
  let cur: CapWord[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1];
    const gap = !next || next.start - w.end > 3;
    // Also break before a long chunk would overflow one line (~22 characters at caption size).
    const tooLong = next && [...cur, next].map((x) => x.text).join(' ').length > MAX_CHARS;
    if (cur.length >= MAX_WORDS || /[.,?!:]$/.test(w.text) || gap || tooLong) {
      chunks.push({words: cur, start: cur[0].start, end: w.end});
      cur = [];
    }
  });
  // Hold each chunk briefly, but never past the next one.
  chunks.forEach((c, i) => {
    const n = chunks[i + 1];
    c.end = n ? Math.min(n.start, c.end + 12) : c.end + 12;
  });
  return chunks;
};

// Per-theme caption treatment: shadowed text, boxed pill, or highlighter marker.
const wrapStyle = (t: Theme): React.CSSProperties => {
  if (t.caption === 'box') return {background: 'rgba(255,255,255,0.96)', padding: '14px 30px 18px', borderRadius: 28, boxShadow: '0 16px 40px rgba(15,23,42,0.18)'};
  if (t.caption === 'marker') return {background: t.panel, padding: '12px 28px 16px', border: `4px solid ${t.text}`, boxShadow: `8px 8px 0 ${t.text}`};
  if (t.caption === 'bar') return {background: t.text, padding: '10px 26px 14px', transform: 'skewX(-6deg)'};
  return {textShadow: `0 4px 18px rgba(0,0,0,0.8), 0 0 3px rgba(0,0,0,0.9)${t.glow && t.name === 'neon' ? `, 0 0 24px ${t.highlight}88` : ''}`};
};

export const Captions: React.FC<{words: CapWord[]}> = ({words}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const chunks = React.useMemo(() => chunkWords(words), [words]);
  const chunk = chunks.find((c) => frame >= c.start && frame < c.end);
  if (!chunk) return null;
  const pop = interpolate(frame - chunk.start, [0, 5], [0.9, 1], {extrapolateRight: 'clamp'});
  const base = t.caption === 'shadow' || t.caption === 'bar' ? '#FFFFFF' : t.text;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: SAFE.side, right: SAFE.side, top: CAPTION_TOP, height: 210, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div
          style={{
            transform: `scale(${pop})`, textAlign: 'center', fontFamily: t.caption === 'marker' ? t.body : t.display,
            fontWeight: 800, fontSize: 64, lineHeight: 1.15, letterSpacing: -0.5, ...wrapStyle(t),
          }}
        >
          {chunk.words.map((w, i) => {
            const usesMarker = t.caption !== 'shadow' && t.caption !== 'bar';
            const marker = w.emph && usesMarker;
            // Consecutive emphasised words share one continuous highlight.
            const joinPrev = marker && i > 0 && chunk.words[i - 1].emph;
            const joinNext = marker && i < chunk.words.length - 1 && chunk.words[i + 1].emph;
            const r = t.caption === 'box' ? 10 : 0;
            return (
              <span
                key={i}
                style={{
                  color: marker ? t.onHighlight : w.emph ? t.accent : base,
                  background: marker ? t.highlight : undefined,
                  padding: marker ? `0 ${joinNext ? 0 : 8}px 0 ${joinPrev ? 0 : 8}px` : undefined,
                  borderRadius: marker ? `${joinPrev ? 0 : r}px ${joinNext ? 0 : r}px ${joinNext ? 0 : r}px ${joinPrev ? 0 : r}px` : undefined,
                  // Words not yet spoken stay fully readable (dimmed words read as "half-faded" in every critic frame).
                  opacity: 1,
                  marginRight: joinNext || i === chunk.words.length - 1 ? 0 : '0.25em',
                }}
              >
                {w.text}
                {joinNext ? ' ' : ''}
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
