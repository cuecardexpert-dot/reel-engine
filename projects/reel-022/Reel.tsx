import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import manifest from '../../assets/vo/reel-022/manifest.json';
import {Background} from '../../templates/Background';
import {BarCompare} from '../../templates/BarCompare';
import {BigNumber} from '../../templates/BigNumber';
import {FlowChain} from '../../templates/FlowChain';
import {FuelPump} from '../../templates/FuelPump';
import {Gauge} from '../../templates/Gauge';
import {NewsCard} from '../../templates/NewsCard';
import {buildReel, type Scene} from '../../templates/ReelBuilder';
import {RevenueBreakdown} from '../../templates/RevenueBreakdown';
import {StatPair} from '../../templates/StatPair';
import {TagStack} from '../../templates/TagStack';
import {TugOfWar} from '../../templates/TugOfWar';
import {MoneyCounter} from '../../templates/MoneyCounter';
import {BigCard, HookBurn, HookHead, MayStepChart, MiniBars, PunchIn, Src, Switch} from './Overlays';
import {voiceKit} from '../../templates/reelKit';
import {Unfit} from '../../templates/fit';
import fit from './fit.json';
import lines from './lines.json';

// Your Diesel Price Is Frozen. Who's Paying for It?
// indian-business · story · faceless · english af_heart 1.1× · theme luxe · music news. Sources: see notes.md.
const {L, F, at, s, pad} = voiceKit(lines, manifest, 0.25); // v7: pad 0.35 → 0.25 s (tighter holds)

// May step chart (₹87.67 → ₹95.20, FROZEN flag): builds at the end of S01, continues already drawn in S02.
const MayChart: React.FC<{drawn?: boolean; nov: number; badgeAt?: number}> = ({drawn, nov, badgeAt}) => {
  const o = drawn ? -60 : -8;
  return (
    // v6 (critic v5): one-off chart, only ₹87.67 and ₹95.20 labelled, the hikes as unlabeled dots.
    <><Background /><MayStepChart badgeAt={badgeAt}
      steps={[
        {price: 87.67, x: 200, at: o - 4},
        {price: 90.67, x: 380, at: o},
        {price: 91.58, x: 460, at: o + 4},
        {price: 92.49, x: 540, at: o + 8},
        {price: 95.20, x: 620, at: o + 12},
        {price: 95.20, x: 940, at: nov},
      ]} />
      <Src text="AIR News, Autocar India (May); ThePrint (1 Nov)" top={1325} /></>
  );
};

// S14 end card (also continued in the S15 hold).
const EndCard: React.FC = () => (
  <><Background tint="bad" /><TugOfWar kicker="What to watch" title="If crude climbs again, who pays?"
    left={{name: 'Oil companies', sub: 'Indian Oil · BPCL · HPCL', demand: 'ABSORB', tone: 'accent', at: -6}}
    right={{name: 'You', sub: 'At the pump', demand: 'PAY MORE', tone: 'bad', at: 0}}
    steps={[{at: at('S14', 'climbs'), pos: -0.3}, {at: at('S14', 'you.'), pos: 0.35}, {at: F('S14') + 4, pos: 0.5}]}
    chips={[
      {text: 'Price frozen since 25 May', at: 2, side: 'right'},
      {text: 'Losses shrink as crude cools', at: at('S14', 'pays?', -2), side: 'left'},
    ]}
    note="No official word on a hike, a cut or compensation (as of 20 Nov 2026)" /></>
);

