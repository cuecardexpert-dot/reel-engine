import React from 'react';
import manifest from '../../assets/vo/reel-026/manifest.json';
import {ARoll} from '../../templates/ARoll';
import {Background} from '../../templates/Background';
import {HeroNumber} from '../../templates/HeroNumber';
import {HeadlineZoom} from '../../templates/HeadlineZoom';
import {Emphasis} from '../../templates/Overlays';
import {Unfit} from '../../templates/fit';
import {PhotoStage} from '../../templates/PhotoStage';
import {QuoteCard} from '../../templates/QuoteCard';
import {buildReel, type Scene} from '../../templates/ReelBuilder';
import {Split} from '../../templates/Split';
import {voiceKit} from '../../templates/reelKit';
import {CostBars, HookStore, MiddleBar, PartnersRatio, PhotoSlide, PunchIn, SqueezeHeadline, Src, Stamp, StoreDots, SwapAt, WatchCards, ZeroTimeline} from './Overlays';
import fit from './fit.json';
import lines from './lines.json';

// 7-Eleven lost ₹90 Cr on ₹92 Cr sales, then shut in India
// indian-business · story · face: me (placeholders) · english af_heart 1.1× · theme paper · music serious.
// Words live in lines.json; scene lengths come from the voice. Sources: see notes.md.
const {L, at, s, pad} = voiceKit(lines, manifest, 0.25);


// Hook beats on a clock: number complete at 0, punch-in + 'ALL SHUT' stamp by ~1.5 s (or on "shut"), question on "Why".
const S01_SHUT = Math.min(30, at('S01', 'lost', -3) + 12);
// S07: the zero lands, then the real headline (proof + why) on "couldn't".
const S07_SWAP = at('S07', 'even', -8);
// S09: kirana beat on "Your", quick-commerce beat on "Blinkit", verdict bar on "come".
const S09_KIRANA = at('S09', 'Your', -4);
const S09_QC = at('S09', '*Blinkit', -4);
const S09_BAR = at('S09', 'come', -3);
const S03_DATE = at('S03', '*October', -3);
const S01_WHY = Math.min(84, Math.max(S01_SHUT + 10, at('S01', 'Who', -3)));

