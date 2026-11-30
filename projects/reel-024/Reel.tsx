import React from 'react';
import {AbsoluteFill} from 'remotion';
import manifest from '../../assets/vo/reel-024/manifest.json';
import {ARoll} from '../../templates/ARoll';
import {Background} from '../../templates/Background';
import {Checklist} from '../../templates/Checklist';
import {HeroNumber} from '../../templates/HeroNumber';
import {PhotoStage} from '../../templates/PhotoStage';
import {FlowChain} from '../../templates/FlowChain';
import {IndiaMap} from '../../templates/IndiaMap';
import {NewsCard} from '../../templates/NewsCard';
import {Emphasis} from '../../templates/Overlays';
import {buildReel, type Scene} from '../../templates/ReelBuilder';
import {Split} from '../../templates/Split';
import {voiceKit} from '../../templates/reelKit';
import {Unfit} from '../../templates/fit';
import {PhotoSlide, Src, Stamp, Switch, TwinStrips} from './Overlays';
import fit from './fit.json';
import lines from './lines.json';

// One Varanasi medicine shop led to an illegal Himachal drug factory
// indian-business · story · face: me (placeholders) · english af_heart 1.1× · theme newsprint (+ paper variant) · music serious.
// Words live in lines.json; scene lengths come from the voice. Sources: see notes.md.
const {L, at, s, pad} = voiceKit(lines, manifest, 0.25);

const PINS = [
  {name: 'Varanasi', lat: 25.32, lon: 82.99, label: 'Varanasi, UP', at: -10},
  {name: 'Nalagarh', lat: 31.04, lon: 76.72, label: 'Nalagarh, HP', at: -10, color: 'bad', big: true},
];

