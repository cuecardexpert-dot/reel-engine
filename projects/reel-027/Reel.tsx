import React from 'react';
import manifest from '../../assets/vo/reel-027/manifest.json';
import {ARoll} from '../../templates/ARoll';
import {Background} from '../../templates/Background';
import {HeadlineZoom} from '../../templates/HeadlineZoom';
import {HeroNumber} from '../../templates/HeroNumber';
import {Emphasis} from '../../templates/Overlays';
import {PhotoStage} from '../../templates/PhotoStage';
import {buildReel, type Scene} from '../../templates/ReelBuilder';
import {Split} from '../../templates/Split';
import {Unfit} from '../../templates/fit';
import {voiceKit} from '../../templates/reelKit';
import {BlendCard, ReleaseBars, ClassSteps, DutyCut, HeldContainers, HookDuty, Shrink, SplitQuote, Src, Stamp, SwapAt, TwoLines, WatchStrip, EndStake} from './Overlays';
import fit from './fit.json';
import lines from './lines.json';

// Imported bottle 75%, Scotch blended in India 150% (duty vs duty): why?
// indian-business · versus · face: me (placeholders) · english af_heart 1.1× · theme newsprint · music luxe.
// Words live in lines.json; scene lengths come from the voice. Sources: see notes.md.
const {L, at, s, pad} = voiceKit(lines, manifest, 0.25);

// Hook on a clock: complete at 0, punch-in ~1.5 s, 'MORE THAN DOUBLE' stamp by ~2.5 s (or on "Why").
const S01_ZOOM = Math.min(45, at('S01', 'your', -3));
const S01_STAMP = Math.min(54, Math.max(S01_ZOOM + 8, 40));
const S04_SWAP = at('S04', '*Blenders', -6);
const S06_SWAP = at('S06', 'own', -8);

