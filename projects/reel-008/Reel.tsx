import React from 'react';
import manifest from '../../assets/vo/reel-008/manifest.json';
import {ARoll} from '../../templates/ARoll';
import {Background} from '../../templates/Background';
import {BarCompare} from '../../templates/BarCompare';
import {BigNumber} from '../../templates/BigNumber';
import {wordAt} from '../../templates/Captions';
import {Checklist} from '../../templates/Checklist';
import {FeatureLocks} from '../../templates/FeatureLocks';
import {HeadlineCard} from '../../templates/HeadlineCard';
import {CtaPill, Emphasis, LowerThird} from '../../templates/Overlays';
import {buildReel, type Scene} from '../../templates/ReelBuilder';
import {Split} from '../../templates/Split';
import {StatementCard} from '../../templates/StatementCard';
import {StatPair} from '../../templates/StatPair';
import {sec} from '../../templates/theme';
import lines from './lines.json';

// Scene list mirrors scene-plan.md. Words live in lines.json; scene lengths come from the voiceover.
// A-roll has no `src` yet (faceless draft with placeholders). English voice af_heart 1.1×.

const PAD = 0.45;
type Id = keyof typeof lines.lines;
const L = (id: Id) => lines.lines[id].line;
const F = (id: Id) => sec(manifest[id] + PAD);
const at = (id: Id, word: string, offset = 0) => wordAt(L(id), F(id), word, offset, 'spoken');
const s = (frames: number) => frames / 30;