const scenes: Scene[] = [
  {
    // Hook (auto-fix v2): the seized antibiotic count as a HeroNumber, counting on frame 0; stamp on "real".
    id: 'S01', kind: 'V', line: L('S01'),
    sfx: [{at: 0.05, name: 'riser', volume: 0.4}, {at: 0.8, name: 'impact', volume: 0.45}, {at: s(at('S01', 'real', -2)), name: 'stamp', volume: 0.45}],
    render: () => (
      <><Background tint="bad" />
        <HeroNumber value="67,000" count={{to: 67000, from: 21000, frames: 28}} at={-8} color="bad"
          kicker="Illegal unit · Nalagarh, Himachal" context="antibiotic tablets seized"
          stamp={{text: 'IS YOURS REAL?', at: 45}} />
        <PhotoSlide src="photos/blister-pack.jpg" at={Math.min(75, at('S01', 'factory', -2))} top={960} label="Representative photo" />
        <Src text="The News Himachal · 20 Nov" top={1240} /></>
    ),
  },
  {
    id: 'S02', kind: 'A', line: L('S02'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh-soft', volume: 0.4}, {at: s(at('S02', 'who', -2)), name: 'pop'}],
    render: (d) => <ARoll dur={d} framing="MCU"><Emphasis text="WHO MADE THEM?" top={250} size={66} delay={Math.max(4, at('S02', 'who', -4))} /></ARoll>,
  },
  {
    id: 'S03', kind: 'V', line: L('S03'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh', volume: 0.45}, {at: s(at('S03', '*Varanasi', -2)), name: 'stamp', volume: 0.45}],
    render: () => (
      <><Background />
        <NewsCard source="Free Press Journal · UP State Bureau" date="20 Nov 2026" tag="Uttar Pradesh"
          headline="UP Fake Medicine Racket Exposed… Illegal Manufacturing Units Traced To Himachal Pradesh"
          deck="“The investigation began after counterfeit medicines were detected at an unlicensed medical store in Varanasi.”"
          highlight="unlicensed medical store in Varanasi" delay={0} />
        <Stamp text="STARTED HERE: 1 SHOP" at={at('S03', '*Varanasi', -3)} size={64} rotate={-5} style={{top: 1130, left: 170}} /></>
    ),
  },
  {
    id: 'S04', kind: 'V', line: L('S04'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh-soft', volume: 0.45}, {at: s(at('S04', 'trail', -2)), name: 'tick'}, {at: s(at('S04', '*backwards', -2)), name: 'tick'}],
    render: () => (
      <><Background />
        <FlowChain kicker="THE TRAIL, WORKED BACKWARDS" nodes={[
          {label: 'Unlicensed store', sub: 'Varanasi, UP', value: 'Fakes found', at: 0, color: 'bad'},
          {label: 'Suppliers & storage', sub: 'questioned, raided', at: at('S04', 'trail', -3)},
          {label: 'Manufacturing unit', sub: 'Himachal Pradesh', value: '?', at: at('S04', '*backwards', -3), focus: true},
        ]} links={[
          {label: 'traced back', at: at('S04', 'trail', -5)},
          {label: 'out of UP', at: at('S04', '*backwards', -5)},
        ]} />
        <Src text="FSDA probe, as reported (FPJ, 20 Nov 2026)" top={1330} /></>
    ),
  },
  {
    // Short return to the hook map: Himachal lit, Nalagarh pinned, the stamp lands on "illegal".
    id: 'S05', kind: 'V', line: L('S05'), transition: 'zoom',
    sfx: [{at: 0, name: 'whoosh', volume: 0.45}, {at: s(at('S05', '*illegal', -2)), name: 'stamp', volume: 0.5}],
    render: () => (
      <><Background tint="bad" />
        <IndiaMap headline="Nalagarh · ~1,000 km from Varanasi" highlight={[{state: 'Himachal Pradesh', color: 'bad', at: -10, label: 'Himachal'}]}
          pins={PINS} arcs={[{from: 'Varanasi', to: 'Nalagarh', at: -10, color: 'bad'}]} width={820} delay={-30} />
        <Stamp text="ILLEGAL MEDICINE FACTORY" at={at('S05', '*illegal', -3)} size={46} rotate={-4} style={{top: 1140, left: 110}} />
        <Src text="Approx. road distance · UP FSDA + STF raid (UNI, 18 Nov 2026)" top={1330} /></>
    ),
  },
  {
    id: 'S06', kind: 'A', line: L('S06'), transition: 'cut',
    sfx: [{at: s(at('S06', '*no', -2)), name: 'impact', volume: 0.45}],
    render: (d) => <ARoll dur={d} framing="CU" punch={1.12}><Emphasis text="NO BACKYARD JOB" top={260} color="bad" delay={Math.max(2, at('S06', '*no', -3))} /></ARoll>,
  },
  {
    id: 'S07', kind: 'V', line: L('S07'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh-soft', volume: 0.45}, {at: s(at('S07', '*Capsule', -2)), name: 'pop'}, {at: s(at('S07', '*Printed', -2)), name: 'stamp', volume: 0.4}],
    render: () => (
      <><PhotoStage src="photos/blister-pack.jpg" credit="Representative photo, not the seized goods · Photo: Unknown / Wikimedia Commons, CC0"
          kicker="Found at the unit: the kit to make" title="Strips like these" focus={[0.42, 0.3]} zoom={1.25} at={-12} />
        <Stamp text="CAPSULE FILLING" at={at('S07', '*Capsule', -3)} size={56} rotate={-5} style={{top: 330, left: 120}} />
        <Stamp text="PRINTED FOILS" at={at('S07', '*Printed', -3)} size={56} rotate={4} style={{top: 560, left: 380}} /></>
    ),
  },
  {
    // Auto-fix v3: the twist gets a picture: a licensed plant in Nalagarh's pharma belt, presenter as a bubble.
    id: 'S08', kind: 'V', line: L('S08'), transition: 'cut', pip: 'br',
    sfx: [{at: 0, name: 'whoosh-soft', volume: 0.4}, {at: s(at('S08', '*pharma', -2)), name: 'ding', volume: 0.4}, {at: s(at('S08', 'Easy', -2)), name: 'stamp', volume: 0.45}],
    render: () => (
      <><PhotoStage src="photos/nalagarh-pharma-plant.jpg" credit="A licensed plant in the Nalagarh belt, not linked to the case · Photo: AndleebK / Wikimedia Commons, CC BY-SA 4.0"
          kicker="Nalagarh · Himachal's pharma belt" title="Licensed plants" focus={[0.45, 0.45]} zoom={1.2} at={-12} />
        <Stamp text="PHARMA HUB" at={at('S08', '*pharma', -3)} size={64} rotate={-4} style={{top: 300, left: 110}} />
        <Stamp text="EASY COVER" at={at('S08', 'Easy', -3)} size={80} rotate={5} style={{top: 470, left: 330}} /></>
    ),
  },
  {
    id: 'S09', kind: 'V', line: L('S09'), transition: 'whip',
    sfx: [{at: 0, name: 'whoosh', volume: 0.5}, {at: s(at('S09', '*borrow', -2)), name: 'stamp', volume: 0.5}, {at: s(at('S09', 'normal', -2)), name: 'pop'}],
    render: () => (
      <><Background tint="bad" />
        <TwinStrips revealAt={at('S09', '*borrow', -3)} priceAt={Math.max(0, at('S09', 'normal', -3))} />
        <Src text="Packs “resembling those of established companies” (FPJ)" top={1330} /></>
    ),
  },
  {
    // Beat 1 of the old S11: the Nalagarh unit sealed, on the map; stamp below the map, clear of everything.
    id: 'S10', kind: 'S', line: L('S10'), transition: 'zoom',
    sfx: [{at: s(at('S10', '*sealed', -2)), name: 'stamp', volume: 0.5}],
    render: (d) => (
      <Split dur={d} framing="MCU" top={<><Background tint="bad" />
        <IndiaMap focus="Himachal Pradesh" highlight={[{state: 'Himachal Pradesh', color: 'bad', at: -10, label: 'Himachal'}]}
          pins={[PINS[1]]} width={820} delay={-30} />
        <Stamp text="UNIT SEALED" at={at('S10', '*sealed', -3)} size={84} rotate={-5} style={{top: 120, left: 470}} /></>} />
    ),
  },
  {
    // Beat 2: full-frame UP-wide counter, then 24 FIRs on its own.
    id: 'S11', kind: 'V', line: L('S11'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh-soft', volume: 0.4}, {at: s(at('S11', '*₹7.57', -2)), name: 'impact', volume: 0.45}, {at: s(at('S11', '*24', -3)), name: 'whoosh', volume: 0.4}],
    render: () => (
      <><Background />
        <Switch at={at('S11', '*24', -4)}
          before={<HeroNumber value="₹7.57 Cr" count={{to: 7.57, from: 1, decimals: 2, frames: 24}} at={0} color="bad"
            kicker="UP-wide crackdown · seized so far" context="fake & suspect medicines, not only this case" />}
          after={<HeroNumber value="24 FIRs" at={-8} kicker="UP-wide crackdown" context="cases registered so far" />} />
        <Src text="UP-wide totals (FPJ, 20 Nov 2026)" top={1330} /></>
    ),
  },
  {
    id: 'S12', kind: 'S', line: L('S12'), transition: 'cut',
    sfx: [{at: s(at('S12', '*under', -2)), name: 'tick'}],
    render: (d) => (
      <Split dur={d} framing="MCU" top={<><Background />
        <Checklist title="Where it stands · 22 Nov 2026" items={[
          {label: 'Nalagarh unit sealed', ok: true, at: -6},
          {label: 'Lab reports', ok: false, pending: true, at: -4},
          {label: 'Anyone convicted', ok: false, pending: true, at: Math.max(0, at('S12', '*convicted', -6))},
        ]} /></>} />
    ),
  },
  {
    // Auto-fix v3: end on a concrete check (the mandatory QR on top-300 brands, Drugs Rules Schedule H2, since 1 Aug 2023).
    id: 'S13', kind: 'S', line: L('S13'), transition: 'cut',
    sfx: [{at: s(at('S13', '*Scan', -2)), name: 'ding', volume: 0.4}, {at: s(at('S13', '*Top', -2)), name: 'pop'}],
    render: (d) => (
      <Split dur={d} framing="MCU" top={<><Background />
        <Checklist title="Check your strip today" items={[
          {label: 'Scan the QR on the strip', ok: true, at: Math.max(0, at('S13', '*Scan', -4))},
          {label: 'Batch & expiry match the scan?', ok: false, pending: true, at: Math.max(0, at('S13', 'strip', -4))},
          {label: 'Must for top 300 brands (2023)', ok: true, at: Math.max(0, at('S13', '*Top', -4))},
        ]} /></>} />
    ),
  },
];

export const {Component: Reel024, frames: REEL024_FRAMES, scenes: REEL024_SCENES} = buildReel(scenes, {
  theme: 'newsprint',
  timing: 'spoken',
  voice: {dir: 'vo/reel-024', manifest, pad},
  fit, // auto-fit per graphic scene, written by reel:build
  lead: 6, // visuals start 0.2 s ahead of each cut: no empty entrance frames
  music: {src: 'music/serious.m4a', volume: 0.3},
});
