import React from 'react';
import manifest from '../../assets/vo/reel-013/manifest.json';
import {Background} from '../../templates/Background';
import {wordAt} from '../../templates/Captions';
import {Checklist} from '../../templates/Checklist';
import {NewsCard} from '../../templates/NewsCard';
import {NotEqual} from '../../templates/NotEqual';
import {Emphasis} from '../../templates/Overlays';
import {ProcessFlow} from '../../templates/ProcessFlow';
import {buildReel, type Scene} from '../../templates/ReelBuilder';
import {SmartGlasses} from '../../templates/SmartGlasses';
import {StatPair} from '../../templates/StatPair';
import {TagStack} from '../../templates/TagStack';
import {sec} from '../../templates/theme';
import lines from './lines.json';

// Scene list mirrors scene-plan.md. Words live in lines.json; scene lengths come from the voiceover.
// Explainer format, ~72 s, faceless (job face: none). Hinglish male voice hm_omega 1.25×. Music: tech.
// Sources: Google blog "Designing for privacy on intelligent eyewear" (Shahram Izadi, 12 Nov 2026); 9to5Google (Ben Schoon, 12 Nov 2026).

const PAD = 0.35;
type Id = keyof typeof lines.lines;
const L = (id: Id) => lines.lines[id].line;
const F = (id: Id) => sec(manifest[id] + PAD);
const at = (id: Id, word: string, offset = 0) => wordAt(L(id), F(id), word, offset, 'spoken');
const s = (frames: number) => frames / 30;

