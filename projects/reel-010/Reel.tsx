import React from 'react';
import manifest from '../../assets/vo/reel-010/manifest.json';
import {Background} from '../../templates/Background';
import {BigNumber} from '../../templates/BigNumber';
import {wordAt} from '../../templates/Captions';
import {Checklist} from '../../templates/Checklist';
import {HeadlineCard} from '../../templates/HeadlineCard';
import {LineChart} from '../../templates/LineChart';
import {NotEqual} from '../../templates/NotEqual';
import {Emphasis} from '../../templates/Overlays';
import {ProcessFlow} from '../../templates/ProcessFlow';
import {buildReel, type Scene} from '../../templates/ReelBuilder';
import {ShelfPrices} from '../../templates/ShelfPrices';
import {TagStack} from '../../templates/TagStack';
import {Timeline} from '../../templates/Timeline';
import {sec} from '../../templates/theme';
import lines from './lines.json';

// Scene list mirrors scene-plan.md. Words live in lines.json; scene lengths come from the voiceover.
// Faceless (job face: none): every scene is a graphic. Hinglish voice hm_omega 1.25×.

const PAD = 0.45;
type Id = keyof typeof lines.lines;
const L = (id: Id) => lines.lines[id].line;
const F = (id: Id) => sec(manifest[id] + PAD);
const at = (id: Id, word: string, offset = 0) => wordAt(L(id), F(id), word, offset, 'spoken');
const s = (frames: number) => frames / 30;

