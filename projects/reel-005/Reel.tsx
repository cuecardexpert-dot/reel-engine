import React from 'react';
import {AbsoluteFill} from 'remotion';
import manifest from '../../assets/vo/reel-005/manifest.json';
import {ARoll} from '../../templates/ARoll';
import {Background} from '../../templates/Background';
import {BarCompare} from '../../templates/BarCompare';
import {BigNumber} from '../../templates/BigNumber';
import {wordAt} from '../../templates/Captions';
import {Gauge} from '../../templates/Gauge';
import {HeadlineCard} from '../../templates/HeadlineCard';
import {Logo} from '../../templates/Logo';
import {NotEqual} from '../../templates/NotEqual';
import {CtaPill, Emphasis} from '../../templates/Overlays';
import {ProcessFlow} from '../../templates/ProcessFlow';
import {buildReel, type Scene} from '../../templates/ReelBuilder';
import {Split} from '../../templates/Split';
import {StatPair} from '../../templates/StatPair';
import {sec, SAFE} from '../../templates/theme';
import lines from './lines.json';

// Scene list mirrors scene-plan.md. Words live in lines.json; scene lengths come from the voiceover.
// A-roll has no `src` yet (faceless draft with placeholders).

const PAD = 0.45;
type Id = keyof typeof lines.lines;
const L = (id: Id) => lines.lines[id].line;
const F = (id: Id) => sec(manifest[id] + PAD);
const at = (id: Id, word: string, offset = 0) => wordAt(L(id), F(id), word, offset);
const s = (frames: number) => frames / 30;

