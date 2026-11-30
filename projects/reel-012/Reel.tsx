import React from 'react';
import manifest from '../../assets/vo/reel-012/manifest.json';
import {Background} from '../../templates/Background';
import {BeforeAfter} from '../../templates/BeforeAfter';
import {wordAt} from '../../templates/Captions';
import {Checklist} from '../../templates/Checklist';
import {NewsCard} from '../../templates/NewsCard';
import {NotEqual} from '../../templates/NotEqual';
import {Emphasis} from '../../templates/Overlays';
import {buildReel, type Scene} from '../../templates/ReelBuilder';
import {StatPair} from '../../templates/StatPair';
import {TagStack} from '../../templates/TagStack';
import {USTileMap} from '../../templates/USTileMap';
import {sec} from '../../templates/theme';
import lines from './lines.json';

// Scene list mirrors scene-plan.md. Words live in lines.json; scene lengths come from the voiceover.
// Story format, ~67 s, faceless (job face: none). Hinglish male voice hm_omega 1.25×. Music: uplift.
// Sources: iFixit News (24 Feb 2025), iFixit (Washington, Texas laws), PIRG / Fair Share (Jan 2026, 25.75%).

const PAD = 0.35;
type Id = keyof typeof lines.lines;
const L = (id: Id) => lines.lines[id].line;
const F = (id: Id) => sec(manifest[id] + PAD);
const at = (id: Id, word: string, offset = 0) => wordAt(L(id), F(id), word, offset, 'spoken');
const s = (frames: number) => frames / 30;

const PASSED_2025 = ['NY', 'CA', 'MN', 'OR', 'CO'];
const LEGEND = (a: number, b: number) => [
  {text: 'Bill introduced', color: 'accent', at: a},
  {text: 'Law passed', color: 'good', at: b},
];

