import React from 'react';
import manifest from '../../assets/vo/reel-021/manifest.json';
import {Background} from '../../templates/Background';
import {BarCompare} from '../../templates/BarCompare';
import {BeforeAfter} from '../../templates/BeforeAfter';
import {BigNumber} from '../../templates/BigNumber';
import {DealDiagram} from '../../templates/DealDiagram';
import {EarningsCard} from '../../templates/EarningsCard';
import {NotEqual} from '../../templates/NotEqual';
import {Emphasis} from '../../templates/Overlays';
import {ProcessFlow} from '../../templates/ProcessFlow';
import {RechargePlan} from '../../templates/RechargePlan';
import {buildReel, type Scene} from '../../templates/ReelBuilder';
import {StatPair} from '../../templates/StatPair';
import {TagStack} from '../../templates/TagStack';
import {Timeline} from '../../templates/Timeline';
import {TugOfWar} from '../../templates/TugOfWar';
import {UserCounter} from '../../templates/UserCounter';
import {Fine, voiceKit} from '../../templates/reelKit';
import fit from './fit.json';
import lines from './lines.json';

// Jio vs Airtel: The Free-Offer Trap Behind Your Recharge Plan
// indian-business · versus · faceless · english af_heart 1.1× · theme newsprint · music serious.
// Sources: see notes.md (Airtel release 8 Dec 2016, Jio release 21 Feb 2017, Airtel Q3 FY17 results, July 2024 tariff coverage).
const {L, at, s, pad} = voiceKit(lines, manifest);

