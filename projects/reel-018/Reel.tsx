import React from 'react';
import manifest from '../../assets/vo/reel-018/manifest.json';
import {Background} from '../../templates/Background';
import {BarCompare} from '../../templates/BarCompare';
import {BigNumber} from '../../templates/BigNumber';
import {Checklist} from '../../templates/Checklist';
import {CompanyVersus} from '../../templates/CompanyVersus';
import {EarningsCard} from '../../templates/EarningsCard';
import {IndiaMap} from '../../templates/IndiaMap';
import {NotEqual} from '../../templates/NotEqual';
import {Emphasis} from '../../templates/Overlays';
import {PackShrink} from '../../templates/PackShrink';
import {ProcessFlow} from '../../templates/ProcessFlow';
import {buildReel, type Scene} from '../../templates/ReelBuilder';
import {StatementCard} from '../../templates/StatementCard';
import {TugOfWar} from '../../templates/TugOfWar';
import {Fine, voiceKit} from '../../templates/reelKit';
import lines from './lines.json';

// Reliance vs Britannia: ₹5 ke biscuit pe price war kyun mushkil?
// indian-business · versus · faceless · english af_heart 1.1× · theme newsprint · music serious.
// Sources: see notes.md (RCPL release via PTI/The Week 2 Nov 2026; Britannia Q2 FY27 as reported 6 Nov 2026).
const {L, at, s, pad} = voiceKit(lines, manifest);

const PACK = {count: 10, label: 'More biscuits'};
const PACK_LESS = {count: 8, label: 'Fewer biscuits'};