const scenes: Scene[] = [
  {
    id: 'S01', kind: 'V', line: L('S01'),
    sfx: [{at: 0.2, name: 'riser', volume: 0.4}, {at: s(at('S01', 'US', 6)), name: 'impact', volume: 0.55}],
    render: () => (
      <><Background /><USTileMap layers={[{states: 'all', at: 6, stagger: 0.7}]}
        counter={{layer: 0, label: 'US states · Right to Repair bill'}} /></>
    ),
  },
  {
    id: 'S02', kind: 'V', line: L('S02'), transition: 'whip',
    sfx: [{at: s(at('S02', 'iFixit')), name: 'pop'}, {at: s(at('S02', 'February')), name: 'stamp', volume: 0.45}],
    render: () => (
      <><Background /><NewsCard source="iFixit News · Elizabeth Chamberlain" date="Feb 24, 2025" logo="iFixit" tag="Milestone"
        headline="Right to Repair Laws Have Now Been Introduced in All 50 US States" highlight="All 50 US States" delay={4} /></>
    ),
  },
  {
    id: 'S03', kind: 'V', line: L('S03'), transition: 'zoom',
    sfx: [{at: s(at('S03', 'Wisconsin')), name: 'beep', volume: 0.4}, {at: s(at('S03', 'aaya')), name: 'pop'}, {at: s(at('S03', 'full')), name: 'stamp', volume: 0.55}],
    render: () => (
      <><Background /><USTileMap hold={['WI']}
        layers={[{states: 'all', at: -200}, {states: ['WI'], at: at('S03', 'aaya', -2), color: 'good'}]}
        counter={{layer: [0, 1], label: 'Feb 2025 · the last blank'}}
        pulse={[{state: 'WI', at: at('S03', 'Wisconsin', -4)}]}
        stamp={{text: 'FULL MAP', at: at('S03', 'full', -2), color: 'good'}} /></>
    ),
  },
  {
    id: 'S04', kind: 'V', line: L('S04'), transition: 'flash',
    sfx: [{at: s(at('S04', 'parts')), name: 'error', volume: 0.35}, {at: s(at('S04', 'manuals')), name: 'error', volume: 0.35}, {at: s(at('S04', 'tools')), name: 'error', volume: 0.35}],
    render: () => (
      <><Background /><Checklist title="Phone kharab? Ab kya…" items={[
        {label: 'Spare parts', ok: false, at: at('S04', 'parts', -4)},
        {label: 'Repair manuals', ok: false, at: at('S04', 'manuals', -4)},
        {label: 'Tools + software', ok: false, at: at('S04', 'tools', -4)},
      ]} />
        <Emphasis text="SIRF COMPANY" color="bad" delay={at('S04', 'sab', -2)} top={1140} size={96} /></>
    ),
  },
  {
    id: 'S05', kind: 'V', line: L('S05'), transition: 'whip',
    sfx: [{at: s(at('S05', 'aapko')), name: 'pop'}, {at: s(at('S05', 'local')), name: 'ding', volume: 0.45}],
    render: () => (
      <><Background /><BeforeAfter switchAt={at('S05', 'aapko', -6)}
        before={{label: 'Pehle', title: 'Sirf manufacturer', items: ['Parts, manuals, tools locked']}}
        after={{label: 'Right to Repair', title: 'Aap + local repair shop', items: ['Parts', 'Manuals', 'Tools']}} />
        <Emphasis text="AAPKA DEVICE" color="good" delay={at('S05', 'local', -2)} top={1000} size={100} /></>
    ),
  },
  {
    id: 'S06', kind: 'V', line: L('S06'), transition: 'cut',
    sfx: [{at: s(at('S06', 'trade')), name: 'tick'}, {at: s(at('S06', 'safety')), name: 'tick'}],
    render: () => (
      <><Background /><TagStack title="Manufacturers ka argument" color="bad" top={560} tags={[
        {text: 'Trade secret leak', at: at('S06', 'trade', -4)},
        {text: 'Repair = safety risk', at: at('S06', 'safety', -4)},
      ]} /></>
    ),
  },
  {
    id: 'S07', kind: 'V', line: L('S07'), transition: 'flash',
    sfx: [{at: s(at('S07', 'pass')), name: 'impact', volume: 0.5}],
    render: () => (
      <><Background /><NotEqual left="Bill introduced" right="Law passed" leftTone="accent" rightTone="good" at={at('S07', 'pass', -6)} note="50 bills ≠ 50 laws" /></>
    ),
  },
  {
    id: 'S08', kind: 'V', line: L('S08'), transition: 'zoom',
    sfx: [{at: s(at('S08', '5')), name: 'tick'}, {at: s(at('S08', '5', 5)), name: 'tick'}, {at: s(at('S08', '5', 10)), name: 'tick'}, {at: s(at('S08', '5', 15)), name: 'tick'}, {at: s(at('S08', '5', 20)), name: 'ding', volume: 0.45}],
    render: () => (
      <><Background /><USTileMap
        layers={[{states: 'all', at: -200, dimAt: 4}, {states: PASSED_2025, at: at('S08', '5', -2), color: 'good'}]}
        counter={{layer: 1, label: 'Electronics repair laws · Feb 2025'}}
        legend={LEGEND(0, at('S08', '5', -2))} /></>
    ),
  },
  {
    id: 'S09', kind: 'V', line: L('S09'), transition: 'cut',
    sfx: [{at: s(at('S09', 'Washington')), name: 'pop'}, {at: s(at('S09', 'Texas')), name: 'pop'}, {at: s(at('S09', 'jud')), name: 'ding', volume: 0.45}],
    render: () => (
      <><Background /><USTileMap
        layers={[
          {states: 'all', at: -200, dimAt: -200},
          {states: PASSED_2025, at: -200, color: 'good'},
          {states: ['WA'], at: at('S09', 'Washington', -2), color: 'good'},
          {states: ['TX'], at: at('S09', 'Texas', -2), color: 'good'},
        ]}
        counter={{layer: [1, 2, 3], label: 'Electronics laws passed · June 2025'}}
        pulse={[{state: 'WA', at: at('S09', 'Washington', -2), color: 'good'}, {state: 'TX', at: at('S09', 'Texas', -2), color: 'good'}]}
        legend={LEGEND(-200, -200)} /></>
    ),
  },
  {
    id: 'S10', kind: 'V', line: L('S10'), transition: 'whip',
    sfx: [{at: s(at('S10', 'har')), name: 'pop'}, {at: s(at('S10', 'laagu')), name: 'ding', volume: 0.45}],
    render: () => (
      <><Background /><StatPair
        top={{kicker: 'Feb 2025 · iFixit', value: '1 in 5', sub: 'Americans: state passed a repair law', color: 'accent', at: 4}}
        bottom={{kicker: 'Jan 2026 · PIRG', value: '25.75%', sub: 'Americans: enforceable law in force', color: 'good', trend: 'up', at: at('S10', 'har', -4)}}
        divider={{text: 'AB', at: at('S10', 'har', -10)}} /></>
    ),
  },
  {
    id: 'S11', kind: 'V', line: L('S11'), transition: 'flash',
    sfx: [{at: s(at('S11', 'mainstream')), name: 'impact', volume: 0.5}, {at: s(at('S11', 'India')), name: 'pop'}, {at: s(at('S11', 'Comment')), name: 'ding'}],
    render: () => (
      <><Background /><USTileMap kicker="Right to Repair · USA" top={640}
        layers={[{states: 'all', at: -200, dimAt: -200}, {states: [...PASSED_2025, 'WA', 'TX'], at: -200, color: 'good'}]} />
        <Emphasis text="INDIA MEIN KAB?" delay={at('S11', 'India', -2)} top={330} size={110} /></>
    ),
  },
];

export const {Component: Reel012, frames: REEL012_FRAMES, scenes: REEL012_SCENES} = buildReel(scenes, {
  theme: 'paper',
  timing: 'spoken',
  voice: {dir: 'vo/reel-012', manifest, pad: PAD},
  music: {src: 'music/uplift.m4a', volume: 0.3},
});