const scenes: Scene[] = [
  {
    id: 'S01', kind: 'V', line: L('S01'),
    sfx: [{at: s(at('S01', '7%')), name: 'pop'}, {at: s(at('S01', 'par', -10)), name: 'riser', volume: 0.3}, {at: s(at('S01', '6.09%')), name: 'impact', volume: 0.6}],
    render: () => (
      <><Background tint="bad" /><StatPair
        top={{kicker: 'GDP growth forecast · FY27', value: '7%', sub: 'Moody’s', color: 'good', trend: 'up', at: at('S01', '7%', -4)}}
        divider={{text: 'PAR…', at: at('S01', 'par', -4)}}
        bottom={{kicker: 'Retail inflation · October', value: '6.09%', sub: 'Above RBI’s 6% ceiling', color: 'bad', trend: 'up', at: at('S01', '6.09%', -4)}} /></>
    ),
  },
  {
    id: 'S02', kind: 'A', line: L('S02'), sfx: [{at: s(at('S02', 'kyun')), name: 'pop'}],
    render: (d) => <ARoll dur={d} punch={1.1}><Emphasis text="PRESSURE KYUN?" delay={at('S02', 'kyun', -6)} /></ARoll>,
  },
  {
    id: 'S03', kind: 'V', pip: 'tr', line: L('S03'), sfx: [{at: 0.8, name: 'whoosh-soft'}],
    render: () => (
      <><Background tint="bad" /><HeadlineCard kicker="Economy · Inflation" headline="Retail inflation hits 6.09% in October, breaches RBI’s upper band" highlight="6.09%" meta="MoSPI data · Nov 12, 2026" source="Source: MoSPI" /></>
    ),
  },
  {
    id: 'S04', kind: 'V', line: L('S04'), sfx: [{at: s(at('S04', '4%')), name: 'tick'}, {at: s(at('S04', 'band', 0)), name: 'tick'}, {at: s(at('S04', 'bahar')), name: 'error'}],
    render: () => (
      <><Background tint="bad" /><Gauge title="Inflation vs RBI’s band" min={0} max={10}
        bands={[{from: 0, to: 2, color: 'muted', label: 'Too low'}, {from: 2, to: 6, color: 'good', label: 'Safe band 2–6%'}, {from: 6, to: 10, color: 'bad', label: 'Above band'}]}
        marks={[{value: 4, label: 'Target 4%'}]}
        steps={[{value: 5.54, label: 'September', at: 8}, {value: 6.09, label: 'October: above the band', at: at('S04', 'bahar', -8)}]} /></>
    ),
  },
  {
    id: 'S05', kind: 'S', line: L('S05'), sfx: [{at: s(at('S05', '8.94%')), name: 'tick'}],
    render: (d) => <Split dur={d} top={<BigNumber to={8.94} decimals={2} suffix="%" color="bad" kicker="Food inflation · October" sub="up from 7.74% in September" delay={at('S05', 'Food', -6)} countFrames={36} />} />,
  },
  {
    id: 'S06', kind: 'V', pip: 'br', line: L('S06'), sfx: [{at: s(at('S06', '116%')), name: 'stamp', volume: 0.6}],
    render: () => <><Background tint="bad" /><BigNumber to={116} prefix="+" suffix="%" color="bad" kicker="Onion prices · year on year" sub="October 2026" delay={at('S06', '116%', -10)} countFrames={30} /></>,
  },
  {
    id: 'S07', kind: 'A', line: L('S07'),
    render: (d) => <ARoll dur={d} />,
  },
  {
    id: 'S08', kind: 'V', line: L('S08'), sfx: [{at: s(at('S08', '7%')), name: 'ding', volume: 0.4}],
    render: () => (
      <>
        <Background tint="good" />
        <AbsoluteFill style={{alignItems: 'center', paddingTop: SAFE.top + 80}}>
          <Logo name="Moody's" height={80} />
        </AbsoluteFill>
        <BigNumber to={7} decimals={1} suffix="%" color="good" kicker="India GDP growth · FY27 forecast" sub="Raised by Moody’s in September" delay={at('S08', '7%', -10)} countFrames={30} />
      </>
    ),
  },
  {
    id: 'S09', kind: 'A', line: L('S09'), sfx: [{at: s(at('S09', 'sach')), name: 'pop'}],
    render: (d) => <ARoll dur={d} punch={1.12}><Emphasis text="DONO SACH?" delay={at('S09', 'sach', -6)} /></ARoll>,
  },
  {
    id: 'S10', kind: 'V', line: L('S10'), sfx: [{at: s(at('S10', 'jeb')), name: 'impact', volume: 0.5}],
    render: () => <><Background /><NotEqual left="GDP growth" right="Your budget" leftTone="good" rightTone="bad" at={at('S10', 'jeb', -6)} note="GDP measures production, not purchasing power." /></>,
  },
  {
    id: 'S11', kind: 'V', pip: 'br', line: L('S11'), sfx: [{at: s(at('S11', 'peeche')), name: 'error'}],
    render: () => (
      <><Background /><BarCompare title="Example · your real income" max={6} badge="−1%" delay={at('S11', 'salary', -4)}
        bars={[{label: 'Salary +5%', value: 5, display: '+5%', color: 'good'}, {label: 'Prices +6%', value: 6, display: '+6%', color: 'bad'}]} /></>
    ),
  },
  {
    id: 'S12', kind: 'S', line: L('S12'),
    render: (d) => (
      <Split dur={d} top={<BarCompare title="October inflation" max={7} delay={at('S12', 'gaon', -4)} barArea={380}
        bars={[{label: 'Rural', value: 6.63, display: '6.63%', color: 'bad'}, {label: 'Urban', value: 5.41, display: '5.41%', color: 'accent'}]} />} />
    ),
  },
  {
    id: 'S13', kind: 'V', line: L('S13'),
    sfx: [{at: s(at('S13', 'Mehngai')), name: 'tick'}, {at: s(at('S13', 'RBI')), name: 'tick'}, {at: s(at('S13', 'loans')), name: 'tick'}, {at: s(at('S13', 'EMI')), name: 'stamp', volume: 0.5}],
    render: () => (
      <><Background tint="bad" /><ProcessFlow title="What could happen next" steps={['Inflation above band', 'RBI may raise rates', 'Costlier loans', 'Higher EMIs']}
        at={[at('S13', 'Mehngai'), at('S13', 'RBI'), at('S13', 'loans'), at('S13', 'EMI')]} /></>
    ),
  },
  {
    id: 'S14', kind: 'A', line: L('S14'), sfx: [{at: s(at('S14', 'income')), name: 'stamp', volume: 0.5}],
    render: (d) => <ARoll dur={d} punch={1.06}><Emphasis text="INCOME > PRICES" delay={at('S14', 'income', -6)} /></ARoll>,
  },
  {
    id: 'S15', kind: 'A', transition: 'cut', line: L('S15'), sfx: [{at: s(at('S15', 'follow')), name: 'ding'}],
    render: (d) => <ARoll dur={d}><CtaPill text="Follow for business breakdowns" delay={at('S15', 'follow')} /></ARoll>,
  },
];

export const {Component: Reel005, frames: REEL005_FRAMES, scenes: REEL005_SCENES} = buildReel(scenes, {
  theme: 'bharat',
  voice: {dir: 'vo/reel-005', manifest, pad: PAD},
  music: {src: 'music/night-pulse-90.wav', volume: 0.3},
});