const scenes: Scene[] = [
  {
    id: 'S01', kind: 'V', line: L('S01'),
    sfx: [{at: 0.15, name: 'riser', volume: 0.4}, {at: s(at('S01', 'biscuits')), name: 'impact', volume: 0.5}],
    render: () => (
      <><Background /><TugOfWar kicker="The ₹5 biscuit fight" title="Cola playbook, new aisle"
        left={{name: 'Reliance', sub: 'Campa → Independence', logo: 'Reliance Consumer Products', demand: 'GO CHEAP', tone: 'blue', at: at('S01', 'Campa', -4)}}
        right={{name: 'Britannia', sub: 'Market leader', logo: 'Britannia', demand: 'HOLD', tone: 'bad', at: at('S01', 'biscuits', -6)}}
        steps={[{at: at('S01', 'shook'), pos: -0.3}, {at: at('S01', 'biscuits'), pos: 0.05}]} /></>
    ),
  },
  {
    id: 'S02', kind: 'V', line: L('S02'), transition: 'flash',
    sfx: [{at: s(at('S02', '₹5')), name: 'stamp', volume: 0.5}, {at: s(at('S02', 'room')), name: 'tick'}],
    render: () => (
      <><Background tint="bad" /><BigNumber to={5} prefix="₹" kicker="The floor" sub="Where's the room below it?" color="bad" delay={at('S02', '₹5', -6)} countFrames={8} size={360} /></>
    ),
  },
  {
    id: 'S03', kind: 'V', line: L('S03'), transition: 'whip',
    sfx: [{at: s(at('S03', 'Tamil')), name: 'pop'}, {at: s(at('S03', '28')), name: 'ding', volume: 0.4}],
    render: () => (
      <><Background /><IndiaMap title="Reliance Independence biscuits" headline="Rollout from 2 Nov 2026" width={760}
        highlight={[{state: 'Tamil Nadu', color: 'accent', at: at('S03', 'Tamil', -4), label: 'Tamil Nadu', value: '9 variants · 28 SKUs'}]} />
        <Fine text="Reliance Consumer Products statement (PTI / The Week, 2 Nov 2026). Packs from ₹5 to ₹125, as reported." top={1240} /></>
    ),
  },
  {
    id: 'S04', kind: 'V', line: L('S04'), transition: 'zoom',
    sfx: [{at: s(at('S04', '₹10')), name: 'pop'}, {at: s(at('S04', '₹20')), name: 'pop'}],
    render: () => (
      <><Background /><BarCompare title="Cola: the Campa play" max={25} badge="½" delay={at('S04', '₹10', -8)} bars={[
        {label: 'Campa · 200 ml', value: 10, display: '₹10', color: 'good'},
        {label: 'Coke / Pepsi · 250 ml', value: 20, display: '₹20', color: 'bad'},
      ]} />
        <Fine text="Bottle prices as reported (Oct 2024 coverage). Pack sizes differ." top={1240} /></>
    ),
  },
  {
    id: 'S05', kind: 'V', line: L('S05'), transition: 'whip',
    sfx: [{at: s(at('S05', 'fatter')), name: 'ding', volume: 0.45}, {at: s(at('S05', 'respond')), name: 'tick'}],
    render: () => (
      <><Background tint="good" /><CompanyVersus title="Trade margin to distributors"
        left={{name: 'Campa', logo: 'Campa', color: 'good'}}
        right={{name: 'Coke / Pepsi', color: 'bad'}}
        rows={[{label: 'Trade margin', left: 7, right: 4.25, leftDisplay: '6–8%', rightDisplay: '3.5–5%', better: 'high'}]}
        verdict="The trade pushes the brand that pays more" delay={at('S05', 'fatter', -10)} />
        <Fine text="Distributor trade margins as reported (2024 coverage); ranges, not exact" top={1240} /></>
    ),
  },
  {
    id: 'S06', kind: 'V', line: L('S06'), transition: 'flash',
    sfx: [{at: s(at('S06', 'biscuits')), name: 'stamp', volume: 0.5}],
    render: () => (
      <><Background tint="accent" /><Emphasis text="SAME PLAY?" delay={at('S06', 'same', -4)} top={620} size={140} />
        <Emphasis text="IN BISCUITS" delay={at('S06', 'biscuits', -2)} top={900} size={110} color="bad" /></>
    ),
  },
  {
    id: 'S07', kind: 'V', line: L('S07'), transition: 'whip',
    sfx: [{at: s(at('S07', 'Rakshit')), name: 'pop'}, {at: s(at('S07', '₹10')), name: 'ding', volume: 0.45}],
    render: () => (
      <><Background /><StatementCard initials="RH" speaker="Rakshit Hargave" context="MD & CEO, Britannia · Q2 FY27 analyst call, 6 Nov 2026"
        statement="A large part of the biscuit market already sells at *₹5 and ₹10*, so a Campa-style *price disruption* is harder here."
        note="Paraphrased from Reuters / BW Retail World reports; not a verbatim quote" color="bad" /></>
    ),
  },
  {
    id: 'S08', kind: 'V', line: L('S08'), transition: 'zoom',
    sfx: [{at: s(at('S08', 'twist')), name: 'whoosh-soft'}, {at: s(at('S08', '3.5%')), name: 'impact', volume: 0.5}],
    render: () => (
      <><Background tint="bad" /><BigNumber to={3.5} decimals={1} prefix="+" suffix="%" kicker="Britannia's own price hike · Q2 FY27" sub="In the middle of a new rival's entry" color="bad" delay={at('S08', 'raised', -6)} countFrames={20} />
        <Fine text="As reported from the Q2 FY27 results / call (Nov 2026)" top={1240} /></>
    ),
  },
  {
    id: 'S09', kind: 'V', line: L('S09'), transition: 'whip',
    sfx: [{at: s(at('S09', 'shrunk')), name: 'whoosh-soft'}, {at: s(at('S09', 'Palm')), name: 'tick'}, {at: s(at('S09', 'sugar')), name: 'tick'}],
    render: () => (
      <><Background /><PackShrink kicker="Same price, less inside" price="₹5" from={PACK} to={PACK_LESS}
        shrinkAt={at('S09', 'shrunk', -4)} step={7}
        chips={[{text: 'Palm oil ↑', at: at('S09', 'Palm', -2), tone: 'bad'}, {text: 'Sugar ↑', at: at('S09', 'sugar', -2), tone: 'bad'}]}
        note="Illustration: Britannia reported grammage cuts earlier in 2026; actual biscuit counts vary by pack" /></>
    ),
  },
  {
    id: 'S10', kind: 'V', line: L('S10'), transition: 'cut',
    sfx: [{at: s(at('S10', 'Profit')), name: 'pop'}, {at: s(at('S10', 'slipped')), name: 'error', volume: 0.4}],
    render: () => (
      <><Background /><EarningsCard company="Britannia Industries" logo="Britannia" period="Q2 FY27 (Jul–Sep 2026)" headline="Profit up. Margin down."
        metrics={[
          {label: 'Net sales', value: '₹5,542 Cr', change: '+16.6%'},
          {label: 'Net profit', value: '₹726 Cr', change: '+10.8%'},
          {label: 'EBITDA margin', value: '18.2%', prev: '19.7%', change: '−1.5 pts', color: 'bad'},
        ]}
        focus={2} verdict="Costs are rising faster than prices" verdictColor="bad"
        source="As reported: BW Retail World, exchange4media, Business Today (6 Nov 2026); consolidated revenue reported as ₹5,598 Cr"
        delay={at('S10', 'Profit', -8)} /></>
    ),
  },
  {
    id: 'S11', kind: 'V', line: L('S11'), transition: 'whip',
    sfx: [{at: s(at('S11', 'biscuits')), name: 'tick'}, {at: s(at('S11', 'retailer')), name: 'tick'}, {at: s(at('S11', 'distribution')), name: 'ding', volume: 0.45}],
    render: () => (
      <><Background /><ProcessFlow title="If price can't drop, the fight moves"
        steps={['Price floor: ₹5', 'Biscuits per pack', 'Retailer margin', 'Distribution reach']}
        at={[2, at('S11', 'biscuits', -4), at('S11', 'retailer', -4), at('S11', 'distribution', -4)]} />
        <Fine text="Our analysis of the competitive levers" top={1240} /></>
    ),
  },
  {
    id: 'S12', kind: 'V', line: L('S12'), transition: 'flash',
    sfx: [{at: s(at('S12', 'margin')), name: 'impact', volume: 0.55}],
    render: () => (
      <><Background tint="accent" /><NotEqual left="Price war" right="Margin war" at={at('S12', 'margin', -4)} leftTone="muted" rightTone="bad" /></>
    ),
  },
  {
    id: 'S13', kind: 'V', line: L('S13'), transition: 'whip',
    sfx: [{at: s(at('S13', 'view')), name: 'tick'}, {at: s(at('S13', 'responded')), name: 'tick'}, {at: s(at('S13', 'Tamil')), name: 'tick'}],
    render: () => (
      <><Background /><Checklist title="Before you call it" items={[
        {label: "'No room' = a rival's view (Britannia)", ok: true, at: at('S13', 'view', -6)},
        {label: 'Reliance response on pricing', ok: false, pending: true, at: at('S13', 'responded', -6)},
        {label: 'Rollout beyond Tamil Nadu', ok: false, pending: true, at: at('S13', 'Tamil', -6)},
      ]} />
        <Fine text="Reliance had not publicly responded to the CEO's remarks, as of 20 Nov 2026" top={1240} /></>
    ),
  },
  {
    id: 'S14', kind: 'V', line: L('S14'), transition: 'zoom',
    sfx: [{at: s(at('S14', 'skip')), name: 'whoosh-soft'}, {at: s(at('S14', 'grams')), name: 'stamp', volume: 0.5}],
    render: () => (
      <><Background tint="good" /><PackShrink kicker="Next time at the shop" title="Read the back, not the tag" price="₹5"
        from={{count: 8, label: 'Net wt: __ g'}} focusAt={at('S14', 'Check', -4)}
        stamp={{text: 'CHECK GRAMS', at: at('S14', 'grams', -2), tone: 'good'}} /></>
    ),
  },
];

export const {Component: Reel018, frames: REEL018_FRAMES, scenes: REEL018_SCENES} = buildReel(scenes, {
  theme: 'newsprint',
  timing: 'spoken',
  voice: {dir: 'vo/reel-018', manifest, pad},
  music: {src: 'music/serious.m4a', volume: 0.3},
});
