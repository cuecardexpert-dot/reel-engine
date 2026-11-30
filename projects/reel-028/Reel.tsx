import React from 'react';
import manifest from '../../assets/vo/reel-028/manifest.json';
import {ARoll} from '../../templates/ARoll';
import {Background} from '../../templates/Background';
import {HeadlineZoom} from '../../templates/HeadlineZoom';
import {PhotoStage} from '../../templates/PhotoStage';
import {QuoteCard} from '../../templates/QuoteCard';
import {buildReel, type Scene} from '../../templates/ReelBuilder';
import {Split} from '../../templates/Split';
import {VersusSplit} from '../../templates/VersusSplit';
import {Unfit} from '../../templates/fit';
import {voiceKit} from '../../templates/reelKit';
import {HookDrip, MonthlyBill, NamedDrip, Src, StudyVerdict, SwapAt, WatchCards, HostTag, RodentPhoto} from './Overlays';
import fit from './fit.json';
import lines from './lines.json';

// NAD+ anti-ageing drips: ₹40,000 a drip, no trial for ageing; the regulator acted on a different drip.
// indian-business · explainer · face: me (placeholders) · english af_heart 1.1× · theme markets · music serious.
// Words live in lines.json; scene lengths come from the voice. Sources: see notes.md.
const {L, at, s, pad} = voiceKit(lines, manifest, 0.25);

const S01_ZOOM = Math.min(40, at('S01', 'Slows', -3));
const S01_STAMP = Math.max(S01_ZOOM + 10, at('S01', 'No', -3));
const S03_SWAP = at('S03', 'pitch', -6);
const S04_SWAP = at('S04', '*113', -6);
const S09_SWAP = at('S09', 'Her', -6);

