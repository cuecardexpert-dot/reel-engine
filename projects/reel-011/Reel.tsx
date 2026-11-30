import React from 'react';
import manifest from '../../assets/vo/reel-011/manifest.json';
import {AppScreen} from '../../templates/AppScreen';
import {Background} from '../../templates/Background';
import {BeforeAfter} from '../../templates/BeforeAfter';
import {wordAt} from '../../templates/Captions';
import {Checklist} from '../../templates/Checklist';
import {EarbudMode} from '../../templates/EarbudMode';
import {NewsCard} from '../../templates/NewsCard';
import {Emphasis} from '../../templates/Overlays';
import {buildReel, type Scene} from '../../templates/ReelBuilder';
import {sec} from '../../templates/theme';
import lines from './lines.json';

// Scene list mirrors scene-plan.md. Words live in lines.json; scene lengths come from the voiceover.
// Breaking-news format, ~30 s, faceless (job face: none). Hinglish female voice hf_beta 1.25×. Music: hype.
// Source for every fact: Samsung Newsroom / Samsung Mobile Press, 11 Aug 2026.

const PAD = 0.35;
type Id = keyof typeof lines.lines;
const L = (id: Id) => lines.lines[id].line;
const F = (id: Id) => sec(manifest[id] + PAD);
const at = (id: Id, word: string, offset = 0) => wordAt(L(id), F(id), word, offset, 'spoken');
const s = (frames: number) => frames / 30;

const scenes: Scene[] = [
  {
    id: 'S01', kind: 'V', line: L('S01'),
    sfx: [{at: 0.3, name: 'whoosh-soft'}, {at: s(at('S01', 'hearing')), name: 'impact', volume: 0.55}],
    render: () => (
      <><Background /><NewsCard source="Samsung Newsroom · press release" date="Aug 11, 2026" logo="Samsung" tag="Breaking"
        headline="Samsung’s Hearing Aid Feature on Galaxy Buds Cleared by FDA" highlight="Cleared by FDA" delay={4} /></>
    ),
  },
  {
    id: 'S02', kind: 'V', line: L('S02'), transition: 'whip',
    sfx: [{at: s(at('S02', 'FDA')), name: 'pop'}, {at: s(at('S02', 'clear')), name: 'stamp', volume: 0.5}],
    render: () => (
      <><Background /><EarbudMode kicker="US FDA · 11 Aug 2026" logo="Samsung" switchAt={at('S02', 'Hearing', -2)}
        stamp={{text: 'FDA CLEARED', at: at('S02', 'clear', -2), color: 'good'}} /></>
    ),
  },
  {
    id: 'S03', kind: 'V', line: L('S03'), transition: 'cut',
    sfx: [{at: s(at('S03', 'OTC')), name: 'pop'}, {at: s(at('S03', 'prescription!')), name: 'ding', volume: 0.45}],
    render: () => (
      <><Background /><EarbudMode kicker="Over-the-counter hearing aid" settled switchAt={0}
        chips={[{text: 'OTC hearing aid', at: at('S03', 'OTC', -3)}, {text: 'No prescription', at: at('S03', 'Bina', -3), color: 'good'}]} /></>
    ),
  },
  {
    id: 'S04', kind: 'V', line: L('S04'), transition: 'flash',
    sfx: [{at: s(at('S04', '18+')), name: 'tick'}, {at: s(at('S04', 'mild')), name: 'tick'}, {at: s(at('S04', 'loss')), name: 'pop'}],
    render: () => (
      <><Background /><Checklist title="Kiske liye?" items={[
        {label: 'Adults, 18 and older', ok: true, at: at('S04', '18+', -4)},
        {label: 'Perceived mild to moderate hearing loss', ok: true, at: at('S04', 'mild', -4)},
        {label: 'Severe loss: see a hearing professional', ok: false, pending: true, at: at('S04', 'loss', -2)},
      ]} /></>
    ),
  },
  {
    id: 'S05', kind: 'V', line: L('S05'), transition: 'zoom',
    sfx: [{at: s(at('S05', 'Hearing')), name: 'beep', volume: 0.4}, {at: s(at('S05', 'medical')), name: 'ding', volume: 0.45}],
    render: () => (
      <><Background /><AppScreen app="Hearing Test" section="Hearing check" device="Earbuds connected"
        chart={{label: 'Tones heard · by frequency', bars: [0.95, 0.9, 0.85, 0.7, 0.55, 0.5, 0.45], focus: 5}}
        result={{label: 'Result', title: 'Mild hearing loss', detail: 'Scale: normal · mild · moderate · severe · profound', tone: 'accent', at: at('S05', 'registered', -4)}}
        note="Illustrative screen · registered as Software as a Medical Device" /></>
    ),
  },
  {
    id: 'S06', kind: 'V', line: L('S06'), transition: 'whip',
    sfx: [{at: s(at('S06', 'Buds3')), name: 'tick'}, {at: s(at('S06', 'Buds4')), name: 'tick'}, {at: s(at('S06', 'Q4')), name: 'stamp', volume: 0.4}],
    render: () => (
      <><Background /><Checklist title="Fine print" items={[
        {label: 'Galaxy Buds3 Pro', ok: true, at: at('S06', 'Buds3', -4)},
        {label: 'Galaxy Buds4 Pro', ok: true, at: at('S06', 'Buds4', -4)},
        {label: 'Q4 2026: US + select markets', ok: false, pending: true, at: at('S06', 'Q4', -4)},
        {label: 'India: not announced yet', ok: false, at: at('S06', 'US', -2)},
      ]} /></>
    ),
  },
  {
    id: 'S07', kind: 'V', line: L('S07'), transition: 'flash',
    sfx: [{at: s(at('S07', 'hearing')), name: 'impact', volume: 0.5}, {at: s(at('S07', 'India')), name: 'pop'}, {at: s(at('S07', 'Comment')), name: 'ding'}],
    render: () => (
      <><Background /><BeforeAfter switchAt={at('S07', 'hearing', -4)}
        before={{label: 'Until now', title: 'Earbuds = music', items: ['Songs', 'Calls', 'Noise cancelling']}}
        after={{label: 'Now', title: 'Earbuds = hearing support', items: ['OTC hearing aid mode', 'Medical-grade hearing test']}} />
        <Emphasis text="INDIA MEIN KAB?" delay={at('S07', 'India', -2)} top={1010} size={96} /></>
    ),
  },
];

export const {Component: Reel011, frames: REEL011_FRAMES, scenes: REEL011_SCENES} = buildReel(scenes, {
  theme: 'midnight',
  timing: 'spoken',
  voice: {dir: 'vo/reel-011', manifest, pad: PAD},
  music: {src: 'music/hype.m4a', volume: 0.3},
});
