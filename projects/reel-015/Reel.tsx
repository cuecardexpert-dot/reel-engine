import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import manifest from '../../assets/vo/reel-015/manifest.json';
import {Background} from '../../templates/Background';
import {BarCompare} from '../../templates/BarCompare';
import {CapexGap} from '../../templates/CapexGap';
import {wordAt} from '../../templates/Captions';
import {EarningsCard} from '../../templates/EarningsCard';
import {Leaderboard} from '../../templates/Leaderboard';
import {LineChart} from '../../templates/LineChart';
import {MoneyCounter} from '../../templates/MoneyCounter';
import {Emphasis} from '../../templates/Overlays';
import {buildReel, type Scene} from '../../templates/ReelBuilder';
import {StatPair} from '../../templates/StatPair';
import {TagStack} from '../../templates/TagStack';
import {SAFE, sec, useTheme} from '../../templates/theme';
import lines from './lines.json';

// Scene list mirrors scene-plan.md. Words live in lines.json; scene lengths come from the voiceover.
// Indian Business niche · story format, faceless (job face: none). Hinglish hm_omega 1.25×. Theme bharat, music news.
// Sources: Mint (17 Nov 2026, via allpress.in), tele.net (18 Nov 2026), BSNL Q2 FY27 results (Sep 2026 quarter).

const PAD = 0.35;
type Id = keyof typeof lines.lines;
const L = (id: Id) => lines.lines[id].line;
const F = (id: Id) => sec(manifest[id] + PAD);
const at = (id: Id, word: string, offset = 0) => wordAt(L(id), F(id), word, offset, 'spoken');
const s = (frames: number) => frames / 30;

// Small print line (source / caveat) under a graphic, above the caption band.
const Fine: React.FC<{text: string; top?: number}> = ({text, top = 1210}) => {
  const t = useTheme();
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top, left: SAFE.side, right: SAFE.side, textAlign: 'center', fontFamily: t.body, fontSize: 26, fontWeight: 600, color: t.muted}}>{text}</div>
    </AbsoluteFill>
  );
};

// Illustrative capex curve (not BSNL data): cost lands every quarter from day one, revenue ramps slowly.
const CURVE = [
  {label: 'Q1', cost: 100, revenue: 28},
  {label: 'Q2', cost: 101, revenue: 38},
  {label: 'Q3', cost: 102, revenue: 50},
  {label: 'Q4', cost: 103, revenue: 63},
  {label: 'Q5', cost: 104, revenue: 77},
  {label: 'Q6', cost: 105, revenue: 92},
];
const CURVE_NOTE = 'Illustrative: how network capex hits the books. Not BSNL\'s actual numbers.';

