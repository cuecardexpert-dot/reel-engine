import React from 'react';
import manifest from '../../assets/vo/reel-025/manifest.json';
import {ARoll} from '../../templates/ARoll';
import {Background} from '../../templates/Background';
import {HeadlineZoom} from '../../templates/HeadlineZoom';
import {HeroNumber} from '../../templates/HeroNumber';
import {Emphasis} from '../../templates/Overlays';
import {PhotoStage} from '../../templates/PhotoStage';
import {buildReel, type Scene} from '../../templates/ReelBuilder';
import {Split} from '../../templates/Split';
import {StatPair} from '../../templates/StatPair';
import {VersusSplit} from '../../templates/VersusSplit';
import {voiceKit} from '../../templates/reelKit';
import {FuelJump, FxFlow, LossBridge, LossStreak, PhotoSlide, PunchIn, QuestionBar, QuoteStrip, RecoveredBar, Src, Stamp, Switch, WatchCards} from './Overlays';
import fit from './fit.json';
import lines from './lines.json';

// IndiGo earns 34% more per km from you. Why is it still losing?
// indian-business · story · face: me (placeholders) · english af_heart 1.1× · theme newsprint · music news.
// Words live in lines.json; scene lengths come from the voice. Sources: see notes.md.
const {L, at, s, pad} = voiceKit(lines, manifest, 0.25);

// v2: the loss stamp lands at ~1.8 s (or on "losing" if that comes sooner).
const S01_LOSS = Math.min(54, at('S01', 'losing', -3));
// v2: S11 switches from the 60% bar to the watch list on "more (hikes)".
const S11_WATCH = at('S11', 'more', -3);

const PLANE_CREDIT = 'IndiGo A320neo, Mumbai · Photo: Timothy A. Gonsalves / Wikimedia Commons, CC BY-SA 4.0';