const scenes: Scene[] = [
  {
    id: 'S01', kind: 'V', line: L('S01'),
    sfx: [{at: 0.5, name: 'whoosh-soft'}, {at: s(at('S01', 'monthly')), name: 'impact', volume: 0.5}],
    render: () => (
      <><Background /><HeadlineCard kicker="Nov 4, 2026" headline="Car subscriptions pile on top of record payments" highlight="record payments"
        logo="Fortune" meta="Remote start · extra horsepower · heated seats" source="Source: Fortune, Edmunds" /></>
    ),
  },
  {
    id: 'S02', kind: 'A', line: L('S02'), sfx: [{at: s(at('S02', 'worse')), name: 'stamp', volume: 0.45}],
    render: (d) => <ARoll dur={d} punch={1.1}><Emphasis text="BAD TIMING" color="bad" delay={at('S02', 'timing', -4)} /></ARoll>,
  },
  {
    id: 'S03', kind: 'V', line: L('S03'),
    sfx: [{at: s(at('S03', '$787', -8)), name: 'riser', volume: 0.3}, {at: s(at('S03', '$787') + 18), name: 'impact', volume: 0.6}],
    render: () => (
      <><Background /><BigNumber to={787} prefix="$" suffix="/mo" locale="en-US" kicker="Average new-car payment · US" sub="Record high · Q3 2026 · Edmunds"
        delay={at('S03', '$787', -8)} countFrames={26} color="bad" /></>
    ),
  },
  {
    id: 'S04', kind: 'S', transition: 'cut', line: L('S04'),
    sfx: [{at: s(at('S04', '$756')), name: 'tick'}, {at: s(at('S04', 'near', 8)), name: 'pop'}],
    render: (d) => (
      <Split dur={d} top={<BigNumber to={7} suffix="%" kicker="Average new-car loan rate" sub="Payment: $756 → $787 in a year"
        delay={at('S04', 'loan', -6)} countFrames={16} />} />
    ),
  },
  {
    id: 'S05', kind: 'V', line: L('S05'),
    sfx: [{at: 0.3, name: 'whoosh-soft'}, {at: s(at('S05', 'extra')), name: 'pop'}, {at: s(at('S05', '£16.50')), name: 'stamp', volume: 0.45}],
    render: () => (
      <><Background /><FeatureLocks title="Inside the car" vehicle="ID.3 Pro · UK" logo="Volkswagen"
        features={[
          {icon: 'power', label: 'Standard', at: 10, value: {from: 201, to: 201, unit: 'hp'}, free: true, freeText: '✓ Included'},
          {icon: 'power', label: 'Power on Demand', sub: 'Same motor', at: at('S05', 'extra', -6), value: {from: 228, to: 228, unit: 'hp'},
            price: '£16.50/mo', lockAt: at('S05', '£16.50', -4)},
        ]}
        notes={[{text: 'Volkswagen ID.3 Pro / Pro S · UK, 2025', at: at('S05', 'UK', -4), tone: 'muted'}]} /></>
    ),
  },
  {
    id: 'S06', kind: 'V', line: L('S06'),
    sfx: [{at: s(at('S06', '201')), name: 'tick'}, {at: s(at('S06', '228')), name: 'pop'}, {at: s(at('S06', 'horsepower')), name: 'ding', volume: 0.4}],
    render: () => (
      <><Background /><BarCompare title="ID.3 horsepower · same motor" max={240} barArea={600} delay={at('S06', '201', -6)} badge="+27"
        bars={[{label: 'Standard', value: 201, display: '201', color: 'muted'}, {label: '+ £16.50/mo', value: 228, display: '228', color: 'accent'}]} /></>
    ),
  },
  {
    id: 'S07', kind: 'A', line: L('S07'), sfx: [{at: s(at('S07', 'hardware')), name: 'impact', volume: 0.5}],
    render: (d) => (
      <ARoll dur={d} punch={1.14}>
        <Emphasis text="ALREADY BUILT IN" color="bad" delay={at('S07', 'already', -4)} size={140} />
        <LowerThird title="Volkswagen: feedback “has been positive”" sub="Statement to Fortune" logo="Volkswagen" delay={at('S07', 'were', -2)} />
      </ARoll>
    ),
  },
  {
    id: 'S08', kind: 'V', line: L('S08'),
    sfx: [{at: 0.3, name: 'whoosh-soft'}, {at: s(at('S08', 'remote')), name: 'error'}, {at: s(at('S08', 'location.')), name: 'error'},
      {at: s(at('S08', '2024')), name: 'pop'}, {at: s(at('S08', 'free')), name: 'ding', volume: 0.5}],
    render: () => (
      <><Background /><FeatureLocks title="Same features, two cars" vehicle="Per an Edmunds analyst"
        features={[
          {icon: 'remote', label: 'Remote start', sub: 'Subaru', at: 8, price: 'Subscription', lockAt: at('S08', 'remote', -2)},
          {icon: 'location', label: 'Location', sub: 'Subaru', at: 14, price: 'Subscription', lockAt: at('S08', 'location.', -2)},
          {icon: 'remote', label: 'Remote start', sub: '2024 Ford F-150', at: at('S08', '2024', -4), free: true},
          {icon: 'location', label: 'Location', sub: '2024 Ford F-150', at: at('S08', '2024', 2), free: true},
        ]} /></>
    ),
  },
  {
    id: 'S09', kind: 'V', line: L('S09'),
    sfx: [{at: 0.4, name: 'whoosh-soft'}, {at: s(at('S09', 'dropped')), name: 'stamp', volume: 0.45}],
    render: () => (
      <><Background /><HeadlineCard kicker="BMW · heated seats" headline="A monthly fee for heated seats, then a U-turn" highlight="U-turn" logo="BMW"
        meta="UK, Germany, South Korea · never the US · dropped Sept 2023" source="Source: Fortune" /></>
    ),
  },
  {
    id: 'S10', kind: 'V', line: L('S10'),
    sfx: [{at: s(at('S10', '86%')), name: 'pop'}, {at: s(at('S10', 'down')), name: 'whoosh-soft'}, {at: s(at('S10', '68%')), name: 'error'}],
    render: () => (
      <><Background /><StatPair
        top={{kicker: 'Would pay for connected-car services · 2024', value: '86%', color: 'good', at: at('S10', '86%', -6)}}
        bottom={{kicker: 'Same question · 2025', value: '68%', sub: 'Source: S&P Global Mobility', color: 'bad', trend: 'down', at: at('S10', '68%', -6)}}
        divider={{text: 'NOW', at: at('S10', 'down', -2)}} /></>
    ),
  },
  {
    id: 'S11', kind: 'A', line: L('S11'), sfx: [{at: s(at('S11', 'why')), name: 'impact', volume: 0.5}],
    render: (d) => <ARoll dur={d} punch={1.16}><Emphasis text="WHY?" delay={at('S11', 'why', -4)} /></ARoll>,
  },
  {
    id: 'S12', kind: 'V', line: L('S12'),
    sfx: [{at: 0.3, name: 'whoosh-soft'}, {at: s(at('S12', 'money')), name: 'ding', volume: 0.5}],
    render: () => (
      <><Background /><StatementCard speaker="Ivan Drury" context="Director of insights, Edmunds" initials="ID" color="bad"
        statement="“There’s *huge backlash*, but at the same time, if even anybody signs up, *they make money*.”" note="Quoted in Fortune" /></>
    ),
  },
  {
    id: 'S13', kind: 'S', line: L('S13'),
    sfx: [{at: s(at('S13', 'built')), name: 'ding', volume: 0.5}, {at: s(at('S13', 'billed')), name: 'error'}],
    render: (d) => (
      <Split dur={d} top={<Checklist title="Before you buy, ask" items={[
        {label: 'Built in, no fee', ok: true, at: at('S13', 'built', -4)},
        {label: 'Billed monthly', ok: false, at: at('S13', 'billed', -4)},
      ]} />} />
    ),
  },
  {
    id: 'S14', kind: 'A', line: L('S14'), sfx: [{at: s(at('S14', 'Fair')), name: 'pop'}, {at: s(at('S14', 'Tell')), name: 'ding'}],
    render: (d) => (
      <ARoll dur={d} punch={1.08}>
        <Emphasis text="PAY TWICE?" color="bad" delay={at('S14', 'Paying', 2)} />
        <CtaPill text="Fair or not? Comment ↓" delay={at('S14', 'Tell')} />
      </ARoll>
    ),
  },
];

export const {Component: Reel008, frames: REEL008_FRAMES, scenes: REEL008_SCENES} = buildReel(scenes, {
  theme: 'cloud',
  timing: 'spoken',
  voice: {dir: 'vo/reel-008', manifest, pad: PAD},
  music: {src: 'music/night-pulse-90.wav', volume: 0.3},
});
