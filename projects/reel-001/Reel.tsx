import React from 'react';
import {ARoll} from '../../templates/ARoll';
import {Background} from '../../templates/Background';
import {BarCompare} from '../../templates/BarCompare';
import {BigNumber} from '../../templates/BigNumber';
import {DotGrid} from '../../templates/DotGrid';
import {HeadlineCard} from '../../templates/HeadlineCard';
import {CtaPill, Emphasis, LowerThird} from '../../templates/Overlays';
import {Pillars} from '../../templates/Pillars';
import {buildReel, type Scene} from '../../templates/ReelBuilder';
import {ProcessFlow} from '../../templates/ProcessFlow';
import {RouteMap, type MapNode, type NodeState} from '../../templates/RouteMap';
import {Split} from '../../templates/Split';
import {StatementCard} from '../../templates/StatementCard';

// Scene list mirrors scene-plan.md. `line` drives captions; `*x*` = emphasis.
// A-roll scenes have no `src` yet (V0 animatic) — add src/trimBefore after recording.


const nodes: MapNode[] = [
  {id: 'europe', x: 170, y: 200, label: 'Europe'},
  {id: 'japan', x: 900, y: 230, label: 'Japan', sub: 'Omron HQ'},
  {id: 'vietnam', x: 760, y: 620, label: 'Vietnam', sub: 'Main manufacturing base'},
  {id: 'india', x: 380, y: 700, label: 'Chennai, India', sub: '2nd base'},
];

const japan: NodeState = {r: 18, color: 'blue', at: 0};
const ghost = (at = 0): NodeState => ({r: 10, color: 'muted', at, ghost: true});

