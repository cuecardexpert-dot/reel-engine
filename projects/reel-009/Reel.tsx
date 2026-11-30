import React from 'react';
import manifest from '../../assets/vo/reel-009/manifest.json';
import {ARoll} from '../../templates/ARoll';
import {Background} from '../../templates/Background';
import {BarCompare} from '../../templates/BarCompare';
import {BigNumber} from '../../templates/BigNumber';
import {wordAt} from '../../templates/Captions';
import {Checklist} from '../../templates/Checklist';
import {HeadlineCard} from '../../templates/HeadlineCard';
import {LineChart} from '../../templates/LineChart';
import {CtaPill, Emphasis, LowerThird} from '../../templates/Overlays';
import {PriceClimb} from '../../templates/PriceClimb';
import {buildReel, type Scene} from '../../templates/ReelBuilder';
import {Split} from '../../templates/Split';
import {StatPair} from '../../templates/StatPair';
import {TagStack} from '../../templates/TagStack';
import {sec} from '../../templates/theme';
import lines from './lines.json';

// Scene list mirrors scene-plan.md. Words live in lines.json; scene lengths come from the voiceover.
// A-roll has no `src` yet (faceless draft with placeholders). Hinglish voice hm_omega 1.25×.

const PAD = 0.45;
type Id = keyof typeof lines.lines;
const L = (id: Id) => lines.lines[id].line;
const F = (id: Id) => sec(manifest[id] + PAD);
const at = (id: Id, word: string, offset = 0) => wordAt(L(id), F(id), word, offset, 'spoken');
const s = (frames: number) => frames / 30;