const scenes: Scene[] = [
  {
    // Hook (v2): +34% + plane on frame 0; at ~1.8 s push in + red '₹1,879 Cr LOSS?' stamp on the plane; question bar on "Why".
    id: 'S01', kind: 'V', line: L('S01'),
    sfx: [{at: 0.05, name: 'impact', volume: 0.45}, {at: s(S01_LOSS), name: 'stamp', volume: 0.5}, {at: s(at('S01', 'Why', -2)), name: 'pop', volume: 0.45}],
    render: () => (
      <><Background tint="bad" />
        {/* v2 fix: only the number punches in (upward origin); the plane + stamp stay outside the zoom so they never cover "34%". */}
        <PunchIn at={S01_LOSS - 4} scale={1.05} origin="50% 30%">
          <HeroNumber value="34%" at={-8} color="accent" logo="IndiGo" kicker="IndiGo earns more per km from you" />
        </PunchIn>
        <PhotoSlide src="photos/indigo-a320neo.jpg" at={-10} top={1000} height={170} label="IndiGo A320neo" />
        <Stamp text="₹1,879 Cr LOSS?" at={S01_LOSS} size={76} rotate={-4} color="bad" style={{top: 1030, left: 180}} />
        <QuestionBar text="So why is it LOSING?" at={Math.max(S01_LOSS + 8, at('S01', 'Why', -3))} top={1182} />
        <Src text="Yield per passenger-km, Jul–Sep 2026 vs 2025 (PTI)" top={1272} /></>
    ),
  },
  {
    id: 'S02', kind: 'V', line: L('S02'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh', volume: 0.45}, {at: s(at('S02', '*₹1,879', -2)), name: 'impact', volume: 0.45}, {at: s(at('S02', '*Third', -2)), name: 'stamp', volume: 0.45}],
    render: () => (
      <><Background tint="bad" />
        <Switch at={at('S02', 'July', -3)}
          before={<VersusSplit kicker="IndiGo · Jul–Sep 2026" vsAt={-6}
            left={{name: 'Revenue', value: '+26%', label: '₹23,364 Cr', color: 'good', at: -6}}
            right={{name: 'Net loss', value: '₹1,879 Cr', label: 'one quarter', color: 'bad', at: -6}}
            winner="right" winnerAt={at('S02', '*₹1,879', -2)} />}
          after={<LossStreak at={-8} quarters={[
            {label: 'Jan–Mar 2026', sub: 'Q4 FY26'},
            {label: 'Apr–Jun 2026', sub: 'Q1 FY27'},
            {label: 'Jul–Sep 2026', sub: 'Q2 FY27 · revenue +26%', value: '₹1,879 Cr'},
          ]} />} />
        <Stamp text="3RD LOSS IN A ROW" at={at('S02', '*Third', -3)} size={64} rotate={-4} style={{top: 1000, left: 190}} />
        <Src text="IndiGo quarterly results (PTI, 29 Oct 2026)" top={1290} /></>
    ),
  },
  {
    id: 'S03', kind: 'A', line: L('S03'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh-soft', volume: 0.4}, {at: s(at('S03', '*eating', -2)), name: 'pop'}],
    render: (d) => <ARoll dur={d} framing="MCU"><Emphasis text="WHAT'S EATING IT?" top={250} size={64} delay={Math.max(2, at('S03', '*eating', -4))} /></ARoll>,
  },
  {
    // The hook's 34%, proved: ₹4.69 → ₹6.30 per passenger-km. Split: face below, the two numbers above.
    id: 'S04', kind: 'S', line: L('S04'), transition: 'cut',
    sfx: [{at: s(at('S04', '*₹6.30', -2)), name: 'ding', volume: 0.4}],
    render: (d) => (
      <Split dur={d} framing="MCU" top={<><Background />
        <StatPair
          top={{kicker: 'Last year · per passenger-km', value: '₹4.69', color: 'muted', at: -6}}
          bottom={{kicker: 'Now · Jul–Sep 2026', value: '₹6.30', sub: '+34%', color: 'accent', trend: 'up', at: Math.max(0, at('S04', '*₹6.30', -4))}} /></>} />
    ),
  },
  {
    // Proof: the real Outlook Business headline, marker sweeps "No Choice" on the word.
    id: 'S05', kind: 'V', line: L('S05'), transition: 'cut', pip: 'br',
    sfx: [{at: 0, name: 'whoosh-soft', volume: 0.45}, {at: s(at('S05', "*'no", -2)), name: 'tick'}],
    render: () => (
      // v2: second beat ~2.5 s, push in to the verbatim quote.
      <PunchIn at={Math.min(78, at('S05', 'raise', -4))} scale={1.16} origin="40% 68%">
        <HeadlineZoom outlet="Outlook Business" date="29 Oct 2026" section="Corporate"
          headline="'No Choice But To Raise Fares': IndiGo CEO On Soaring Fuel Costs"
          highlight="No Choice But To Raise Fares" dek="CEO Willie Walsh, at the Q2 FY27 results briefing"
          at={Math.max(6, at('S05', "*'no", -4))} />
        <QuoteStrip top={880} right={230} at={Math.max(10, at('S05', '*Willie', -4))}
          quote="We have no choice but to look to increase fares…" who="Willie Walsh, CEO, IndiGo" src="PTI via The Week, 29 Oct 2026" />
      </PunchIn>
    ),
  },
  {
    id: 'S06', kind: 'V', line: L('S06'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh', volume: 0.45}, {at: s(at('S06', '*67%', -2)), name: 'stamp', volume: 0.45}, {at: s(at('S06', '*₹10,000', -2)), name: 'impact', volume: 0.4}],
    render: () => (
      <><PhotoStage src="photos/aircraft-refuelling.jpg" credit="Representative: a jet being refuelled (UK) · Photo: Tim Sheerman-Chase / Wikimedia Commons, CC BY 2.0"
          kicker="Suspect 1" title="Fuel" color="bad" focus={[0.5, 0.45]} zoom={1.2} at={-12} />
        {/* v2: ₹9,967 Cr counts up from last year's level, then the +67% bar pair lands (~3 s). Year-ago ≈ 9,966.8 / 1.672. */}
        <FuelJump top={300} from={5961} to={9967} barAt={Math.min(90, at('S06', '*67%', -3))} pct="+67%"
          prevLabel="Jul–Sep 2025" prev="~₹5,960 Cr" nowLabel="Jul–Sep 2026" now="₹9,967 Cr" /></>
    ),
  },
  {
    id: 'S07', kind: 'A', line: L('S07'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh-soft', volume: 0.4}, {at: s(at('S07', '*isn', -2)), name: 'impact', volume: 0.45}],
    render: (d) => <ARoll dur={d} framing="CU" punch={1.12}><Emphasis text="NOT FUEL?" top={260} color="bad" delay={Math.max(2, at('S07', '*isn', -3))} /></ARoll>,
  },
  {
    // The twist on a graphic (presenter as a bubble): the loss with and without currency losses.
    id: 'S08', kind: 'V', line: L('S08'), transition: 'zoom',
    sfx: [{at: 0, name: 'whoosh', volume: 0.5}, {at: s(at('S08', '*rupee', -2)), name: 'stamp', volume: 0.5}, {at: s(at('S08', '*₹724', -2)), name: 'ding', volume: 0.4}],
    render: () => (
      <><Background tint="bad" />
        {/* v2: bars drawn at the cut; at ~3 s the ₹1,155 Cr gap (1,879 − 724) fills as a red ghost + bracket. */}
        <LossBridge title="INDIGO NET LOSS, ₹ CRORE · JUL–SEP" big={1879} small={724} bigLabel="Reported" smallLabel="Without rupee loss"
          gapLabel="₹1,155" gapSub="the rupee's cost" gapAt={Math.min(88, at('S08', '*₹724', -2))} />
        <Stamp text="IT'S THE RUPEE" at={at('S08', '*rupee', -3)} size={56} rotate={-6} style={{top: 720, left: 80}} />
        <Src text="Loss excl. forex, as reported (company results)" top={1290} /></>
    ),
  },
  {
    // Mechanism (v2, leases only): $ lease bill → weaker rupee → ₹1,155 Cr hit, a flow drawn over the real IndiGo plane.
    id: 'S09', kind: 'V', line: L('S09'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh-soft', volume: 0.45}, {at: s(at('S09', 'weaker', -2)), name: 'pop'}, {at: s(at('S09', '*₹1,155', -2)), name: 'impact', volume: 0.45}],
    render: () => (
      <><PhotoStage src="photos/indigo-a320neo.jpg" credit={PLANE_CREDIT}
          kicker="Paid out of your rupee fare" title="Leases in dollars" focus={[0.55, 0.5]} zoom={1.25} at={-12} />
        <FxFlow top={290} items={[
          {icon: '$', label: 'Plane lease bill', sub: 'fixed in US dollars', at: -6},
          {icon: '₹', label: 'Rupee weakens', sub: 'same lease, more rupees', at: Math.min(80, at('S09', 'weaker', -3))},
          {icon: '!', label: '₹1,155 Cr hit', sub: 'this quarter (1,879 − 724)', at: at('S09', '*₹1,155', -3), hot: true},
        ]} /></>
    ),
  },
  {
    // Ending (v2, S10 merged in): ~60% covered by fares → so more hikes → what to watch, dated, beside the face.
    id: 'S11', kind: 'S', line: L('S11'), transition: 'cut',
    sfx: [{at: s(at('S11', '*60%', -2)), name: 'tick'}, {at: s(at('S11', 'more', -2)), name: 'whoosh-soft', volume: 0.4}, {at: s(at('S11', '*December', -2)), name: 'ding', volume: 0.4}],
    render: (d) => (
      <Split dur={d} framing="MCU" top={<><Background />
        <Switch at={S11_WATCH}
          before={<RecoveredBar title="FUEL COST RISE COVERED BY FARES" pct={60} label="~60%" rest="40% not yet"
            note="CEO Willie Walsh's estimate, 29 Oct 2026" at={-6} />}
          after={<WatchCards title="SO MORE HIKES? WATCH" items={[
            {date: '1 Dec', label: 'Jet fuel price', sub: 'revised monthly by oil companies', at: -6},
            {date: 'Late Dec', label: 'Holiday fares', sub: 'Christmas–New Year rush', at: Math.max(-4, at('S11', '*December', -4) - S11_WATCH), hot: true},
            {date: 'Jan 2027', label: 'Q3 results', sub: 'date not yet announced', at: 2},
          ]} />} /></>} />
    ),
  },
];

export const {Component: Reel025, frames: REEL025_FRAMES, scenes: REEL025_SCENES} = buildReel(scenes, {
  theme: 'newsprint',
  timing: 'spoken',
  voice: {dir: 'vo/reel-025', manifest, pad},
  fit, // auto-fit per graphic scene, written by reel:build
  lead: 6, // visuals start 0.2 s ahead of each cut: no empty entrance frames
  music: {src: 'music/news.m4a', volume: 0.3},
});
