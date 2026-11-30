import React from 'react';
import manifest from '../../assets/vo/reel-007/manifest.json';
import {ARoll} from '../../templates/ARoll';
import {Background} from '../../templates/Background';
import {BigNumber} from '../../templates/BigNumber';
import {wordAt} from '../../templates/Captions';
import {Checklist} from '../../templates/Checklist';
import {DeviceTeardown} from '../../templates/DeviceTeardown';
import {HeadlineCard} from '../../templates/HeadlineCard';
import {CtaPill, Emphasis} from '../../templates/Overlays';
import {buildReel, type Scene} from '../../templates/ReelBuilder';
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

const GOOD_PARTS = (batteryAt: number, swapAt: number) => [
  {label: 'Battery: hard, but removable', ok: true, at: batteryAt},
  {label: 'Board swap: touch + Touch ID work', ok: true, at: swapAt},
];

const s03Lift = F('S03') - 40;

const scenes: Scene[] = [
  {
    id: 'S01', kind: 'V', line: L('S01'),
    sfx: [{at: 0.6, name: 'whoosh-soft'}, {at: s(at('S01', 'khol')), name: 'impact', volume: 0.5}],
    render: () => (
      <><Background /><HeadlineCard kicker="iFixit teardown · Nov 2026" headline="Apple’s first touchscreen MacBook Pro, taken apart"
        highlight="touchscreen" logo="iFixit" meta="MacBook Pro with PROLED XDR display" source="Source: The Register, iFixit" /></>
    ),
  },
  {
    id: 'S02', kind: 'A', line: L('S02'), sfx: [{at: s(at('S02', 'aaraam')), name: 'ding', volume: 0.5}],
    render: (d) => <ARoll dur={d} punch={1.1}><Emphasis text="LID: EASY ✓" color="good" delay={at('S02', 'lid', -4)} /></ARoll>,
  },
  {
    id: 'S03', kind: 'V', line: L('S03'),
    sfx: [{at: s(at('S03', 'teen')), name: 'tick'}, {at: s(at('S03', 'teen') + 5), name: 'tick'}, {at: s(at('S03', 'teen') + 10), name: 'tick'},
      {at: s(at('S03', 'simple')), name: 'pop'}, {at: s(s03Lift), name: 'whoosh-soft'}],
    render: () => (
      <><Background /><DeviceTeardown mode="lid" title="Lid removal" screws={3} screwsAt={at('S03', 'teen', -4)}
        bracketsAt={at('S03', 'simple', -4)} liftAt={s03Lift} stamp={{text: 'Lid off', at: s03Lift + 16, tone: 'good'}} /></>
    ),
  },
  {
    id: 'S04', kind: 'A', line: L('S04'), sfx: [{at: s(at('S04', 'andar')), name: 'impact', volume: 0.5}],
    render: (d) => <ARoll dur={d} punch={1.14}><Emphasis text="ANDAR?" delay={at('S04', 'lid', -6)} /></ARoll>,
  },
  {
    id: 'S05', kind: 'V', line: L('S05'),
    sfx: [{at: 0.3, name: 'whoosh-soft'}, {at: s(at('S05', 'akele')), name: 'error'}, {at: s(at('S05', 'alag', 8)), name: 'impact'}, {at: s(at('S05', 'crack', -6)), name: 'stamp', volume: 0.5}],
    render: () => (
      <><Background tint="bad" /><DeviceTeardown mode="layers" title="Inside the lid" separateAt={at('S05', 'alag', -6)} crackAt={at('S05', 'alag', 8)}
        notes={[{text: 'Panel alone: not replaceable', at: at('S05', 'akele', -4), tone: 'bad'}]}
        stamp={{text: 'Cracked', at: at('S05', 'crack', -6)}} /></>
    ),
  },
  {
    id: 'S06', kind: 'S', line: L('S06'),
    sfx: [{at: s(at('S06', 'OLED')), name: 'error'}, {at: s(at('S06', 'touch')), name: 'error'}, {at: s(at('S06', 'mehenga')), name: 'stamp', volume: 0.5}],
    render: (d) => (
      <Split dur={d} top={<Checklist title="After panel separation" items={[
        {label: 'OLED layer cracked', ok: false, at: at('S06', 'OLED', -4)},
        {label: 'Touch layer cracked', ok: false, at: at('S06', 'touch', -4)},
        {label: 'Repair may cost more', ok: false, at: at('S06', 'mehenga', -4)},
      ]} />} />
    ),
  },
  {
    id: 'S07', kind: 'V', line: L('S07'), sfx: [{at: 0.3, name: 'whoosh-soft'}, {at: s(at('S07', 'MagSafe')), name: 'pop'}, {at: s(at('S07', 'MagSafe') + 18), name: 'ding', volume: 0.4}],
    render: () => (
      <><Background /><DeviceTeardown mode="ports" title="Inside the base"
        module={{label: 'MagSafe', at: at('S07', 'MagSafe', -4), note: 'MagSafe: 2 screws + bracket ✓'}} /></>
    ),
  },
  {
    id: 'S08', kind: 'V', transition: 'cut', line: L('S08'),
    sfx: [{at: s(at('S08', 'USB-C')), name: 'error'}, {at: s(at('S08', 'Pehle')), name: 'stamp', volume: 0.5}],
    render: () => (
      <><Background tint="bad" /><DeviceTeardown mode="ports" title="Inside the base"
        blocked={{label: 'USB-C', at: at('S08', 'USB-C', -4), note: 'USB-C: logic board in the way'}}
        stamp={{text: 'Board out first', at: at('S08', 'Pehle', -2)}} /></>
    ),
  },
  {
    id: 'S09', kind: 'V', transition: 'cut', line: L('S09'),
    sfx: [{at: s(at('S09', 'HDMI')), name: 'tick'}, {at: s(at('S09', 'SD')), name: 'tick'}, {at: s(at('S09', 'storage')), name: 'tick'},
      {at: s(at('S09', 'memory')), name: 'tick'}, {at: s(at('S09', 'soldered')), name: 'stamp', volume: 0.5}],
    render: () => (
      <><Background /><DeviceTeardown mode="ports" title="Soldered to the board"
        soldered={[{label: 'HDMI', at: at('S09', 'HDMI', -4)}, {label: 'SD card reader', at: at('S09', 'SD', -4)},
          {label: 'Storage', at: at('S09', 'storage', -4)}, {label: 'Memory', at: at('S09', 'memory', -4)}]}
        notes={[{text: 'Not replaceable on their own', at: at('S09', 'soldered', -4), tone: 'bad'}]} /></>
    ),
  },
  {
    id: 'S10', kind: 'V', line: L('S10'),
    sfx: [{at: s(at('S10', 'LED')), name: 'riser', volume: 0.3}, {at: s(at('S10', 'Kharab')), name: 'whoosh-soft'}, {at: s(at('S10', 'namumkin')), name: 'stamp', volume: 0.5}],
    render: () => (
      <><Background /><DeviceTeardown mode="logo" title="The glowing logo" logo="Apple" ledAt={at('S10', 'LED', -4)} panelAt={at('S10', 'Kharab', -4)}
        stamp={{text: 'Near-impossible fix', at: at('S10', 'namumkin', -4)}} /></>
    ),
  },
  {
    id: 'S11', kind: 'S', line: L('S11'), sfx: [{at: s(at('S11', 'removable')), name: 'ding', volume: 0.5}],
    render: (d) => <Split dur={d} top={<Checklist title="The good parts" items={GOOD_PARTS(at('S11', 'removable', -4), 99999).slice(0, 1)} />} />,
  },
  {
    id: 'S12', kind: 'S', transition: 'cut', line: L('S12'), sfx: [{at: s(at('S12', 'Touch')), name: 'ding', volume: 0.5}],
    render: (d) => <Split dur={d} top={<Checklist title="The good parts" items={GOOD_PARTS(-60, at('S12', 'touchscreen', -4))} />} />,
  },
  {
    id: 'S13', kind: 'S', line: L('S13'), sfx: [{at: s(at('S13', '10')), name: 'pop'}, {at: s(at('S13', 'point')), name: 'tick'}],
    render: (d) => (
      <Split dur={d} top={<BigNumber to={5} suffix="/10" kicker="iFixit repairability score" sub="+1 vs M5 MacBook Pro"
        delay={at('S13', '10', -8)} countFrames={18} />} />
    ),
  },
  {
    id: 'S14', kind: 'A', line: L('S14'), sfx: [{at: s(at('S14', 'mehenge')), name: 'stamp', volume: 0.5}],
    render: (d) => <ARoll dur={d} punch={1.08}><Emphasis text="REPAIR MEHENGA" color="bad" delay={at('S14', 'mehenge', -6)} /></ARoll>,
  },
  {
    id: 'S15', kind: 'A', transition: 'cut', line: L('S15'), sfx: [{at: s(at('S15', 'follow')), name: 'ding'}],
    render: (d) => <ARoll dur={d}><CtaPill text="Follow for tech breakdowns" delay={at('S15', 'follow')} /></ARoll>,
  },
];

export const {Component: Reel007, frames: REEL007_FRAMES, scenes: REEL007_SCENES} = buildReel(scenes, {
  theme: 'newsprint',
  voice: {dir: 'vo/reel-007', manifest, pad: PAD},
  music: {src: 'music/night-pulse-90.wav', volume: 0.3},
});