const scenes: Scene[] = [
  {
    id: 'S01', kind: 'V', line: L('S01'),
    sfx: [{at: 0.05, name: 'impact', volume: 0.45}, {at: s(S01_ZOOM), name: 'whoosh-soft', volume: 0.35}, {at: s(S01_STAMP), name: 'stamp', volume: 0.5}],
    render: () => (<><Background tint="bad" /><HookDuty zoomAt={S01_ZOOM} stampAt={S01_STAMP} /></>),
  },
  {
    id: 'S02', kind: 'A', line: L('S02'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh-soft', volume: 0.4}, {at: s(at('S02', '*UK', -2)), name: 'pop'}],
    render: (d) => <ARoll dur={d} framing="MCU"><Emphasis text="CUT IT?" top={260} color="bad" delay={Math.max(2, at('S02', '*UK', -3))} /></ARoll>,
  },
  {
    id: 'S03', kind: 'V', line: L('S03'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh', volume: 0.45}, {at: s(at('S03', '*halved', -2)), name: 'stamp', volume: 0.5}],
    render: () => (<><Background /><DutyCut stampAt={at('S03', '*halved', -3)} />
      <Src text="India-UK CETA, in force 15 Jul 2026 (India Briefing)" top={1290} /></>),
  },
  {
    id: 'S04', kind: 'V', line: L('S04'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh', volume: 0.45}, {at: s(S04_SWAP), name: 'whoosh-soft', volume: 0.45}],
    render: () => (
      <SwapAt at={S04_SWAP}
        a={<Unfit><PhotoStage src="photos/container-port.jpg" credit="Representative photo · container terminal · BgbwikiV4 / Wikimedia Commons, CC BY 4.0"
          kicker="UK SCOTCH TO INDIA · BY VOLUME" number="4 in 5" title="arrive in bulk, not bottles" color="bad" focus={[0.5, 0.5]} zoom={1.15} dim={0.3} at={-6} /></Unfit>}
        b={<><Background /><BlendCard /></>} />
    ),
  },
  {
    id: 'S05', kind: 'S', line: L('S05'), transition: 'cut',
    sfx: [{at: 0, name: 'impact', volume: 0.4}, {at: s(at('S05', '*Pernod', -2)), name: 'pop'}, {at: s(at('S05', '*Diageo', -2)), name: 'pop'}, {at: s(at('S05', '*Bacardi', -2)), name: 'pop'}],
    render: (d) => (
      <Split dur={d} framing="MCU" top={<><Background />
        <HeldContainers namesAt={[at('S05', '*Pernod', -3), at('S05', '*Diageo', -3), at('S05', '*Bacardi', -3)]} /></>} />
    ),
  },
  {
    id: 'S06', kind: 'V', line: L('S06'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh', volume: 0.45}, {at: s(S06_SWAP), name: 'whoosh-soft', volume: 0.45}, {at: s(at('S06', '*DRI', -2)), name: 'stamp', volume: 0.45}],
    render: () => (
      <SwapAt at={S06_SWAP}
        a={<><Background /><HeadlineZoom outlet="Reuters" date="11 Nov 2026" headline="India holds Pernod, Diageo Scotch shipments as investigators seek higher tariff"
          highlight="investigators seek higher tariff" dek={'DRI memo: importers "incorrectly" claiming the deal'} at={4} /></>}
        b={<><Unfit><PhotoStage src="photos/north-block.jpg" credit="North Block, New Delhi · Pinakpani / Wikimedia Commons, CC BY-SA 4.0"
          kicker="NOT LONDON · INDIA'S FINANCE MINISTRY" title="North Block, New Delhi" color="bad" focus={[0.5, 0.45]} zoom={1.15} dim={0.3} at={-6} /></Unfit>
          <Stamp text="DRI · TAX INVESTIGATORS" at={at('S06', '*DRI', -3)} size={60} rotate={-4} style={{top: 240, left: 110}} /></>} />
    ),
  },
  {
    id: 'S07', kind: 'S', line: L('S07'), transition: 'cut',
    sfx: [{at: s(at('S07', '*classification', -2)), name: 'pop'}],
    render: (d) => (
      <Split dur={d} framing="MCU" top={<><Background />
        <SplitQuote quote="It is largely a classification issue." highlight="classification issue" name="Rajesh Agrawal" role="Commerce Secretary"
          source="PTI, 17 Nov 2026" at={at('S07', '*classification', -3)} size={84} /></>} />
    ),
  },
  {
    id: 'S08', kind: 'V', line: L('S08'), transition: 'zoom',
    sfx: [{at: 0, name: 'impact', volume: 0.5}, {at: s(at('S08', 'plus', -2)), name: 'tick'}, {at: s(at('S08', 'Part', -2)), name: 'stamp', volume: 0.45}],
    render: () => (
      <><Background tint="bad" />
        <SwapAt at={at('S08', 'plus', -3)}
          a={<Shrink scale={0.86}><HeroNumber value="150%" at={-8} color="bad" kicker="TO FREE THEM · THE OLD DUTY" context="plus tax · release terms as reported, Reuters, 18 Nov 2026" /></Shrink>}
          b={<ReleaseBars payAt={at('S08', 'Part', -3)} />} /></>
    ),
  },
  {
    id: 'S09', kind: 'V', line: L('S09'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh', volume: 0.45}, {at: s(at('S09', '*diluted', -2)), name: 'pop'}],
    render: () => (<><Background /><ClassSteps at={[-6, -6, -6]} /></>),
  },
  {
    id: 'S10', kind: 'V', line: L('S10'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh', volume: 0.45}, {at: s(at('S10', '*never', -2)), name: 'stamp', volume: 0.45}],
    render: () => (<><Background /><TwoLines cutAt={at('S10', '*never', -3)} /></>),
  },
  {
    id: 'S11', kind: 'S', line: L('S11'), transition: 'cut',
    sfx: [{at: s(at('S11', '*imported', -2)), name: 'pop'}],
    render: (d) => (
      <Split dur={d} framing="MCU" top={<><Background />
        <SplitQuote quote="Could create an unintended incentive in favour of importing finished products." highlight="importing finished products"
          name="CIABC" role="Indian liquor makers' body · letter, 27 Oct 2026" source="As reported, Outlook Business" at={at('S11', '*imported', -3)} size={64} /></>} />
    ),
  },
  {
    id: 'S12', kind: 'V', line: L('S12'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh', volume: 0.45}, {at: s(at('S12', 'Still', -2)), name: 'tick'}, {at: s(at('S12', 'Budget', -2)), name: 'pop'}],
    render: () => (<><Background /><WatchStrip at={[-6, -6, at('S12', 'Budget', -3)]} /></>),
  },
  {
    id: 'S13', kind: 'S', line: L('S13'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh-soft', volume: 0.4}, {at: s(at('S13', 'double', -2)), name: 'pop'}],
    render: (d) => <Split dur={d} framing="CU" top={<><Background /><EndStake at={at('S13', '*double', -3)} /></>} />,
  },
];

export const {Component: Reel027, frames: REEL027_FRAMES, scenes: REEL027_SCENES} = buildReel(scenes, {
  theme: 'newsprint',
  timing: 'spoken',
  voice: {dir: 'vo/reel-027', manifest, pad},
  fit, // auto-fit per graphic scene, written by reel:build
  lead: 6, // visuals start 0.2 s ahead of each cut: no empty entrance frames
  music: {src: 'music/luxe.m4a', volume: 0.3},
});