const scenes: Scene[] = [
  {
    id: 'S01', kind: 'V', line: L('S01'),
    sfx: [{at: 0.2, name: 'riser', volume: 0.4}, {at: s(at('S01', 'record')), name: 'beep', volume: 0.45}],
    render: () => (
      <><Background /><SmartGlasses question={{text: 'Recording?', at: at('S01', 'record', -4)}}
        labels={{camera: {text: 'Camera', at: at('S01', 'smart', -2)}}} /></>
    ),
  },
  {
    id: 'S02', kind: 'V', line: L('S02'), transition: 'whip',
    sfx: [{at: s(at('S02', 'Google')), name: 'pop'}, {at: s(at('S02', 'privacy')), name: 'stamp', volume: 0.4}],
    render: () => (
      <><Background /><NewsCard source="Google Blog · Shahram Izadi, VP & GM, XR" date="Nov 12, 2026" logo="Google" tag="Official"
        headline="Designing for privacy on intelligent eyewear" highlight="privacy" delay={4} /></>
    ),
  },
  {
    id: 'S03', kind: 'V', line: L('S03'), transition: 'zoom',
    sfx: [{at: s(at('S03', 'LED')), name: 'ding', volume: 0.45}],
    render: () => (
      <><Background /><SmartGlasses kicker="Rule 1 · Recording light" ledAt={at('S03', 'LED', -2)} rec
        labels={{camera: {text: 'Camera', at: 6}, led: {text: 'Recording LED', at: at('S03', 'LED')}}}
        chips={[{text: 'Photo / video = LED on', at: at('S03', 'taaki', -4), color: 'accent'}]} /></>
    ),
  },
  {
    id: 'S04', kind: 'V', line: L('S04'), transition: 'cut',
    sfx: [{at: s(at('S04', 'dhak')), name: 'tick'}, {at: s(at('S04', 'block')), name: 'error', volume: 0.45}],
    render: () => (
      <><Background /><SmartGlasses kicker="Rule 2 · Tamper detection" ledAt={-200} coverAt={at('S04', 'dhak', -4)}
        labels={{led: {text: 'LED covered', at: at('S04', 'dhak', 8)}}}
        stamp={{text: 'CAMERA BLOCKED', at: at('S04', 'block', -2), color: 'bad'}} /></>
    ),
  },
  {
    id: 'S05', kind: 'V', line: L('S05'), transition: 'whip',
    sfx: [{at: s(at('S05', 'phone')), name: 'pop'}, {at: s(at('S05', 'blur')), name: 'ding', volume: 0.4}],
    render: () => (
      <><Background /><ProcessFlow title="Photo → Gemini" steps={['Glasses camera', 'Phone: faces blurred', 'Gemini']}
        at={[4, at('S05', 'phone', -4), at('S05', 'blur', 4)]} /></>
    ),
  },
  {
    id: 'S06', kind: 'V', line: L('S06'), transition: 'flash',
    sfx: [{at: s(at('S06', 'History')), name: 'error', volume: 0.3}, {at: s(at('S06', 'training')), name: 'error', volume: 0.3}, {at: s(at('S06', 'ads')), name: 'error', volume: 0.3}],
    render: () => (
      <><Background /><Checklist title="Camera visuals: kahan jaate hain?" items={[
        {label: 'Gemini History mein save', ok: false, at: at('S06', 'History', -4)},
        {label: 'AI training', ok: false, at: at('S06', 'training', -4)},
        {label: 'Ad targeting', ok: false, at: at('S06', 'ads', -4)},
      ]} /></>
    ),
  },
  {
    id: 'S07', kind: 'V', line: L('S07'), transition: 'whip',
    sfx: [{at: s(at('S07', 'live-stream')), name: 'tick'}, {at: s(at('S07', 'face')), name: 'tick'}, {at: s(at('S07', 'ban')), name: 'stamp', volume: 0.45}],
    render: () => (
      <><Background /><TagStack title="Google Play + Ads policy" color="bad" top={560} tags={[
        {text: 'No social live-streaming', at: at('S07', 'live-stream', -4)},
        {text: 'No real-time face ID', at: at('S07', 'face', -4)},
        {text: 'No LED-hiding accessory ads', at: at('S07', 'stickers', -4)},
      ]} /></>
    ),
  },
  {
    id: 'S08', kind: 'V', line: L('S08'), transition: 'zoom',
    sfx: [{at: s(at('S08', '90')), name: 'impact', volume: 0.45}, {at: s(at('S08', '5')), name: 'pop'}],
    render: () => (
      <><Background /><StatPair
        top={{kicker: 'Google glasses · per video', value: '90 sec', sub: 'max recording session', color: 'accent', at: at('S08', '90', -4)}}
        bottom={{kicker: 'Meta glasses · per video', value: '5 min', sub: 'up to (per 9to5Google)', color: 'muted', at: at('S08', '5', -4)}}
        divider={{text: 'VS', at: at('S08', 'Meta', -4)}} /></>
    ),
  },
  {
    id: 'S09', kind: 'V', line: L('S09'), transition: 'flash',
    sfx: [{at: s(at('S09', 'design')), name: 'impact', volume: 0.5}, {at: s(at('S09', 'reviews')), name: 'tick'}],
    render: () => (
      <><Background /><NotEqual left="Google ka design" right="Real-world proof" leftTone="accent" rightTone="muted"
        at={at('S09', 'design', -4)} note="Shipping Dec 10 · reviews abhi baaki" /></>
    ),
  },
  {
    id: 'S10', kind: 'V', line: L('S10'), transition: 'whip',
    sfx: [{at: s(at('S10', 'creepy')), name: 'beep', volume: 0.4}, {at: s(at('S10', 'Comment')), name: 'ding'}],
    render: () => (
      <><Background /><SmartGlasses ledAt={-200} question={{text: 'Creepy tag khatam?', at: at('S10', 'creepy', -4)}}
        chips={[
          {text: 'LED', at: 4}, {text: 'Tamper block', at: 9}, {text: 'Face blur', at: 14}, {text: '90 sec', at: 19},
        ]} />
        <Emphasis text="COMMENT KARO" delay={at('S10', 'Comment', -2)} top={1180} size={84} /></>
    ),
  },
];

export const {Component: Reel013, frames: REEL013_FRAMES, scenes: REEL013_SCENES} = buildReel(scenes, {
  theme: 'cloud',
  timing: 'spoken',
  voice: {dir: 'vo/reel-013', manifest, pad: PAD},
  music: {src: 'music/tech.m4a', volume: 0.3},
});