const scenes: Scene[] = [
  {
    id: 'S01', kind: 'V', line: L('S01'),
    sfx: [{at: 0.1, name: 'riser', volume: 0.4}, {at: 1.5, name: 'whoosh-soft', volume: 0.4}, {at: s(at('S01', 'Yet')), name: 'stamp', volume: 0.5}, {at: 2.5, name: 'pop'}, {at: 3.5, name: 'whoosh-soft', volume: 0.5}],
    render: () => (
      // v5: punch-in on −₹28 at 1.5 s, "WHY SELL MORE?" at 2.5 s, cut to the May step chart at 3.5 s.
      <Switch at={105}
        before={<><Background tint="bad" />
          <PunchIn at={45} hold={22} scale={1.12} origin="68% 40%">
          <AbsoluteFill style={{transform: 'translateY(150px) scale(0.9)', transformOrigin: '50% 0%'}}>
          <FuelPump price="95.20" priceLabel="Delhi · ₹ / litre" lockAt={-12} lockText="FROZEN"
          rows={[
            {label: 'Loss / litre, up to', at: -12, tone: 'bad', counter: {from: 28, to: 28, at: -12, frames: 1, prefix: '−₹'}},
            {label: 'Sales', value: 'UP ▲', at: Math.min(42, at('S01', 'Yet', -3)), tone: 'good'},
          ]}
          flow={[Math.min(42, at('S01', 'Yet')), 100]}
          stamp={{text: 'WHY SELL MORE?', at: 75}} />
          <HookBurn /></AbsoluteFill></PunchIn>
          <HookHead />
          <Src text="Loss: Jefferies estimate, Oct 2026" top={1325} /></>}
        after={<MayChart nov={9999} />} />
    ),
  },
  {
    id: 'S02', kind: 'V', line: L('S02'), transition: 'cut',
    sfx: [{at: s(at('S02', 'May.')), name: 'stamp', volume: 0.45}, {at: s(at('S02', 'October', -3)), name: 'whoosh-soft'}, {at: s(at('S02', '25%')), name: 'impact', volume: 0.5}],
    render: () => (
      // v5: continues S01's May step chart (already drawn, no empty frame); Nov + FROZEN flag land on "May",
      // then a hard switch to +25.4% with the bars already full in its first frame.
      <><Switch at={at('S02', 'October', -3)}
        before={<MayChart drawn nov={at('S02', 'May.', -10)} badgeAt={at('S02', 'May.', -4)} />}
        after={<><Background tint="good" /><AbsoluteFill style={{transform: 'translateY(-250px)'}}><BigNumber from={8} to={25.4} decimals={1} prefix="+" suffix="%" color="good" delay={0} countFrames={Math.max(8, at('S02', '25%') - at('S02', 'October', -3) + 4)}
          kicker="State pumps' diesel sales · 1–15 Oct vs last year" sub="Indian Oil · BPCL · HPCL, same frozen price" /></AbsoluteFill>
          <MiniBars at={-30} top={960} title="Diesel sold, 1–15 Oct" rows={[
            {label: '2025', pct: 0.78, text: 'base', color: 'muted'},
            {label: '2026', pct: 0.98, text: '+25.4%', color: 'good'},
          ]} />
          <Src text="Industry data via Reuters / ET, mid-Oct 2026" top={1250} /></>} /></>
    ),
  },
  {
    id: 'S04', kind: 'V', line: L('S04'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh-soft', volume: 0.5}, {at: s(at('S04', '₹40')), name: 'impact', volume: 0.5}],
    render: () => (
      // v5: fixed placement (not auto-fit) so the pair ends just above the source + caption line.
      <><Background /><Unfit><AbsoluteFill style={{transform: 'translateY(255px) scale(1.04)', transformOrigin: '50% 50%'}}><StatPair
        top={{kicker: 'At the pump', value: '₹95.20', sub: 'Frozen retail price, Delhi', color: 'good', at: -6}}
        bottom={{kicker: 'Bulk diesel, by September', value: '+₹40 / L', sub: 'Up to this much more than pump diesel', color: 'bad', trend: 'up', at: -6}}
        divider={{text: 'VS', at: -6}} /></AbsoluteFill></Unfit>
        <Src text="PTI, Sep 2026 (later reports: up to ₹50)" top={1365} /></>
    ),
  },
  {
    id: 'S05', kind: 'V', line: L('S05'), transition: 'zoom',
    sfx: [{at: s(at('S05', 'switched?')), name: 'whoosh-soft'}, {at: s(at('S05', 'Factories,')), name: 'pop'}, {at: s(at('S05', 'hospitals,')), name: 'pop'}, {at: s(at('S05', 'data')), name: 'pop'}],
    render: () => (
      <><Background /><FlowChain kicker="Where big buyers went"
        nodes={[
          {label: 'Bulk diesel, delivered', sub: 'The usual route, by September', value: '+₹40 / L', color: 'bad', strikeAt: at('S05', 'switched?', -2)},
          {label: 'State retail pump', sub: 'Frozen price, Delhi', value: '₹95.20', color: 'good'},
          {label: 'Who came to the pumps?', color: 'accent', focus: true, items: [
            {text: 'Factories', at: at('S05', 'Factories,', -2)},
            {text: 'Hospitals', at: at('S05', 'hospitals,', -2)},
            {text: 'Data centres', at: at('S05', 'data', -2)},
          ]},
        ]}
        links={[
          {label: 'save up to ₹40 / L', at: at('S05', 'switched?', -6), color: 'good'},
          {label: '400–600 L a fill', at: at('S05', 'Factories,', -6), kind: 'money'},
        ]} />
        <Src text="Buyers and volumes as reported by PTI (Sep 2026)" top={1312} /></>
    ),
  },
  {
    id: 'S06', kind: 'V', line: L('S06'), transition: 'flash',
    sfx: [{at: 0.2, name: 'whoosh-soft'}, {at: s(at('S06', 'capped')), name: 'stamp', volume: 0.45}],
    render: () => (
      // v5: card at ~85% width, placed low so card + tag end just above the caption line (fixed, not auto-fit).
      <><Background tint="bad" /><Unfit><AbsoluteFill style={{transform: 'translateY(120px) scale(1.06)', transformOrigin: '50% 50%'}}>
        <NewsCard source="ThePrint (PTI)" date="Sep 2026" tag="Business"
        headline="Jio-bp, Nayara cap diesel sales, PSUs to follow as industrial buyers shift to cheaper pump fuel"
        highlight="cap diesel sales" delay={0} />
        <TagStack top={1110} color="bad" tags={[
          {text: 'Jio-bp: 50 L / customer / day', at: at('S06', 'capped', 4)},
        ]} /></AbsoluteFill></Unfit>
        </>
    ),
  },
  {
    id: 'S07', kind: 'V', line: L('S07'), transition: 'cut',
    sfx: [{at: s(at('S07', 'kept')), name: 'tick'}, {at: s(at('S07', 'loss:')), name: 'tick'}, {at: s(at('S07', '₹570')), name: 'impact', volume: 0.55}],
    render: () => (
      <><Background tint="bad" /><MoneyCounter amount={5.7e9} currency="₹" unit="crore" color="bad" delay={0}
        countFrames={1}
        kicker="State companies' fuel loss · every day" sub="More litres sold, more money lost" compare="October average, petrol + diesel" />
        <MiniBars at={at('S07', 'More', -2)} top={1210} rows={[
          {label: 'Litres sold', pct: 0.92, text: '▲', color: 'good'},
          {label: 'Money lost', pct: 0.92, text: '▲', color: 'bad', d: Math.max(6, at('S07', 'loss:') - at('S07', 'More'))},
        ]} />
        <Src text="ICRA via ThePrint (1 Nov 2026)" top={1250} /></>
    ),
  },
  {
    id: 'S08', kind: 'V', line: L('S08'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh-soft', volume: 0.5}, {at: s(at('S08', 'yet,')), name: 'whoosh-soft'}, {at: s(at('S08', '₹30,100')), name: 'impact', volume: 0.55}],
    render: () => (
      // v7: every segment named with its logo (no unnamed bar); total rounded to ₹30,100 Cr to match the voice.
      <><Background tint="good" /><RevenueBreakdown title="Profit, July–September 2026 (Q2 FY27)" total="₹30,100 Cr" totalLabel="Combined standalone net profit, three state oil companies" focus={0}
        delay={-60} segments={[
          {name: 'IndianOil', value: 21630, display: '₹21,630 Cr', color: 'accent', note: 'Record quarter'},
          {name: 'BPCL', value: 4993, display: '₹4,993 Cr', color: 'good'},
          {name: 'HPCL', value: 3482, display: '₹3,482 Cr', color: 'muted'},
        ]} />
        <Src text="Company results as reported (Ventura, PSU Watch, Nov 2026); up 68% YoY" top={1300} /></>
    ),
  },
  {
    id: 'S09', kind: 'V', line: L('S09'), transition: 'whip',
    sfx: [{at: s(at('S09', 'trick:')), name: 'whoosh-soft'}, {at: s(at('S09', 'refineries.')), name: 'ding', volume: 0.45}],
    render: () => (
      <><Background /><FlowChain kicker="One company, two businesses" title="Indian Oil · BPCL · HPCL"
        nodes={[
          {label: 'Crude oil', sub: 'Bought at world prices', value: '$120', color: 'muted'},
          {label: 'Their refineries', sub: 'Turn crude into diesel', value: '?', color: 'good', focus: true},
          {label: 'Their pumps', sub: 'Price frozen at ₹95.20', value: '−₹28 / L', color: 'bad'},
        ]}
        links={[
          {label: 'pays $120 / bbl', at: at('S09', 'trick:', -2), color: 'muted'},
          {label: 'own diesel', at: at('S09', 'refineries.', -4), color: 'good', kind: 'money'},
        ]} /></>
    ),
  },
  {
    id: 'S10', kind: 'V', line: L('S10'), transition: 'zoom',
    sfx: [{at: s(at('S10', 'BPCL')), name: 'pop'}, {at: s(at('S10', 'tripled.')), name: 'impact', volume: 0.5}],
    render: () => (
      <><Background tint="good" /><BarCompare title="BPCL refining margin · $ per barrel" max={36} badge="~3×" delay={at('S10', 'BPCL', -4)} top={380} barArea={700} bars={[
        {label: 'Jul–Sep 2025', value: 10.78, display: '$10.78', color: 'muted'},
        {label: 'Jul–Sep 2026', value: 32.53, display: '$32.53', color: 'good'},
      ]} />
        <Src text="Gross refining margin · BPCL results (Ventura, Nov 2026)" top={1290} /></>
    ),
  },
  {
    id: 'S11', kind: 'V', line: L('S11'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh-soft', volume: 0.5}, {at: s(at('S11', 'earns')), name: 'ding', volume: 0.4}, {at: s(at('S11', 'away.')), name: 'impact', volume: 0.5}],
    render: () => (
      // v7: two labelled sides of one business, each value with its own unit; no cross-unit sum on the arrow.
      <><Background tint="accent" /><Unfit><AbsoluteFill style={{transform: 'translateY(90px)'}}><FlowChain kicker="Same company, two sides" title="Indian Oil · BPCL · HPCL" nodeH={300} gap={170}
        nodes={[
          {label: 'Refining margin', sub: 'BPCL · up from $10.78 · ~3×', value: '$32.53 / barrel', color: 'good', focus: true, at: -10},
          {label: 'Pump loss', sub: 'Diesel · up to', value: '−₹28 / litre', color: 'bad', at: -10},
        ]}
        links={[
          {label: 'same company', at: at('S11', 'earns', -2), color: 'good', kind: 'money', token: '₹'},
        ]} /></AbsoluteFill></Unfit>
        <Src text="BPCL gross refining margin (Ventura, Nov 2026) · pump loss: Jefferies, Oct 2026" top={1300} /></>
    ),
  },
  {
    id: 'S12', kind: 'V', line: L('S12'), transition: 'zoom',
    sfx: [{at: s(at('S12', 'cooled:')), name: 'tick'}, {at: s(at('S12', '$97.')), name: 'pop'}],
    render: () => (
      <><Background /><Gauge title="Indian crude basket · $ per barrel" min={60} max={130} decimals={0} suffix=""
        bands={[{from: 60, to: 85, color: 'good', label: 'Easier'}, {from: 85, to: 105, color: 'accent'}, {from: 105, to: 130, color: 'bad', label: 'Pain'}]}
        marks={[{value: 120, label: 'Oct'}]}
        steps={[
          {value: 120, label: '$120 in October', at: 0},
          {value: 97, label: '$97 now', at: at('S12', '$97.', -6)},
        ]} />
        <Src text="Jefferies via newkerala / IANS (13 Nov 2026), 15-day avg" top={1250} /></>
    ),
  },
  {
    id: 'S13', kind: 'V', line: L('S13'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh-soft', volume: 0.5}, {at: s(at('S13', '₹28', -4)), name: 'whoosh-soft', volume: 0.5}, {at: s(at('S13', '₹27.')), name: 'impact', volume: 0.45}, {at: s(at('S13', 'Why?')), name: 'whoosh-soft'}, {at: s(at('S13', 'World')), name: 'stamp', volume: 0.45}],
    render: () => (
      // v6 (critic v5): two full-screen beats, crude $120 → $97, then a hard cut to the loss that barely moved.
      <><Unfit><Switch at={at('S13', '₹28', -4)}
        before={<><Background tint="good" /><BigCard kicker="Crude · $ per barrel" value="$120 → $97" sub="Crude has cooled" tone="good" /></>}
        after={<><Background tint="bad" /><BigCard kicker="Diesel loss · ₹ per litre" value="−₹28 → −₹27" sub="BARELY MOVED" tone="bad"
          stamp={{text: 'WORLD DIESEL STAYED HIGH', at: at('S13', 'World', -2) - at('S13', '₹28', -4)}} /></>} /></Unfit>
        <Src text="Jefferies via IANS (13 Nov 2026); pump prices track world diesel, not crude" top={1250} /></>
    ),
  },
  {
    id: 'S14', kind: 'V', line: L('S14'), transition: 'flash',
    sfx: [{at: s(at('S14', 'climbs')), name: 'riser', volume: 0.35}, {at: s(at('S14', 'Them…')), name: 'pop'}, {at: s(at('S14', 'you.')), name: 'impact', volume: 0.55}],
    render: () => <EndCard />,
  },
  {
    // v7: 1.2 s silent hold after the last line so "you." ends cleanly (no clipped audio). Continues S14's
    // animation where it left off; the slider eases further toward PAY MORE with the base drift as a slow punch-in.
    id: 'S15', kind: 'V', line: '', dur: 1.2, transition: 'cut',
    render: () => (
      <AbsoluteFill style={{transform: 'translateY(-12px) scale(1.035)'}}>
        <Sequence from={-F('S14')} layout="none"><EndCard /></Sequence>
      </AbsoluteFill>
    ),
  },
];

export const {Component: Reel022, frames: REEL022_FRAMES, scenes: REEL022_SCENES} = buildReel(scenes, {
  theme: 'luxe',
  timing: 'spoken',
  voice: {dir: 'vo/reel-022', manifest, pad},
  fit,
  lead: 6,
  music: {src: 'music/news.m4a', volume: 0.3},
});