const scenes: Scene[] = [
  {
    id: 'S01', kind: 'V', line: L('S01'),
    sfx: [{at: 0.4, name: 'whoosh-soft'}, {at: s(at('S01', 'pocket')), name: 'impact', volume: 0.55}],
    render: () => (
      <><Background /><HeadlineCard kicker="US console prices · 2026" headline="Consoles used to get cheaper with age. Not anymore."
        highlight="Not anymore." meta="PS5 · Xbox · Switch 2" source="Source: TechRadar, Player.one" /></>
    ),
  },
  {
    id: 'S02', kind: 'V', line: L('S02'), transition: 'whip',
    sfx: [{at: s(at('S02', 'PS4')), name: 'pop'}, {at: s(at('S02', '$299.')), name: 'ding', volume: 0.45}],
    render: () => (
      <><Background /><LineChart title="PS4 · US price" headline="The old rule: older = cheaper"
        points={[{x: '2013 launch', y: 399}, {x: '2015', y: 349}, {x: '2016', y: 299}]} prefix="$" yMin={250} yMax={450} color="good"
        callout={{index: 2, label: '−$100 in 3 years', color: 'good'}} delay={at('S02', 'PS4', -6)} drawFrames={70} /></>
    ),
  },
  {
    id: 'S03', kind: 'V', line: L('S03'), transition: 'flash',
    sfx: [{at: s(at('S03', 'ulta')), name: 'stamp', volume: 0.5}],
    render: () => <><Background /><NotEqual left="Older" right="Cheaper" at={at('S03', 'ulta', -4)} note="Not this generation" /></>,
  },
  {
    id: 'S04', kind: 'V', line: L('S04'), transition: 'whip',
    sfx: [{at: s(at('S04', 'PS5')), name: 'pop'}, {at: s(at('S04', 'Series')), name: 'pop'}, {at: s(at('S04', '$300!')), name: 'impact', volume: 0.5},
      {at: s(at('S04', 'Switch')), name: 'pop'}, {at: s(at('S04', '$50')), name: 'stamp', volume: 0.4}],
    render: () => (
      <><Background /><ShelfPrices kicker="Launch price → now · US" title="Same console. Higher price." source="Source: Player.one, TechRadar (Aug–Nov 2026)"
        items={[
          {name: 'PS5', logo: 'PlayStation', sub: 'Disc · 2020', from: '$499', to: '$649', delta: '+$150', at: 6, flipAt: at('S04', 'PS5', 4)},
          {name: 'Series X', logo: 'Xbox', sub: '1TB · 2020', from: '$499', to: '$799', delta: '+$300', at: 10, flipAt: at('S04', 'Series', 4)},
          {name: 'Switch 2', logo: 'Nintendo', sub: '2025', from: '$449', to: '$499', delta: '+$50', at: 14, flipAt: at('S04', 'Switch', 4)},
        ]} note="List prices, rounded down from $x.99" /></>
    ),
  },
  {
    id: 'S05', kind: 'V', line: L('S05'), transition: 'zoom',
    sfx: [{at: s(at('S05', 'kyun?')), name: 'impact', volume: 0.55}],
    render: () => <><Background /><Emphasis kicker="Purana console, naya daam" text="KYUN?" delay={at('S05', 'mehnga', 0)} top={620} size={220} /></>,
  },
  {
    id: 'S06', kind: 'V', line: L('S06'), transition: 'whip',
    sfx: [{at: s(at('S06', 'memory.')), name: 'pop'}, {at: s(at('S06', 'AI')), name: 'pop'}, {at: s(at('S06', 'tight.')), name: 'error'}],
    render: () => (
      <><Background /><ProcessFlow title="Reason 1 · Memory"
        steps={['AI data centres need huge memory', 'Chip makers shift to server chips', 'Less memory for gaming', 'Console cost ↑']}
        at={[at('S06', 'memory.', -4), at('S06', 'AI', -4), at('S06', 'gaming', -4), at('S06', 'tight.', -2)]} /></>
    ),
  },
  {
    id: 'S07', kind: 'V', line: L('S07'), transition: 'cut',
    sfx: [{at: s(at('S07', 'Microsoft')), name: 'riser', volume: 0.3}, {at: s(at('S07', '2.5')), name: 'impact', volume: 0.55}],
    render: () => (
      <><Background /><BigNumber to={2.5} decimals={1} prefix=">" suffix="×" locale="en-US" kicker="Memory + storage prices · Microsoft"
        sub="Xbox Wire, June 2026" delay={at('S07', 'Microsoft', 0)} countFrames={30} color="bad" /></>
    ),
  },
  {
    id: 'S08', kind: 'V', line: L('S08'), transition: 'whip',
    sfx: [{at: s(at('S08', 'double')), name: 'impact', volume: 0.5}],
    render: () => (
      <><Background /><LineChart title="Memory + storage price, × earlier level" headline="Could double again by fall 2027"
        points={[{x: 'Before', y: 1}, {x: '2026', y: 2.5}, {x: 'Fall 2027', y: 5}]} suffix="×" decimals={1} yMin={0} yMax={5.5} color="bad"
        callout={{index: 2, label: 'Microsoft forecast', color: 'bad'}} delay={4} drawFrames={50} /></>
    ),
  },
  {
    id: 'S09', kind: 'V', line: L('S09'), transition: 'flash',
    sfx: [{at: s(at('S09', 'tariffs.')), name: 'stamp', volume: 0.45}, {at: s(at('S09', 'Supreme')), name: 'pop'}],
    render: () => (
      <><Background /><Timeline title="Reason 2 · US tariffs (2026)" items={[
        {date: 'Feb 20', title: 'Court strikes IEEPA tariffs', sub: 'US Supreme Court · emergency-powers law', at: at('S09', 'Supreme', -4), color: 'good'},
      ]} /></>
    ),
  },
  {
    id: 'S10', kind: 'V', line: L('S10'), transition: 'cut',
    sfx: [{at: s(at('S10', 'naye')), name: 'pop'}, {at: s(at('S10', 'ruke')), name: 'error'}],
    render: () => (
      <><Background /><Timeline title="Reason 2 · US tariffs (2026)" items={[
        {date: 'Feb 20', title: 'Court strikes IEEPA tariffs', sub: 'US Supreme Court', at: -1, color: 'good'},
        {date: 'Feb 24', title: '10% surcharge (Section 122)', sub: 'Through July 24', at: at('S10', 'naye', -4), color: 'bad'},
        {date: 'July', title: '10–12.5% tariffs (Section 301)', sub: '60 trading partners', at: at('S10', 'tariffs', 4), color: 'bad'},
        {date: 'Aug–Sep', title: 'Series X $799 · Switch 2 $499', sub: 'Prices kept rising', at: at('S10', 'ruke', -4), color: 'bad'},
      ]} /></>
    ),
  },
  {
    id: 'S11', kind: 'V', line: L('S11'), transition: 'whip',
    sfx: [{at: s(at('S11', 'Nintendo')), name: 'ding', volume: 0.45}, {at: s(at('S11', 'Sony')), name: 'tick'}],
    render: () => (
      <><Background /><Checklist title="Who blamed what?" items={[
        {label: 'Microsoft: memory + storage 2.5×', ok: true, at: 6},
        {label: 'Nintendo: memory chips + tariffs', ok: true, at: at('S11', 'Nintendo', -2)},
        {label: 'Sony: no specific cause named', ok: false, pending: true, at: at('S11', 'Sony', -2)},
      ]} /></>
    ),
  },
  {
    id: 'S12', kind: 'V', line: L('S12'), transition: 'zoom',
    sfx: [{at: s(at('S12', 'August')), name: 'riser', volume: 0.3}, {at: s(at('S12', 'kam!')), name: 'impact', volume: 0.55}],
    render: () => (
      <><Background /><BigNumber to={559000} kicker="US consoles sold · Aug 2026" sub="Lowest August since 2013 · Circana"
        delay={at('S12', 'August', -4)} countFrames={30} color="bad" size={150} /></>
    ),
  },
  {
    id: 'S13', kind: 'V', line: L('S13'), transition: 'whip',
    sfx: [{at: s(at('S13', 'wapas')), name: 'pop'}, {at: s(at('S13', 'Price')), name: 'pop'}, {at: s(at('S13', 'bundles')), name: 'ding', volume: 0.45}],
    render: () => (
      <><Background /><TagStack title="What analysts expect" color="accent" tags={[
        {text: 'Old pattern not coming back', at: at('S13', 'wapas', -4)},
        {text: 'Price cuts unlikely', at: at('S13', 'Price', -4)},
        {text: 'More bundles + tiers', at: at('S13', 'bundles', -4)},
      ]} /></>
    ),
  },
  {
    id: 'S14', kind: 'V', line: L('S14'), transition: 'flash',
    sfx: [{at: s(at('S14', 'street')), name: 'ding', volume: 0.5}, {at: s(at('S14', 'wait')), name: 'pop'}, {at: s(at('S14', 'Comment')), name: 'ding'}],
    render: () => (
      <><Background /><Checklist title="Console lene se pehle" items={[
        {label: 'Aaj ka street price check karo', ok: true, at: at('S14', 'street', -4)},
        {label: 'Lenge ya wait? Comment karo ↓', ok: false, pending: true, at: at('S14', 'Comment', -4)},
      ]} /><Emphasis text="BUY YA WAIT?" delay={at('S14', 'Lenge', -2)} top={860} size={120} /></>
    ),
  },
];

export const {Component: Reel010, frames: REEL010_FRAMES, scenes: REEL010_SCENES} = buildReel(scenes, {
  theme: 'midnight',
  timing: 'spoken',
  voice: {dir: 'vo/reel-010', manifest, pad: PAD},
  music: {src: 'music/news.m4a', volume: 0.3},
});
