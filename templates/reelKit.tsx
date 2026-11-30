// Reel boilerplate in one import, so each Reel.tsx holds only its scenes.
// Same maths every reel already used by hand (PAD, sec(), wordAt 'spoken'): nothing about timing or look changes.
//   const {L, F, at, s} = voiceKit(lines, manifest);
//   <Fine text="Source: …" />
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {wordAt} from './Captions';
import {Unfit} from './fit';
import {SAFE, sec, useTheme} from './theme';

type LinesFile = {lines: Record<string, {line: string; say?: string}>};

export const voiceKit = <T extends LinesFile>(lines: T, manifest: Record<string, unknown>, pad = 0.35) => {
  type Id = Extract<keyof T['lines'], string>;
  const secsOf = (id: Id) => {
    const v = manifest[id];
    if (typeof v !== 'number') throw new Error(`No voice length for ${id}: run npm run reel:build`);
    return v;
  };
  /** Caption text of a line. */
  const L = (id: Id) => lines.lines[id].line;
  /** Scene length in frames: voice length + pad. */
  const F = (id: Id) => sec(secsOf(id) + pad);
  /** Frame (inside the scene) where `word` is spoken. */
  const at = (id: Id, word: string, offset = 0) => wordAt(L(id), F(id), word, offset, 'spoken');
  /** Frames → seconds. */
  const s = (frames: number) => frames / 30;
  return {L, F, at, s, pad};
};

/** Small print (source / caveat) under a graphic, above the caption band. */
// Source line. Stays where it is when the scene is auto-fitted (the fit keeps content above it). 30 px: readable on a phone.
export const Fine: React.FC<{text: string; top?: number}> = ({text, top = 1210}) => {
  const t = useTheme();
  return (
    <Unfit>
      <div data-fit="fine" style={{position: 'absolute', top, left: SAFE.side, right: SAFE.side, textAlign: 'center', fontFamily: t.body, fontSize: 30, fontWeight: 600, lineHeight: 1.25, color: t.muted}}>{text}</div>
    </Unfit>
  );
};