const scenes: Scene[] = [
  {
    id: 'S01', kind: 'A', dur: 4, line: 'India mein *30 crore+* log hypertension ke saath jee rahe hain.',
    render: (d) => <ARoll dur={d}><Emphasis text="30 CRORE+" kicker="Indians with hypertension" delay={10} /></ARoll>,
  },
  {
    id: 'S02', kind: 'V', dur: 4, line: 'Lekin *5% se bhi kam* households ke paas BP monitor hai.',
    render: () => <><Background /><DotGrid kicker="Out of every 100 homes" value="<5" label="have a BP monitor at home" lit={[13, 46, 62, 87]} litAt={38} /></>,
  },
  {
    id: 'S03', kind: 'A', dur: 2, line: 'Ab Japan ki *Omron Healthcare* ne',
    render: (d) => <ARoll dur={d}><LowerThird logo="Omron" title="Omron Healthcare" sub="Japan · BP monitor maker" delay={6} /></ARoll>,
  },
  {
    id: 'S04', kind: 'V', dur: 2.5, line: 'Chennai mein apni *pehli Indian factory* khol di hai.',
    render: () => (
      <><Background /><HeadlineCard kicker="India · Manufacturing" headline="Omron opens its first India factory" highlight="first India factory" meta="Chennai, Tamil Nadu" source="Source: Reuters" logo="Omron" /></>
    ),
  },
  {
    id: 'S05', kind: 'S', dur: 3.5, line: 'Target: 2028 tak har saal *30 lakh units*, mostly BP monitors.',
    render: (d) => <Split dur={d} top={<BigNumber to={3000000} kicker="Chennai capacity target" sub="units / year by 2028" countFrames={45} />} />,
  },
  {
    id: 'S06', kind: 'A', dur: 2, line: 'Toh obvious expectation kya hai?',
    render: (d) => <ARoll dur={d} punch={1.1} />,
  },
  {
    id: 'S07', kind: 'V', dur: 5.5, line: 'India mein banao, imports hatao, price kam karo, aur *huge market* unlock karo.',
    render: () => (
      <><Background /><ProcessFlow title="The obvious playbook" steps={['Make in India', 'Cut imports', 'Lower prices', 'Unlock huge market']} at={[4, 40, 74, 112]} /></>
    ),
  },
  {
    id: 'S08', kind: 'A', dur: 2, line: 'Lekin Omron ke CEO ka kehna hai,',
    render: (d) => <ARoll dur={d} />,
  },
  {
    id: 'S09', kind: 'V', dur: 4, line: 'local manufacturing ki wajah se *price cut* ka abhi *koi plan nahi.*',
    render: () => (
      <><Background tint={'bad'} /><StatementCard expected="Lower prices" statement="No plan right now to *cut prices* because of local manufacturing." speaker="Omron Healthcare CEO" context="to Reuters, Oct 2026" note="Paraphrased" /></>
    ),
  },
  {
    id: 'S10', kind: 'A', dur: 2.5, line: 'Toh phir factory India *kyun* aayi?',
    render: (d) => <ARoll dur={d} punch={1.12}><Emphasis text="KYUN?" delay={34} size={200} /></ARoll>,
  },
  {
    id: 'S11', kind: 'A', dur: 2, line: 'Answer hai: *Vietnam.*',
    render: (d) => <ARoll dur={d}><Emphasis text="VIETNAM" delay={22} /></ARoll>,
  },
  {
    id: 'S12', kind: 'V', dur: 4.5, line: 'Omron ki manufacturing heavily *Vietnam* pe depend karti hai.',
    render: () => (
      <><Background /><RouteMap title="Omron's supply chain" nodes={nodes}
        links={[{from: 'japan', to: 'vietnam', color: 'accent', drawAt: 8}]}
        state={{japan, vietnam: {r: 30, color: 'accent', at: 24, pulse: true}, india: ghost(4), europe: ghost(4)}} /></>
    ),
  },
  {
    id: 'S13', kind: 'V', dur: 6, line: 'Ek country pe dependence matlab ek disaster, geopolitical tension, ya logistics jam, aur *supply ruk sakti hai.*',
    render: () => (
      <><Background tint={'bad'} /><RouteMap nodes={nodes}
        links={[{from: 'japan', to: 'vietnam', color: 'accent', drawAt: -30, broken: 125}]}
        state={{japan, vietnam: {r: 30, color: 'accent', at: -30, pulse: true, flicker: {at: 40, color: 'bad'}}, india: ghost(-30), europe: ghost(-30)}}
        chips={[
          {text: 'Natural disaster', x: 760, y: 800, at: 48, color: 'bad'},
          {text: 'Geopolitics', x: 760, y: 890, at: 78, color: 'bad'},
          {text: 'Logistics jam', x: 760, y: 980, at: 108, color: 'bad'},
        ]}
        banner={{text: 'SINGLE POINT OF FAILURE', at: 132, color: 'bad'}} /></>
    ),
  },
  {
    id: 'S14', kind: 'A', dur: 2.5, line: 'Isliye India banta hai *second base.*',
    render: (d) => <ARoll dur={d} />,
  },
  {
    id: 'S15', kind: 'V', dur: 5, line: 'Yahan se *Indian demand* serve hogi, aur aage chalke *Europe* ko export bhi.',
    render: () => (
      <><Background tint={'good'} /><RouteMap nodes={nodes}
        links={[
          {from: 'japan', to: 'vietnam', color: 'accent', drawAt: -30},
          {from: 'japan', to: 'india', color: 'good', drawAt: 6, drawLen: 24},
          {from: 'india', to: 'europe', color: 'blue', drawAt: 84, dashed: true},
        ]}
        state={{
          japan,
          vietnam: {r: 22, color: 'accent', at: -30},
          india: {r: 30, color: 'good', at: 24, pulse: true, ring: {at: 34, r: 175, label: 'INDIA DEMAND'}},
          europe: {r: 18, color: 'blue', at: 100},
        }}
        chips={[{text: 'Exports (planned)', x: 420, y: 110, at: 106, color: 'blue'}]}
        banner={{text: '2 BASES > 1 BASE', at: 126, color: 'good'}} /></>
    ),
  },
  {
    id: 'S16', kind: 'S', dur: 6, line: 'Aur Omron chahta hai ki 2030 tak home BP monitor penetration *double* ho, *5% se 10%.*',
    render: (d) => (
      <Split dur={d} top={<BarCompare title="Home BP monitor penetration" max={10} badge="2×" delay={40}
        bars={[{label: 'Today', value: 5, display: '<5%', color: 'muted'}, {label: '2030 target', value: 10, display: '10%', color: 'accent'}]} />} />
    ),
  },
  {
    id: 'S17', kind: 'A', dur: 3, line: 'Toh lesson? Make in India hamesha *cheap labour* ka game nahi hai.',
    render: (d) => <ARoll dur={d} punch={1.05} />,
  },
  {
    id: 'S18', kind: 'V', dur: 5, line: 'Kabhi kabhi ye hai *supply-chain insurance*, *market access*, aur *export diversification.*',
    render: () => (
      <><Background tint={'good'} /><Pillars lead="Make in India isn't only" struck="cheap labour" strikeAt={4}
        items={[{title: 'Supply-chain insurance', icon: 'shield', at: 22}, {title: 'Market access', icon: 'market', at: 70}, {title: 'Export diversification', icon: 'export', at: 100}]} /></>
    ),
  },
  {
    id: 'S19', kind: 'A', dur: 3, line: 'Aise hi business breakdowns ke liye *follow* karo.',
    render: (d) => <ARoll dur={d}><CtaPill text="Follow for business breakdowns" delay={30} /></ARoll>,
  },
];

export const {Component: Reel001, frames: REEL001_FRAMES, scenes: REEL001_SCENES} = buildReel(scenes);