const scenes: Scene[] = [
  {
    id: 'S01', kind: 'V', line: L('S01'),
    sfx: [{at: 0.05, name: 'impact', volume: 0.45}, {at: s(S01_ZOOM), name: 'whoosh-soft', volume: 0.35}, {at: s(S01_STAMP), name: 'stamp', volume: 0.5}],
    render: () => (<><Background tint="bad" /><HookDrip zoomAt={S01_ZOOM} stampAt={S01_STAMP} /></>),
  },
  {
    id: 'S02', kind: 'A', line: L('S02'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh-soft', volume: 0.4}, {at: s(at('S02', '*regulator', -2)), name: 'pop'}],
    render: (d) => <ARoll dur={d} framing="MCU"><HostTag text="WHO STOPS IT?" color="bad" at={2} /></ARoll>,
  },
  {
    id: 'S03', kind: 'V', line: L('S03'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh', volume: 0.45}, {at: s(S03_SWAP), name: 'whoosh-soft', volume: 0.45}],
    render: () => (
      <SwapAt at={S03_SWAP}
        a={<Unfit><PhotoStage src="photos/iv-bags.jpg" credit="Representative photo · IV bags · NIAID / Wikimedia Commons, CC BY 2.0"
          kicker="THE DRIP" number="NAD+" title="a molecule your cells use" color="accent" focus={[0.5, 0.4]} zoom={1.12} dim={0.35} at={-6} /></Unfit>}
        b={<><Background /><QuoteCard quote="It costs ₹40,000 plus taxes, and it is supposed to reach the cell and slow the clock."
          highlight="slow the clock" name="Open Magazine" role="on a Bengaluru (Indiranagar) clinic's NAD+ drip" source="Open Magazine, 3 Aug 2026" delay={0} /></>} />
    ),
  },
  {
    id: 'S04', kind: 'V', line: L('S04'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh', volume: 0.45}, {at: s(S04_SWAP), name: 'whoosh-soft', volume: 0.4}, {at: s(at('S04', 'Verdict:', -2)), name: 'stamp', volume: 0.45}],
    render: () => (
      <SwapAt at={S04_SWAP}
        a={<><Background /><RodentPhoto /></>}
        b={<><Background /><StudyVerdict at={at('S04', 'Verdict:', -3)} /></>} />
    ),
  },
  {
    id: 'S05', kind: 'A', line: L('S05'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh-soft', volume: 0.4}, {at: s(at('S05', '*one', -2)), name: 'pop'}],
    render: (d) => <ARoll dur={d} framing="CU" punch={1.12}><HostTag text="EVERY MONTH" color="accent" at={2} /></ARoll>,
  },
  {
    id: 'S06', kind: 'S', line: L('S06'), transition: 'cut',
    sfx: [{at: s(at('S06', 'buys', -2)), name: 'tick'}],
    render: (d) => <Split dur={d} framing="MCU" top={<><Background /><MonthlyBill at={at('S06', 'buys', -3)} /></>} />,
  },
  {
    id: 'S07', kind: 'V', line: L('S07'), transition: 'zoom',
    sfx: [{at: 0, name: 'impact', volume: 0.45}],
    render: () => (<><Background />
      <HeadlineZoom outlet="Business Standard" date="May 2026" headline="Injectable cosmetics not allowed under law, says drug regulator CDSCO"
        highlight="not allowed under law" section="Health" at={4} /></>),
  },
  {
    id: 'S08', kind: 'S', line: L('S08'), transition: 'cut',
    sfx: [{at: s(at('S08', '*glutathione,', -2)), name: 'stamp', volume: 0.45}],
    render: (d) => <Split dur={d} framing="MCU" top={<><Background /><NamedDrip revealAt={at('S08', 'names', -2)} docAt={at('S08', 'dermatologist', -3)} at={at('S08', '*glutathione,', -3)} /></>} />,
  },
  {
    id: 'S09', kind: 'V', line: L('S09'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh', volume: 0.45}, {at: s(S09_SWAP), name: 'whoosh-soft', volume: 0.4}],
    render: () => (
      <SwapAt at={S09_SWAP}
        a={<><Background /><VersusSplit kicker="WHAT THE NOTICE NAMES · AS ONE DERMATOLOGIST READS IT"
          left={{name: 'Glutathione', value: 'Beauty', label: '"skin glow" · named', color: 'bad', at: -6}}
          right={{name: 'NAD+', value: 'Wellness', label: '"slow the clock" · not named', color: 'accent', at: 4}} vsAt={0} /></>}
        b={<><Background /><QuoteCard quote="continue to be widely used without clear regulatory oversight" highlight="without clear regulatory oversight"
          name="Dr Deepali Bhardwaj" role="dermatologist, on NAD+ and other IV drips · opinion piece" source="Her reading, not a CDSCO statement" delay={0} /></>} />
    ),
  },
  {
    id: 'S10', kind: 'V', line: L('S10'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh', volume: 0.45}, {at: s(at('S10', 'No', -2)), name: 'tick'}],
    render: () => (<><Background />
      <WatchCards at={at('S10', 'No', -3)} />
      <Src text="Sources: Business Standard, May 2026 · dermatologist's opinion piece, May 2026 · Open Magazine, Aug 2026" top={1290} /></>),
  },
  {
    id: 'S11', kind: 'A', line: L('S11'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh-soft', volume: 0.4}, {at: s(at('S11', '*promise,', -2)), name: 'pop'}],
    render: (d) => <ARoll dur={d} framing="CU" punch={1.12}><HostTag text="PROMISE ≠ PROOF" color="bad" at={2} /></ARoll>,
  },
];

export const {Component: Reel028, frames: REEL028_FRAMES, scenes: REEL028_SCENES} = buildReel(scenes, {
  theme: 'markets',
  timing: 'spoken',
  voice: {dir: 'vo/reel-028', manifest, pad},
  fit, // auto-fit per graphic scene, written by reel:build
  lead: 6, // visuals start 0.2 s ahead of each cut: no empty entrance frames
  music: {src: 'music/serious.m4a', volume: 0.3},
});
