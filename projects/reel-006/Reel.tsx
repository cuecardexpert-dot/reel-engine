import React from 'react';
import manifest from '../../assets/vo/reel-006/manifest.json';
import {AppScreen} from '../../templates/AppScreen';
import {ARoll} from '../../templates/ARoll';
import {Background} from '../../templates/Background';
import {BigNumber} from '../../templates/BigNumber';
import {wordAt} from '../../templates/Captions';
import {Checklist} from '../../templates/Checklist';
import {DataRoute, type Route} from '../../templates/DataRoute';
import {Gauge} from '../../templates/Gauge';
import {HeadlineCard} from '../../templates/HeadlineCard';
import {CtaPill, Emphasis} from '../../templates/Overlays';
import {buildReel, type Scene} from '../../templates/ReelBuilder';
import {RingHero} from '../../templates/RingHero';
import {Split} from '../../templates/Split';
import {sec} from '../../templates/theme';
import lines from './lines.json';

// Scene list mirrors scene-plan.md. Words live in lines.json; scene lengths come from the voiceover.
// A-roll has no `src` yet (faceless draft with placeholders).

const PAD = 0.45;
type Id = keyof typeof lines.lines;
const L = (id: Id) => lines.lines[id].line;
const F = (id: Id) => sec(manifest[id] + PAD);
const at = (id: Id, word: string, offset = 0) => wordAt(L(id), F(id), word, offset);
const s = (frames: number) => frames / 30;

const PACKETS = ['HRV', 'Resting HR', 'Sleep'];
const SOURCE = {label: 'Oura', sub: 'Ring · overnight data'};
const DEST = {label: 'Wahoo', sub: 'My Readiness'};
const direct = (start: number): Route => ({label: 'Direct link', at: start, verdict: {text: 'Full data', tone: 'good'}});
const viaHealth = (start: number): Route => ({
  label: 'Via Apple Health', at: start, via: {label: 'Apple Health', logo: 'Apple Health'},
  blocked: ['HRV', 'Resting HR'], verdict: {text: 'HRV missing', tone: 'bad'},
});
// The HRV packet hits the Apple Health hop ~17 frames after it leaves; the verdict lands ~74 frames in (inside the scene).
const s08Start = Math.max(4, at('S08', 'raaste', -10));