const scenes: Scene[] = [
  {
    id: 'S01', kind: 'V', line: L('S01'),
    sfx: [{at: 0.5, name: 'whoosh-soft'}, {at: s(at('S01', 'mehnga')), name: 'impact', volume: 0.55}],
    render: () => (
      <><Background /><HeadlineCard kicker="US console market · 2026" headline="Consoles get pricier as sales hit a 13-year low" highlight="13-year low"
        meta="Xbox · PS5 · Switch 2" source="Source: Statista, Circana" /></>
    ),
  },
  {
    id: 'S02', kind: 'A', line: L('S02'), sfx: [{at: s(at('S02', 'khareed')), name: 'stamp', volume: 0.45}],
    render: (d) => <ARoll dur={d} punch={1.1}><Emphasis text="SALES ↓" color="bad" delay={at('S02', 'khareed', -4)} /></ARoll>,
  },
  {
    id: 'S03', kind: 'V', line: L('S03'),
    sfx: [{at: 0.3, name: 'whoosh-soft'}, {at: s(at('S03', '$429')), name: 'tick'}, {at: s(at('S03', 'hikes')), name: 'pop'},
      {at: s(at('S03', '$599')), name: 'impact', volume: 0.55}, {at: s(at('S03', '40%')), name: 'stamp', volume: 0.45}],
    render: () => (
      <><Background /><PriceClimb kicker="US price · 1TB model" product="Series S" logo="Xbox"
        expected={{label: 'Usual: cheaper with age', at: 6, strikeAt: at('S03', '$599', 4)}}
        steps={[
          {label: 'Early 2025', price: 429.99, display: '$429', at: at('S03', '$429', -4)},
          {label: 'Oct 2025', price: 449.99, display: '$449', at: at('S03', 'hikes', 2)},
          {label: 'Aug 2026', price: 599.99, display: '$599', at: at('S03', '$599', -2)},
        ]}
        badge={{text: '+40%', at: at('S03', '40%', -4)}} yMin={300} yMax={640} source="Source: Statista (US list prices)" /></>
    ),
  },
  {
    id: 'S04', kind: 'V', line: L('S04'),
    sfx: [{at: s(at('S04', '$799')), name: 'pop'}, {at: s(at('S04', '$899')), name: 'pop'}, {at: s(at('S04', 'sabse')), name: 'ding', volume: 0.45}],
    render: () => (
      <><Background /><BarCompare title="New US prices · 2026" max={950} barArea={560} delay={at('S04', '$799', -8)} top={300}
        bars={[{label: 'Xbox Series X', value: 799.99, display: '$799', color: 'accent'}, {label: 'PS5 Pro', value: 899.99, display: '$899', color: 'bad'}]} /></>
    ),
  },
  {
    id: 'S05', kind: 'A', line: L('S05'), sfx: [{at: s(at('S05', '$50')), name: 'stamp', volume: 0.45}],
    render: (d) => (
      <ARoll dur={d} punch={1.12}>
        <Emphasis text="+$50" color="bad" delay={at('S05', '$50', -4)} />
        <LowerThird title="Switch 2: +$50 (11%)" sub="Source: Statista" logo="Nintendo" delay={at('S05', 'Nintendo', 2)} />
      </ARoll>
    ),
  },
  {
    id: 'S06', kind: 'V', line: L('S06'),
    sfx: [{at: s(at('S06', '5.59', -8)), name: 'riser', volume: 0.3}, {at: s(at('S06', 'consoles')), name: 'impact', volume: 0.5}],
    render: () => (
      <><Background /><BigNumber to={559000} kicker="US consoles sold · Aug 2026" sub="−15% vs Aug 2025 · Circana"
        delay={at('S06', '5.59', -8)} countFrames={26} color="bad" size={150} /></>
    ),
  },
  {
    id: 'S07', kind: 'A', line: L('S07'), sfx: [{at: s(at('S07', 'low')), name: 'impact', volume: 0.55}],
    render: (d) => (
      <ARoll dur={d} punch={1.15}>
        <Emphasis text="13-YEAR LOW" color="bad" delay={at('S07', '13', -4)} size={140} />
        <LowerThird title="Lowest August since 2013" sub="US console units · Circana" delay={at('S07', '2013', 2)} />
      </ARoll>
    ),
  },
  {
    id: 'S08', kind: 'V', line: L('S08'),
    sfx: [{at: 0.3, name: 'whoosh-soft'}, {at: s(at('S08', '33%')), name: 'error'}, {at: s(at('S08', '25%')), name: 'error'}],
    render: () => (
      <><Background /><StatPair
        top={{kicker: 'Xbox · units, Jan–Aug 2026', value: '−33%', color: 'bad', trend: 'down', at: at('S08', 'Xbox', -6)}}
        bottom={{kicker: 'PlayStation · same period', value: '−25%', sub: 'vs 2025 · US · Circana', color: 'bad', trend: 'down', at: at('S08', 'PlayStation', -6)}} /></>
    ),
  },
  {
    id: 'S09', kind: 'A', line: L('S09'), sfx: [{at: s(at('S09', 'kyun?')), name: 'impact', volume: 0.5}],
    render: (d) => <ARoll dur={d} punch={1.16}><Emphasis text="KYUN?" delay={at('S09', 'kyun?', -4)} /></ARoll>,
  },
  {
    id: 'S10', kind: 'V', line: L('S10'),
    sfx: [{at: 0.3, name: 'whoosh-soft'}, {at: s(at('S10', 'memory')), name: 'pop'}, {at: s(at('S10', '2.5')), name: 'impact', volume: 0.55}],
    render: () => (
      <><Background /><BigNumber to={2.5} decimals={1} suffix="×" locale="en-US" kicker="Memory prices · Microsoft est." sub="AI demand → chip shortage"
        delay={at('S10', 'memory', -4)} countFrames={30} color="bad" /></>
    ),
  },
  {
    id: 'S11', kind: 'V', line: L('S11'), pip: 'br',
    sfx: [{at: s(at('S11', 'tariffs.')), name: 'stamp', volume: 0.45}, {at: s(at('S11', 'customers')), name: 'pop'}],
    render: () => (
      <><Background /><TagStack title="Why consoles cost more" color="bad" tags={[
        {text: 'AI chip crunch', at: 4},
        {text: 'RAM + storage 2.5×', at: 12},
        {text: 'Tariffs', at: at('S11', 'tariffs.', -4)},
        {text: 'Passed on to buyers', at: at('S11', 'customers', -4)},
      ]} /></>
    ),
  },
  {
    id: 'S12', kind: 'V', line: L('S12'),
    sfx: [{at: 0.3, name: 'whoosh-soft'}, {at: s(at('S12', 'Mushkil.')), name: 'error'}, {at: s(at('S12', 'double')), name: 'impact', volume: 0.5}],
    render: () => (
      <><Background /><LineChart title="Memory + storage price, × earlier level" headline="Could double again by fall 2027"
        points={[{x: 'Earlier', y: 1}, {x: '2026', y: 2.5}, {x: 'Fall 2027', y: 5}]} suffix="×" decimals={1} yMin={0} yMax={5.5} color="bad"
        callout={{index: 2, label: 'Microsoft estimate', color: 'bad'}} delay={at('S12', 'Memory', -6)} drawFrames={50} /></>
    ),
  },
  {
    id: 'S13', kind: 'A', line: L('S13'), sfx: [{at: s(at('S13', 'mehnga!')), name: 'stamp', volume: 0.45}],
    render: (d) => (
      <ARoll dur={d} punch={1.12}>
        <Emphasis text="USED > NEW?" color="bad" delay={at('S13', 'PS5', -4)} size={130} />
        <LowerThird title="Used PS5 Pro above new price" sub="Some US stores · Hardware Busters" logo="PlayStation" delay={at('S13', 'Kuch', 0)} />
      </ARoll>
    ),
  },
  {
    id: 'S14', kind: 'S', line: L('S14'),
    sfx: [{at: s(at('S14', 'naya')), name: 'error'}, {at: s(at('S14', 'Bundles')), name: 'ding', volume: 0.5}, {at: s(at('S14', 'price')), name: 'ding', volume: 0.5}],
    render: (d) => (
      <Split dur={d} top={<Checklist title="Console lena hai? Abhi" items={[
        {label: 'New, full price', ok: false, at: at('S14', 'naya', -4)},
        {label: 'Wait for bundles / deals', ok: true, at: at('S14', 'Bundles', -4)},
        {label: 'Used: compare vs new', ok: true, at: at('S14', 'price', -4)},
      ]} />} />
    ),
  },
  {
    id: 'S15', kind: 'A', line: L('S15'), sfx: [{at: s(at('S15', 'wait')), name: 'pop'}, {at: s(at('S15', 'Comment')), name: 'ding'}],
    render: (d) => (
      <ARoll dur={d} punch={1.08}>
        <Emphasis text="BUY YA WAIT?" delay={at('S15', 'Aap', 2)} />
        <CtaPill text="Comment karo ↓" delay={at('S15', 'Comment')} />
      </ARoll>
    ),
  },
];

export const {Component: Reel009, frames: REEL009_FRAMES, scenes: REEL009_SCENES} = buildReel(scenes, {
  theme: 'neon',
  timing: 'spoken',
  voice: {dir: 'vo/reel-009', manifest, pad: PAD},
  music: {src: 'music/tech.m4a', volume: 0.3},
});