const scenes: Scene[] = [
  {
    id: 'S01', kind: 'V', line: L('S01'),
    sfx: [{at: 0.15, name: 'riser', volume: 0.4}, {at: s(at('S01', 'BSNL', 30)), name: 'impact', volume: 0.5}],
    render: () => (
      <><Background /><MoneyCounter amount={1532e7} decimals={0} color="bad" kicker="BSNL · Net loss · Jul–Sep 2026"
        delay={at('S01', 'BSNL', -14)} countFrames={44} compare="4G rollout: 1,00,000 sites done" />
        <Fine text="Consolidated · Q2 FY27 · as reported by Mint, tele.net" top={1240} /></>
    ),
  },
  {
    id: 'S02', kind: 'V', line: L('S02'), transition: 'whip',
    sfx: [{at: s(at('S02', 'Ek')), name: 'tick'}, {at: s(at('S02', 'Kyun')), name: 'stamp', volume: 0.45}],
    render: () => (
      <><Background /><LineChart title="BSNL net loss · ₹ crore" headline="Network naya, loss bada" color="bad" prefix="₹" suffix=" Cr" decimals={0}
        yMin={800} yMax={1700} ticks="plain"
        points={[{x: 'Jul–Sep 2025', y: 1106}, {x: 'Apr–Jun 2026', y: 1280}, {x: 'Jul–Sep 2026', y: 1532}]}
        callout={{index: 2, label: '+₹426 Cr in 1 saal', color: 'bad'}} delay={at('S02', 'Ek', -2)} drawFrames={Math.max(40, at('S02', 'badh') - at('S02', 'Ek'))} />
        <Fine text="Year-ago figure as reported with these results (FY26 restated after the BBNL merger)" top={1150} /></>
    ),
  },
  {
    id: 'S03', kind: 'V', line: L('S03'), transition: 'zoom',
    sfx: [{at: s(at('S03', 'revenue')), name: 'pop'}, {at: s(at('S03', 'jhatka')), name: 'error', volume: 0.4}],
    render: () => (
      <><Background /><EarningsCard company="BSNL" logo="BSNL" period="Q2 FY27 · Jul–Sep 2026" kicker="Revenue check"
        delay={at('S03', 'revenue', -6)} focus={0}
        metrics={[
          {label: 'Revenue from operations', value: '₹5,032 Cr', change: '−4.1% YoY'},
          {label: 'Sabse badi girawat', value: 'Fibre (FTTH)'},
        ]}
        verdict="Revenue neeche. Loss upar." verdictColor="bad"
        source="As reported: Mint, 17 Nov 2026 · tele.net, 18 Nov 2026" /></>
    ),
  },
  {
    id: 'S04', kind: 'V', line: L('S04'), transition: 'flash',
    sfx: [{at: s(at('S04', 'mobile')), name: 'ding', volume: 0.45}, {at: s(at('S04', '4G')), name: 'pop'}],
    render: () => (
      <><Background /><StatPair
        top={{kicker: 'Total revenue', value: '−4.1%', sub: '₹5,032 Cr · year on year', color: 'bad', trend: 'down', at: 2}}
        bottom={{kicker: 'Consumer mobile revenue', value: '+9.4%', sub: '₹2,456 Cr · year on year', color: 'good', trend: 'up', at: at('S04', 'mobile', -4)}}
        divider={{text: 'LEKIN', at: at('S04', 'Lekin', -2)}} />
        <Emphasis text="4G CHAL PADA?" delay={at('S04', '4G', -2)} top={1150} size={80} color="good" /></>
    ),
  },
  {
    id: 'S05', kind: 'V', line: L('S05'), transition: 'whip',
    sfx: [{at: s(at('S05', 'twist')), name: 'riser', volume: 0.35}, {at: s(at('S05', '₹7,732', 30)), name: 'impact', volume: 0.5}],
    render: () => (
      <><Background /><MoneyCounter amount={7732e7} decimals={0} color="bad" kicker="Total expenses · Jul–Sep 2026"
        delay={at('S05', 'Expenses', -4)} countFrames={Math.max(36, at('S05', '₹7,732') - at('S05', 'Expenses') + 24)}
        compare="+8.8% YoY · revenue sirf ₹5,032 Cr" /></>
    ),
  },
  {
    id: 'S06', kind: 'V', line: L('S06'), transition: 'cut',
    sfx: [{at: s(at('S06', 'depreciation')), name: 'tick'}, {at: s(at('S06', 'network')), name: 'tick'}, {at: s(at('S06', 'employee')), name: 'tick'}],
    render: () => (
      <><Background /><TagStack title="Kharcha kyun badha?" color="bad" top={520} tags={[
        {text: 'Depreciation + amortisation', at: at('S06', 'depreciation', -4)},
        {text: 'Network cost', at: at('S06', 'network', -4)},
        {text: 'Employee cost', at: at('S06', 'employee', -4)},
      ]} />
        <Fine text="Main drivers named in the results coverage (Mint). No separate depreciation figure reported." top={1180} /></>
    ),
  },
  {
    id: 'S07', kind: 'V', line: L('S07'), transition: 'zoom',
    sfx: [{at: s(at('S07', 'Tower')), name: 'beep', volume: 0.4}, {at: s(at('S07', 'har')), name: 'tick'}, {at: s(at('S07', 'dheere')), name: 'error', volume: 0.3}],
    render: () => (
      <><Background /><CapexGap kicker="Telecom ka asli game" title="Tower aaj, customer kal" periods={CURVE}
        asset={{text: '4G tower live', at: at('S07', 'Tower', -4)}}
        at={at('S07', 'har', -6)} stagger={Math.max(6, Math.round((at('S07', 'Customer') - at('S07', 'har')) / 5))}
        gap={{text: 'LOSS', at: at('S07', 'dheere', -2)}} note={CURVE_NOTE} /></>
    ),
  },
  {
    id: 'S08', kind: 'V', line: L('S08'), transition: 'cut',
    sfx: [{at: s(at('S08', 'Depreciation')), name: 'stamp', volume: 0.4}, {at: s(at('S08', 'revenue')), name: 'ding', volume: 0.45}],
    render: () => (
      <><Background /><CapexGap kicker="Yahi hai asli game" title="Depreciation pehle. Revenue baad mein." periods={CURVE}
        asset={{text: '4G tower live', at: -200}} at={-200} gap={{text: 'LOSS', at: -200}}
        end={{text: 'Breakeven kab?', at: at('S08', 'revenue', -2)}} note={CURVE_NOTE} /></>
    ),
  },
  {
    id: 'S09', kind: 'V', line: L('S09'), transition: 'whip',
    sfx: [{at: s(at('S09', '₹108')), name: 'error', volume: 0.4}, {at: s(at('S09', 'Airtel')), name: 'pop'}],
    render: () => {
      const a = at('S09', '₹108', -6);
      const b = at('S09', 'Airtel', -4);
      return (
        <><Background /><Leaderboard title="ARPU · har user se monthly kamai" headline="BSNL sabse neeche" reveal="countdown" highlight={3}
          delay={a} stagger={Math.max(6, Math.round((b - a) / 3))}
          items={[
            {name: 'Airtel', logo: 'Airtel', value: 271, display: '₹271'},
            {name: 'Jio', logo: 'Jio', value: 218.8, display: '₹218.8'},
            {name: 'Vi', logo: 'Vodafone Idea', value: 198, display: '₹198'},
            {name: 'BSNL', logo: 'BSNL', value: 108, display: '~₹108', color: 'bad'},
          ]} />
          <Fine text="Approx, as cited in results coverage (tele.net, Mint). Periods may differ slightly." top={1220} /></>
      );
    },
  },
  {
    id: 'S10', kind: 'V', line: L('S10'), transition: 'zoom',
    sfx: [{at: s(at('S10', 'mobile')), name: 'pop'}, {at: s(at('S10', 'tez')), name: 'impact', volume: 0.4}],
    render: () => (
      <><Background /><BarCompare title="Race: kaun tez badhega?" top={SAFE.top + 60} barArea={420} max={7732} badge="VS" delay={at('S10', 'mobile', -6)}
        bars={[
          {label: 'Mobile', value: 2456, display: '+9.4%', color: 'good'},
          {label: 'Kharcha', value: 7732, display: '+8.8%', color: 'bad'},
        ]} />
        <Fine text="Growth year on year, Jul–Sep 2026. Base: mobile revenue ₹2,456 Cr vs expenses ₹7,732 Cr (3x bigger)." top={1130} /></>
    ),
  },
  {
    id: 'S11', kind: 'V', line: L('S11'), transition: 'flash',
    sfx: [{at: s(at('S11', 'haan')), name: 'ding', volume: 0.4}, {at: s(at('S11', 'nahi')), name: 'whoosh-soft'}, {at: s(at('S11', 'taxpayer')), name: 'stamp', volume: 0.5}],
    render: () => {
      const cut = at('S11', 'nahi', -4);
      return (
        <><Background />
          <Sequence durationInFrames={cut} layout="none">
            <Emphasis text="AGAR HAAN" delay={at('S11', 'Agar', -2)} top={520} size={70} color="muted" />
            <Emphasis text="SASTA 4G TIKEGA" delay={at('S11', 'sasta', -10)} top={660} size={120} color="good" />
          </Sequence>
          <Sequence from={cut} layout="none">
            <MoneyCounter amount={3.22e12} decimals={0} color="accent" kicker="Ab tak: 3 revival packages" delay={2} countFrames={34}
              sub="Sarkari paisa = taxpayer ka paisa" compare="As reported by Mint, 17 Nov 2026" />
          </Sequence></>
      );
    },
  },
];

export const {Component: Reel015, frames: REEL015_FRAMES, scenes: REEL015_SCENES} = buildReel(scenes, {
  theme: 'bharat',
  timing: 'spoken',
  voice: {dir: 'vo/reel-015', manifest, pad: PAD},
  music: {src: 'music/news.m4a', volume: 0.3},
});