const scenes: Scene[] = [
  {
    id: 'S01', kind: 'V', line: L('S01'),
    sfx: [{at: s(at('S01', 'gayab')), name: 'error'}, {at: s(at('S01', 'galat')), name: 'impact', volume: 0.5}],
    render: () => (
      <><Background tint="bad" /><AppScreen app="Training app" section="Readiness" device="Ring connected"
        result={{label: 'HRV · last night', title: 'No HRV data', detail: 'Recovery advice may be incomplete', tone: 'bad', at: at('S01', 'gayab', -4)}}
        note="Illustrative screen" /></>
    ),
  },
  {
    id: 'S02', kind: 'A', line: L('S02'), sfx: [{at: s(at('S02', 'suno')), name: 'pop'}],
    render: (d) => <ARoll dur={d} punch={1.1}><Emphasis text="OURA + WAHOO?" delay={at('S02', 'Oura', -4)} /></ARoll>,
  },
  {
    id: 'S03', kind: 'V', pip: 'tr', line: L('S03'), sfx: [{at: 0.8, name: 'whoosh-soft'}, {at: s(at('S03', 'live')), name: 'ding', volume: 0.4}],
    render: () => (
      <><Background /><HeadlineCard kicker="Wearables · Training" headline="Wahoo’s My Readiness goes live with Oura ring data" highlight="My Readiness"
        meta="Nov 12, 2026" source="Source: TechTimes" /></>
    ),
  },
  {
    id: 'S04', kind: 'V', line: L('S04'),
    sfx: [{at: s(at('S04', 'HRV')), name: 'tick'}, {at: s(at('S04', 'resting')), name: 'tick'}, {at: s(at('S04', 'sleep')), name: 'tick'}],
    render: () => (
      <><Background tint="blue" /><RingHero chips={[{text: 'HRV', at: at('S04', 'HRV', -4)}, {text: 'Resting heart rate', at: at('S04', 'resting', -4)}, {text: 'Sleep', at: at('S04', 'sleep', -4)}]} /></>
    ),
  },
  {
    id: 'S05', kind: 'V', line: L('S05'),
    sfx: [{at: s(at('S05', 'minus')), name: 'tick'}, {at: s(at('S05', 'plus')), name: 'riser', volume: 0.3}],
    render: () => (
      <><Background /><Gauge title="Recovery Response score" min={-100} max={100} suffix="" decimals={0}
        bands={[{from: -100, to: 0, color: 'bad', label: 'Lagging behind load'}, {from: 0, to: 100, color: 'good', label: 'Recovering well'}]}
        steps={[{value: 0, label: '0 = recovery on track', at: 0}, {value: -100, label: 'Lagging behind training', at: at('S05', 'minus', -2)}, {value: 100, label: 'Better than expected', at: at('S05', 'plus', -2)}]} /></>
    ),
  },
  {
    id: 'S06', kind: 'A', line: L('S06'), sfx: [{at: s(at('S06', 'twist')), name: 'impact', volume: 0.5}],
    render: (d) => <ARoll dur={d} punch={1.14}><Emphasis text="TWIST" delay={at('S06', 'twist', -6)} /></ARoll>,
  },
  {
    id: 'S07', kind: 'V', line: L('S07'), sfx: [{at: s(at('S07', 'Direct')), name: 'whoosh-soft'}, {at: s(at('S07', 'Direct') + 56), name: 'ding', volume: 0.4}],
    render: () => <><Background /><DataRoute title="Two ways to get Oura data into Wahoo" source={SOURCE} dest={DEST} packets={PACKETS} routes={[direct(at('S07', 'Direct', -2)), viaHealth(9999)]} /></>,
  },
  {
    id: 'S08', kind: 'V', transition: 'cut', line: L('S08'), sfx: [{at: s(s08Start + 17), name: 'error'}, {at: s(s08Start + 74), name: 'stamp', volume: 0.5}],
    render: () => <><Background tint="bad" /><DataRoute title="Two ways to get Oura data into Wahoo" source={SOURCE} dest={DEST} packets={PACKETS} routes={[direct(-200), viaHealth(s08Start)]} /></>,
  },
  {
    id: 'S09', kind: 'V', pip: 'br', line: L('S09'),
    sfx: [{at: s(at('S09', 'bhejta')), name: 'error'}, {at: s(at('S09', 'Resting')), name: 'error'}],
    render: () => (
      <><Background /><Checklist title="What Oura writes to Apple Health" items={[
        {label: 'Sleep', ok: true, at: 6}, {label: 'Heart rate', ok: true, at: 14},
        {label: 'HRV', ok: false, at: at('S09', 'bhejta', -6)}, {label: 'Resting heart rate', ok: false, at: at('S09', 'Resting', -4)},
      ]} /></>
    ),
  },
  {
    id: 'S10', kind: 'A', line: L('S10'), sfx: [{at: s(at('S10', 'adhoori')), name: 'stamp', volume: 0.5}],
    render: (d) => <ARoll dur={d} punch={1.08}><Emphasis text="ADVICE ADHOORI" color="bad" delay={at('S10', 'adhoori', -6)} /></ARoll>,
  },
  {
    id: 'S11', kind: 'S', line: L('S11'), sfx: [{at: s(at('S11', '90')), name: 'pop'}],
    render: (d) => <Split dur={d} top={<BigNumber to={90} suffix=" days" color="good" kicker="Direct link · history import" sub="HRV, resting HR and sleep" delay={at('S11', '90', -10)} countFrames={30} />} />,
  },
  {
    id: 'S12', kind: 'S', line: L('S12'), sfx: [{at: s(at('S12', 'Oura')), name: 'tick'}, {at: s(at('S12', '17')), name: 'tick'}],
    render: (d) => (
      <Split dur={d} top={<Checklist title="Fine print" items={[
        {label: 'Needs Oura membership', ok: true, at: at('S12', 'Oura', -4)},
        {label: 'Apple Health route: Nov 17', ok: true, at: at('S12', '17', -4)},
      ]} />} />
    ),
  },
  {
    id: 'S13', kind: 'A', line: L('S13'), sfx: [{at: s(at('S13', 'direct')), name: 'ding', volume: 0.5}],
    render: (d) => <ARoll dur={d} punch={1.06}><Emphasis text="DIRECT LINK ✓" color="good" delay={at('S13', 'direct', -6)} /></ARoll>,
  },
  {
    id: 'S14', kind: 'A', transition: 'cut', line: L('S14'), sfx: [{at: s(at('S14', 'follow')), name: 'ding'}],
    render: (d) => <ARoll dur={d}><CtaPill text="Follow for tech breakdowns" delay={at('S14', 'follow')} /></ARoll>,
  },
];

export const {Component: Reel006, frames: REEL006_FRAMES, scenes: REEL006_SCENES} = buildReel(scenes, {
  theme: 'cloud',
  voice: {dir: 'vo/reel-006', manifest, pad: PAD},
  music: {src: 'music/night-pulse-90.wav', volume: 0.3},
});