const scenes: Scene[] = [
  {
    id: 'S01', kind: 'V', line: L('S01'),
    sfx: [{at: 0.05, name: 'impact', volume: 0.45}, {at: s(S01_SHUT), name: 'stamp', volume: 0.5}, {at: s(S01_WHY), name: 'pop', volume: 0.45}],
    render: () => (
      <><Background tint="bad" />
        <HookStore shutAt={S01_SHUT} zoomAt={S01_WHY} question="Who beat it? Your corner shop." src="7-India Convenience Retail, FY26, as reported (ThePrint)" /></>
    ),
  },
  {
    id: 'S02', kind: 'S', line: L('S02'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh', volume: 0.45}, {at: s(at('S02', '*Seven', -2)), name: 'impact', volume: 0.4}, {at: s(at('S02', 'How', -2)), name: 'pop'}],
    render: (d) => (
      <Split dur={d} framing="MCU" top={<><Background /><PartnersRatio ratioAt={Math.min(75, at('S02', 'How', -3))} /></>} />
    ),
  },
  {
    id: 'S03', kind: 'V', line: L('S03'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh-soft', volume: 0.45}, {at: s(at('S03', '*Andheri', -2)), name: 'stamp', volume: 0.4}],
    // Auto-fix 2: a real Mumbai photo (labelled as Mumbai, not as the store) with the place set big; the date lands on "October".
    render: () => (
      <SwapAt at={S03_DATE}
        a={<Unfit><PhotoStage src="photos/mumbai-skyline.jpg" credit="Mumbai skyline · Cididity Hat / Wikimedia Commons, CC BY-SA 3.0"
          kicker="INDIA'S FIRST 7-ELEVEN · RUN BY RELIANCE RETAIL" title="Andheri East, Mumbai" color="bad" focus={[0.5, 0.5]} zoom={1.15} dim={0.25} at={-6} /></Unfit>}
        b={<Unfit><PhotoStage src="photos/mumbai-skyline.jpg" credit="Mumbai skyline · Cididity Hat / Wikimedia Commons, CC BY-SA 3.0"
          kicker="INDIA'S FIRST 7-ELEVEN · ANDHERI EAST, MUMBAI" number="Oct 2021" title="Run by Reliance Retail" color="bad" focus={[0.5, 0.5]} zoom={1.15} dim={0.25} at={-6} /></Unfit>} />
    ),
  },
  {
    id: 'S04', kind: 'V', line: L('S04'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh', volume: 0.45}, {at: s(at('S04', 'Yet', -2)), name: 'tick'}, {at: s(at('S04', '*31', -2)), name: 'tick'}, {at: s(at('S04', 'were', -2)), name: 'impact', volume: 0.5}],
    render: () => (
      <><Background />
        <StoreDots shrinkAt={at('S04', 'last', -2)} shutAt={at('S04', 'were', -2)} />
        <Src text="Store counts: C-Store Dive (Dec 2025); Seven & i (30 Sep 2026)" top={1290} /></>
    ),
  },
  {
    id: 'S05', kind: 'V', line: L('S05'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh-soft', volume: 0.45}, {at: s(at('S05', '*No', -2)), name: 'stamp', volume: 0.5}],
    render: () => (
      <><Background />
        <PunchIn at={Math.min(70, at('S05', '*No', -4))} scale={1.08} origin="50% 45%">
          <QuoteCard quote="We confirm that our Master Franchisee, Reliance, which operates 7-Eleven stores in Mumbai and Pune, closed all 31 stores as of 30 September 2026."
            name="Seven & i Holdings" role="spokesperson, 6 Oct 2026" highlight="closed all 31 stores"
            source="Retail Insight Network, 6 Oct 2026" delay={-30} />
        </PunchIn>
        <Stamp text="NO REASON GIVEN" at={at('S05', '*No', -3)} size={64} rotate={-4} style={{top: 225, left: 200}} /></>
    ),
  },
  {
    id: 'S06', kind: 'A', line: L('S06'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh-soft', volume: 0.4}, {at: s(at('S06', "*wasn't", -2)), name: 'impact', volume: 0.45}],
    render: (d) => <ARoll dur={d} framing="CU" punch={1.12}><Emphasis text="NOT THE FIRST" top={260} color="bad" delay={Math.max(2, at('S06', "*wasn't", -3))} /></ARoll>,
  },
  {
    id: 'S07', kind: 'V', line: L('S07'), transition: 'zoom',
    sfx: [{at: 0, name: 'whoosh', volume: 0.5}, {at: s(at('S07', '*Zero', -2)), name: 'impact', volume: 0.5}, {at: s(S07_SWAP), name: 'whoosh-soft', volume: 0.45}],
    render: () => (
      <SwapAt at={S07_SWAP}
        a={<><Background tint="bad" />
          <HeroNumber value="0" at={-8} color="bad" kicker="FUTURE GROUP · 7-ELEVEN STORES OPENED" />
          <ZeroTimeline top={1000} />
          <Src text="Future Retail BSE filing, Oct 2021" top={1272} /></>}
        b={<><Background />
          <HeadlineZoom outlet="Business Today" date="5 Oct 2021" headline="Future Retail terminates agreement for 7-Eleven stores in India"
            highlight="terminates agreement" dek="Missed its store-opening target and could not pay franchise fees (BSE filing)" at={8} /></>} />
    ),
  },
  {
    id: 'S08', kind: 'S', line: L('S08'), transition: 'cut',
    sfx: [{at: s(at('S08', '*Big-city', -2)), name: 'pop'}, {at: s(at('S08', '*staff', -2)), name: 'pop'}, {at: s(at('S08', '*licence', -2)), name: 'pop'}, {at: s(at('S08', '*break', -2)), name: 'impact', volume: 0.4}],
    render: (d) => (
      <Split dur={d} framing="MCU" top={<><Background />
        {/* Auto-fix 2: per-store maths (sales vs stacked costs) instead of a text list */}
        <CostBars segAt={[-6, at('S08', '*staff', -3), at('S08', '*licence', -3)]} lossAt={at('S08', 'Each', -3)} /></>} />
    ),
  },
  {
    id: 'S09', kind: 'V', line: L('S09'), transition: 'cut',
    // Auto-fix 1: three full-frame beats (headline → kirana photo → Blinkit photo), ending on the 'stuck in the middle' bar.
    sfx: [{at: 0, name: 'whoosh', volume: 0.45}, {at: s(S09_KIRANA), name: 'whoosh-soft', volume: 0.45}, {at: s(S09_QC), name: 'whoosh', volume: 0.45}, {at: s(S09_BAR), name: 'stamp', volume: 0.45}],
    render: () => (
      <SwapAt at={S09_KIRANA}
        a={<><Background /><SqueezeHeadline /></>}
        b={<SwapAt at={S09_QC}
          a={<Unfit><PhotoStage src="photos/kirana-store.jpg" credit="Representative kirana · Billjones94 / Wikimedia Commons, CC BY-SA 4.0"
            kicker="SIDE 1 · YOUR KIRANA" title="No brand fee" color="good" focus={[0.5, 0.5]} zoom={1.15} dim={0.2} at={-6} /></Unfit>}
          b={<><Unfit><PhotoStage src="photos/blinkit-bike.jpg" credit="Blinkit bike · Syced / Wikimedia Commons, CC0"
            kicker="SIDE 2 · BLINKIT · INSTAMART" title="10-min delivery" color="bad" focus={[0.5, 0.55]} zoom={1.15} dim={0.2} at={-6} /></Unfit>
            <MiddleBar at={S09_BAR} /></>} />} />
    ),
  },
  {
    id: 'S10', kind: 'S', line: L('S10'), transition: 'cut',
    sfx: [{at: s(at('S10', '*Lawson', -2)), name: 'whoosh-soft', volume: 0.4}, {at: s(at('S10', '*2027', -2)), name: 'ding', volume: 0.4}],
    render: (d) => (
      <Split dur={d} framing="MCU" top={<><Background />
        <WatchCards title="NEXT TO TRY · WATCH" items={[
          {date: 'Still', label: 'Seven & i', sub: '"aspiration to serve India remains"', at: -6},
          {date: '2027', label: 'Lawson, Mumbai', sub: 'first 5 stores · ~100 by 2030 (plan)', at: at('S10', '*Lawson', -3), hot: true},
        ]} />
        <PhotoSlide src="photos/lawson-store.jpg" at={at('S10', '*Lawson', 4)} top={690} height={200} label="A Lawson store, Japan" /></>} />
    ),
  },
  {
    id: 'S11', kind: 'A', line: L('S11'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh-soft', volume: 0.4}, {at: s(at('S11', '*corner', -2)), name: 'pop'}],
    render: (d) => <ARoll dur={d} framing="MCU"><Stamp text="YOUR CORNER SHOP?" at={Math.max(2, at('S11', '*corner', -4))} size={60} rotate={-4} style={{top: 250, left: 150}} /></ARoll>,
  },
];

export const {Component: Reel026, frames: REEL026_FRAMES, scenes: REEL026_SCENES} = buildReel(scenes, {
  theme: 'paper',
  timing: 'spoken',
  voice: {dir: 'vo/reel-026', manifest, pad},
  fit, // auto-fit per graphic scene, written by reel:build
  lead: 6, // visuals start 0.2 s ahead of each cut: no empty entrance frames
  music: {src: 'music/serious.m4a', volume: 0.3},
});