const scenes: Scene[] = [
  {
    id: 'S01', kind: 'V', line: L('S01'),
    sfx: [{at: 0.15, name: 'riser', volume: 0.4}, {at: s(at('S01', '26')), name: 'impact', volume: 0.5}, {at: s(at('S01', 'Jio')), name: 'stamp', volume: 0.45}],
    render: () => (
      <><Background tint="bad" /><StatPair
        top={{kicker: 'Airtel cuts prices', value: '26 crore', sub: 'customers, each paying less', color: 'bad', trend: 'down', at: 0}}
        divider={{text: 'OR', at: at('S01', "Don't", -4)}}
        bottom={{kicker: "Airtel doesn't cut", value: '₹0', sub: 'a free Jio SIM, one switch away', color: 'blue', at: at('S01', 'Jio', -6)}} />
        <Fine text="Airtel mobile base ~26.3 crore, Nov 2016 (COAI data, as reported)" top={1250} /></>
    ),
  },
  {
    id: 'S02', kind: 'V', line: L('S02'), transition: 'whip',
    sfx: [{at: s(at('S02', 'September')), name: 'pop'}, {at: s(at('S02', 'free')), name: 'ding', volume: 0.4}, {at: s(at('S02', '31')), name: 'tick'}],
    render: () => (
      <><Background tint="blue" /><RechargePlan logo="Jio" operator="Jio Welcome Offer" tag={'4G launch\n5 Sep 2016'} price="₹0" validity="Free until 31 Dec 2016" tone="blue" at={at('S02', 'September', -4)}
        benefits={[
          {label: 'Free voice calls', sub: 'to any network', icon: 'call', at: at('S02', 'free', -4)},
          {label: 'Free 4G data', sub: 'up to 4GB a day at full speed', icon: 'data', at: at('S02', 'data,', -4)},
          {label: 'No recharge needed', sub: 'just get the SIM', icon: 'gift', at: at('S02', 'until', -4)},
        ]}
        stamp={{text: 'FREE', at: at('S02', '31', -2), tone: 'blue'}}
        note="Jio media release, Sep 2016. New sign-ups closed 3 Dec 2016 (TRAI's 90-day limit)" /></>
    ),
  },
  {
    id: 'S03', kind: 'V', line: L('S03'), transition: 'cut',
    sfx: [{at: s(at('S03', '1')), name: 'pop'}, {at: s(at('S03', 'March')), name: 'impact', volume: 0.45}],
    render: () => (
      <><Background tint="blue" /><Timeline title="Jio's free run" items={[
        {date: '5 Sep 2016', title: 'Jio 4G goes commercial', sub: 'Welcome Offer: free calls + data', at: -1, color: 'blue'},
        {date: '1 Dec 2016', title: '"Happy New Year" offer', sub: 'Announced for 4 Dec onwards', at: at('S03', '1', -4)},
        {date: '31 Mar 2017', title: 'Free… until here', sub: 'Three more months at ₹0', at: at('S03', 'March', -6), color: 'bad'},
      ]} />
        <Emphasis text="+3 MONTHS FREE" kicker="Old end date: 31 Dec 2016" delay={at('S03', 'March', 2)} top={860} size={120} color="blue" />
        <Fine text="Reliance Jio announcement, 1 Dec 2016 (as reported: Digit, The Quint)" top={1250} /></>
    ),
  },
  {
    id: 'S04', kind: 'V', line: L('S04'), transition: 'zoom',
    sfx: [{at: s(at('S04', '1GB')), name: 'error', volume: 0.35}, {at: s(at('S04', '4')), name: 'tick'}],
    render: () => (
      <><Background /><BarCompare title="Free 4G data per day" max={4.5} badge="¼" delay={at('S04', 'capped', -6)} bars={[
        {label: 'Welcome Offer', value: 4, display: '4GB', color: 'muted'},
        {label: 'Happy New Year', value: 1, display: '1GB', color: 'bad'},
      ]} />
        <Fine text="Daily high-speed cap; speed reduced after the cap, as reported" top={1250} /></>
    ),
  },
  {
    id: 'S05', kind: 'V', line: L('S05'), transition: 'flash',
    sfx: [{at: s(at('S05', '90-day')), name: 'stamp', volume: 0.5}, {at: s(at('S05', 'how?')), name: 'impact', volume: 0.45}],
    render: () => (
      <><Background tint="bad" /><BigNumber to={90} suffix=" days" kicker="TRAI's limit on a promo offer" sub="Sign-ups closed 3 Dec 2016" color="bad" delay={at('S05', 'TRAI', -4)} countFrames={22} size={260} />
        <Emphasis text="SO HOW?" delay={at('S05', 'how?', -4)} top={1080} size={120} /></>
    ),
  },
  {
    id: 'S06', kind: 'V', line: L('S06'), transition: 'whip',
    sfx: [{at: s(at('S06', 'new,')), name: 'pop'}, {at: s(at('S06', 'TRAI')), name: 'ding', volume: 0.4}, {at: s(at('S06', 'challenged')), name: 'impact', volume: 0.45}],
    render: () => (
      <><Background /><TugOfWar kicker="Extension or new offer?" title="The 90-day question"
        left={{name: 'Jio', sub: 'Happy New Year offer', logo: 'Jio', demand: 'NEW OFFER', tone: 'blue', at: at('S06', 'Jio', -4)}}
        right={{name: 'Airtel', sub: 'Rival', logo: 'Airtel', demand: 'SAME OFFER', tone: 'bad', at: at('S06', 'challenged', -14)}}
        steps={[{at: at('S06', 'TRAI'), pos: -0.4}, {at: at('S06', 'challenged'), pos: -0.1}]}
        chips={[
          {text: 'TRAI: a distinct offer', at: at('S06', 'agreed', -4), side: 'left', tone: 'blue'},
          {text: 'Appeal to TDSAT', at: at('S06', 'challenged', 2), side: 'right', tone: 'bad'},
        ]}
        note="TRAI cleared it in Jan 2017; TDSAT later asked TRAI to re-examine (as reported)" /></>
    ),
  },
  {
    id: 'S07', kind: 'V', line: L('S07'), transition: 'flash',
    sfx: [{at: s(at('S07', 'struck.')), name: 'whoosh-soft'}, {at: s(at('S07', 'paid')), name: 'impact', volume: 0.55}],
    render: () => (
      <><Background tint="accent" /><NotEqual left="Free" right="Paid pack" at={at('S07', 'paid', -4)} leftTone="muted" rightTone="bad" note="Airtel's answer · 8 Dec 2016" /></>
    ),
  },
  {
    id: 'S08', kind: 'V', line: L('S08'), transition: 'zoom',
    sfx: [{at: s(at('S08', '₹345')), name: 'stamp', volume: 0.45}, {at: s(at('S08', 'free')), name: 'tick'}, {at: s(at('S08', '1GB')), name: 'ding', volume: 0.4}],
    render: () => (
      <><Background /><RechargePlan logo="Airtel" operator="Airtel prepaid" tag={'Delhi circle\n8 Dec 2016'} price="₹345" validity="28 days" tone="bad" at={at('S08', 'Delhi', -6)}
        benefits={[
          {label: 'Free local + STD calls', sub: 'to any network in India', icon: 'call', at: at('S08', 'free', -4)},
          {label: '1GB of 4G data', sub: 'for the 28 days', icon: 'data', at: at('S08', '1GB', -4)},
          {label: '50MB on non-4G phones', sub: 'same free calls', icon: 'network', at: at('S08', '1GB', 8)},
        ]}
        stamp={{text: 'PAID', at: at('S08', '28', -2), tone: 'bad'}}
        note="Airtel press release, 8 Dec 2016. Delhi price; packs varied by circle" /></>
    ),
  },
  {
    id: 'S09', kind: 'V', line: L('S09'), transition: 'whip',
    sfx: [{at: s(at('S09', 'new')), name: 'tick'}, {at: s(at('S09', 'scale.')), name: 'tick'}, {at: s(at('S09', 'cost')), name: 'ding', volume: 0.45}],
    render: () => (
      <><Background tint="blue" /><ProcessFlow title="Jio's maths: the newcomer"
        steps={['New network, starting from zero', 'Needs crores of users, fast', 'Free = cost of winning customers']}
        at={[at('S09', 'new', -6), at('S09', 'scale.', -6), at('S09', 'cost', -6)]} />
        <Fine text="Our analysis of each side's incentives" top={1250} /></>
    ),
  },
  {
    id: 'S10', kind: 'V', line: L('S10'), transition: 'cut',
    sfx: [{at: s(at('S10', 'heavy')), name: 'pop'}, {at: s(at('S10', 'without')), name: 'tick'}],
    render: () => (
      <><Background /><DealDiagram title="Airtel's maths: the incumbent" headline="Defend the best customers, not every plan"
        nodes={[
          {id: 'a', label: 'Airtel', logo: 'Airtel', sub: '~26 crore users', x: 15, y: 0, at: 0, focus: true, color: 'bad'},
          {id: 'j', label: 'Free Jio SIM', logo: 'Jio', x: 85, y: 0, at: at('S10', 'keep', -6), color: 'blue'},
          {id: 'h', label: 'Heavy users', sub: 'Most calls + data', x: 65, y: 55, at: at('S10', 'heavy', -6), color: 'good'},
          {id: 'r', label: 'Everyone else', sub: 'Plans unchanged', x: 15, y: 100, at: at('S10', 'without', -6), color: 'muted'},
        ]}
        links={[
          {from: 'a', to: 'h', kind: 'money', label: '₹345 bundle', at: at('S10', 'heavy', -2), color: 'good'},
          {from: 'j', to: 'h', label: 'Tempts', at: at('S10', 'keep', -2), color: 'blue'},
          {from: 'a', to: 'r', label: 'No cut', at: at('S10', 'without', 0), color: 'muted'},
        ]}
        note="Our illustration of the strategy, not Airtel's own segment data" /></>
    ),
  },
  {
    id: 'S11', kind: 'V', line: L('S11'), transition: 'whip',
    sfx: [{at: s(at('S11', 'profit')), name: 'pop'}, {at: s(at('S11', '55%.')), name: 'error', volume: 0.4}],
    render: () => (
      <><Background tint="bad" /><EarningsCard company="Bharti Airtel" logo="Airtel" period="Q3 FY17 (Oct–Dec 2016)" headline="The price of a free rival"
        metrics={[
          {label: 'Revenue', value: '₹23,336 Cr', change: '−3%'},
          {label: 'Net profit', value: '₹504 Cr', prev: '₹1,108 Cr', change: '−55%', color: 'bad'},
        ]}
        focus={1} verdict="Airtel blamed Jio's 'predatory pricing'" verdictColor="bad"
        source="Airtel Q3 FY17 results, 24 Jan 2017. Higher spectrum interest and demonetisation also weighed (as reported)"
        delay={at('S11', 'quarter,', -8)} /></>
    ),
  },
  {
    id: 'S12', kind: 'V', line: L('S12'), transition: 'zoom',
    sfx: [{at: s(at('S12', '10')), name: 'impact', volume: 0.5}],
    render: () => (
      <><Background tint="blue" /><UserCounter to={100000000} units="indian" label="Jio users, in 170 days" logo="Jio"
        sub="Company count, 21 Feb 2017 · includes free users" icon="phone" color="blue"
        milestones={[{value: 50000000, label: '5 crore'}]}
        delay={at('S12', 'February,', -4)} countFrames={Math.max(20, at('S12', '10') - at('S12', 'February,'))} /></>
    ),
  },
  {
    id: 'S13', kind: 'V', line: L('S13'), transition: 'whip',
    sfx: [{at: s(at('S13', 'unlimited')), name: 'whoosh-soft'}, {at: s(at('S13', 'normal')), name: 'ding', volume: 0.4}],
    render: () => (
      <><Background /><BeforeAfter switchAt={at('S13', 'unlimited', -4)}
        before={{label: 'Before the fight', title: 'Pay as you talk', items: ['Calls charged by the minute', 'STD cost extra', 'Data bought separately']}}
        after={{label: 'After it', title: 'One bundle a month', items: ['Unlimited calls, any network', 'Data per day', '28-day validity']}} /></>
    ),
  },
  {
    id: 'S14', kind: 'V', line: L('S14'), transition: 'cut',
    sfx: [{at: s(at('S14', '25%')), name: 'impact', volume: 0.5}, {at: s(at('S14', '21%.')), name: 'pop'}],
    render: () => (
      <><Background tint="bad" /><RechargePlan logo="Jio" operator="Jio prepaid" tag={'Popular plan\nfrom 3 Jul 2024'} price="₹239" to="₹299" flipAt={at('S14', '25%', -4)} delta="+25%" validity="28 days" tone="blue"
        benefits={[
          {label: 'Unlimited calls', icon: 'call', at: at('S14', 'July', -4)},
          {label: '1.5GB data a day', icon: 'data', at: at('S14', 'Jio', -2)},
          {label: 'Airtel: up to 21% more', sub: 'Similar hikes, same week', icon: 'network', at: at('S14', 'Airtel,', -2), tone: 'bad'},
        ]}
        note="New tariffs from 3 Jul 2024 (Business Today, Business Standard). Telcos cited network and 5G investment" /></>
    ),
  },
  {
    id: 'S15', kind: 'V', line: L('S15'), transition: 'flash',
    sfx: [{at: s(at('S15', 'hook.')), name: 'stamp', volume: 0.45}, {at: s(at('S15', 'bill.')), name: 'impact', volume: 0.5}, {at: s(at('S15', 'Check')), name: 'pop'}],
    render: () => (
      <><Background tint="accent" /><Emphasis text="FREE WAS THE HOOK" delay={at('S15', 'Free', -4)} top={330} size={92} color="muted" />
        <Emphasis text="YOUR RECHARGE IS THE BILL" delay={at('S15', 'recharge', -4)} top={520} size={80} color="bad" />
        <TagStack title="Before your next recharge, check" top={760} tags={[
          {text: 'Data you actually use a day', at: at('S15', 'Check', -4)},
          {text: '28 days ≠ one month', at: at('S15', 'plan', -4)},
          {text: 'Calls + SMS you need', at: at('S15', 'gives', -4)},
        ]} /></>
    ),
  },
];

export const {Component: Reel021, frames: REEL021_FRAMES, scenes: REEL021_SCENES} = buildReel(scenes, {
  theme: 'newsprint',
  timing: 'spoken',
  voice: {dir: 'vo/reel-021', manifest, pad},
  fit,
  lead: 6,
  music: {src: 'music/serious.m4a', volume: 0.3},
});
