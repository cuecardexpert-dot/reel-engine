import React from 'react';
import {AbsoluteFill} from 'remotion';
import manifest from '../../assets/vo/reel-023/manifest.json';
import {ARoll} from '../../templates/ARoll';
import {Background} from '../../templates/Background';
import {Checklist} from '../../templates/Checklist';
import {NewsCard} from '../../templates/NewsCard';
import {Emphasis, LowerThird} from '../../templates/Overlays';
import {buildReel, type Scene} from '../../templates/ReelBuilder';
import {Split} from '../../templates/Split';
import {TagStack} from '../../templates/TagStack';
import {voiceKit} from '../../templates/reelKit';
import {Unfit} from '../../templates/fit';
import {ACHero, BringsCard, DealSteps, FanOut, HookHead, PunchIn, Src, StakeSplit, Switch} from './Overlays';
import fit from './fit.json';
import lines from './lines.json';

// Voltas and Atomberg's ₹200 crore bet on the part inside your AC
// indian-business · story · face: me (placeholders) · english af_heart 1.1× · theme newsprint · music uplift.
// Words live in lines.json; scene lengths come from the voice. Sources: see notes.md.
const {L, at, s, pad} = voiceKit(lines, manifest, 0.25);

const scenes: Scene[] = [
  {
    // Hook: AC cutaway with the glowing compressor, ₹200 Cr tag, both names and the question, all on frame 0.
    // Punch-in on the compressor + tag at ~1.5 s, "Why?" pops at ~2.5 s, reframe to a compressor close-up at ~3.5 s.
    id: 'S01', kind: 'V', line: L('S01'),
    sfx: [{at: 0.05, name: 'riser', volume: 0.4}, {at: 1.5, name: 'whoosh-soft', volume: 0.4}, {at: 2.5, name: 'pop'}, {at: 3.5, name: 'impact', volume: 0.45}],
    render: () => (
      <><Background tint="accent" />
        <Switch at={105}
          before={<PunchIn at={45} hold={30} scale={1.1} origin="70% 55%">
            <ACHero top={440} scale={0.78} tag={{text: '₹200 Cr', sub: 'Up to, from both sides', at: -10}} />
            <HookHead whyAt={75} /></PunchIn>}
          after={<AbsoluteFill style={{transform: 'scale(1.3)', transformOrigin: '72% 60%'}}>
            <ACHero top={300} scale={0.78} tag={{text: '₹200 Cr', at: -10}} /></AbsoluteFill>} />
        <Src text="Voltas filing to NSE / BSE, 19 Nov 2026 (as reported)" top={1330} /></>
    ),
  },
  {
    id: 'S02', kind: 'A', line: L('S02'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh-soft', volume: 0.4}],
    render: (d) => <ARoll dur={d} framing="MCU"><Emphasis text="AC GIANT + FAN COMPANY?" top={250} size={78} delay={Math.max(4, at('S02', 'why', -4))} /></ARoll>,
  },
  {
    id: 'S03', kind: 'V', line: L('S03'), transition: 'cut', pip: 'br',
    sfx: [{at: 0, name: 'whoosh', volume: 0.45}, {at: s(at('S03', '*19', -2)), name: 'stamp', volume: 0.45}],
    render: () => (
      <><Background /><Unfit><AbsoluteFill style={{transform: 'translateY(240px) scale(1.35)', transformOrigin: '50% 550px'}}><DealSteps novAt={at('S03', '*19', -4)} /></AbsoluteFill></Unfit>
        <Src text="Voltas exchange filings, 14 Aug & 19 Nov 2026 (via Upstox, Sahi)" top={1330} /></>
    ),
  },
  {
    id: 'S04', kind: 'V', line: L('S04'), transition: 'zoom',
    sfx: [{at: 0, name: 'whoosh-soft', volume: 0.45}, {at: s(at('S04', 'compressors')), name: 'pop'}, {at: s(at('S04', '*₹100', -2)), name: 'impact', volume: 0.45}],
    render: () => (
      <><Background /><StakeSplit moneyAt={at('S04', '*₹100', -4)} />
        <Src text="JV agreement, 19 Nov 2026 (as reported by Sahi, Business Upturn)" top={1330} /></>
    ),
  },
  {
    id: 'S05', kind: 'A', line: L('S05'), transition: 'cut',
    sfx: [{at: s(at('S05', '*Not', -2)), name: 'stamp', volume: 0.5}],
    render: (d) => <ARoll dur={d} framing="CU" punch={1.12}><Emphasis text="NOT QUITE." top={260} color="bad" delay={2} /></ARoll>,
  },
  {
    id: 'S06', kind: 'V', line: L('S06'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh-soft', volume: 0.45}, {at: s(at('S06', '*Voltas', -2)), name: 'stamp', volume: 0.5}],
    render: () => (
      <><Background tint="bad" /><Unfit><AbsoluteFill style={{transform: 'translateY(140px) scale(1.06)', transformOrigin: '50% 50%'}}>
        <NewsCard source="Multibagg (on Voltas's 19 Nov filing)" date="Nov 2026" tag="Markets"
          headline="Voltas gains board control in 50:50 compressor joint venture"
          highlight="board control" delay={0} />
        <TagStack top={1060} color="bad" tags={[
          {text: 'Board control → a Voltas subsidiary', at: at('S06', '*Voltas', -2)},
        ]} /></AbsoluteFill></Unfit></>
    ),
  },
  {
    // One short return to the hero (~3 s): now the refrigerant flows and cold air leaves the indoor unit.
    id: 'S07', kind: 'V', line: L('S07'), transition: 'cut',
    sfx: [{at: 0, name: 'whoosh-soft', volume: 0.4}, {at: s(at('S07', '*cools', -2)), name: 'ding', volume: 0.4}],
    render: () => (
      <><Background tint="blue" />
        <div style={{position: 'absolute', top: 190, left: 60, right: 60, textAlign: 'center', fontFamily: 'inherit'}}>
          <Emphasis text="THE HEART OF YOUR AC" top={0} size={70} delay={0} />
        </div>
        <ACHero top={360} scale={0.84} flowAt={Math.max(0, at('S07', 'part', -4))}
          chips={[{text: 'Pumps the refrigerant', at: Math.max(0, at('S07', 'part', -2)), x: 90, y: 470}, {text: '→ cold air in your room', at: at('S07', '*cools', -2), x: 140, y: 395}]} />
        </>
    ),
  },
  {
    id: 'S08', kind: 'S', line: L('S08'), transition: 'cut',
    sfx: [{at: s(at('S08', '*technology', -2)), name: 'pop'}, {at: s(at('S08', '*demand', -2)), name: 'pop'}],
    render: (d) => (
      <Split dur={d} framing="MS" top={<><Background /><BringsCard techAt={at('S08', '*technology', -3)} demandAt={at('S08', '*demand', -3)} sumAt={at('S08', 'anchor', -3)} /></>} />
    ),
  },
  {
    id: 'S09', kind: 'V', line: L('S09'), transition: 'whip',
    sfx: [{at: 0, name: 'whoosh', volume: 0.5}, {at: s(at('S09', '*rival', -2)), name: 'impact', volume: 0.5}],
    render: () => (
      <><Background tint="bad" /><FanOut rivalAt={at('S09', '*rival', -3)} />
        <Src text="Voltas JV terms, as reported (Sahi, Nov 2026)" top={1330} /></>
    ),
  },
  {
    id: 'S10', kind: 'A', line: L('S10'), transition: 'cut',
    sfx: [{at: s(at('S10', 'makes', -2)), name: 'whoosh-soft', volume: 0.4}],
    render: (d) => <ARoll dur={d} framing="MCU" punch={1.06}><Emphasis text="WHO MAKES IT?" top={250} delay={4} /></ARoll>,
  },
  {
    id: 'S11', kind: 'V', line: L('S11'), transition: 'cut', pip: 'br',
    sfx: [{at: s(at('S11', '*nothing', -2)), name: 'tick'}, {at: s(at('S11', '*hasn\'t', -2)), name: 'tick'}],
    render: () => (
      <><Background /><Unfit><AbsoluteFill style={{transform: 'translateY(270px) scale(1.3)', transformOrigin: '50% 500px'}}><Checklist title="Where it stands · 22 Nov 2026" items={[
        {label: 'Final JV agreement signed', ok: true, at: -6},
        {label: 'Compressor plant built', ok: false, pending: true, at: -4},
        {label: 'Deal closed', ok: false, pending: true, at: -2},
      ]} /></AbsoluteFill></Unfit>
        <Src text="Closing depends on conditions precedent (Voltas filing, as reported)" top={1330} /></>
    ),
  },
  {
    id: 'S12', kind: 'A', line: L('S12'), transition: 'cut',
    sfx: [{at: s(at('S12', '*who', -2)), name: 'ding', volume: 0.4}],
    render: (d) => <ARoll dur={d} framing="MCU" punch={1.1}><LowerThird title="Next AC you buy:" sub="check who made the compressor" top={1080} delay={Math.max(4, at('S12', '*who', -4))} /></ARoll>,
  },
];

export const {Component: Reel023, frames: REEL023_FRAMES, scenes: REEL023_SCENES} = buildReel(scenes, {
  theme: 'newsprint',
  timing: 'spoken',
  voice: {dir: 'vo/reel-023', manifest, pad},
  fit, // auto-fit per graphic scene, written by reel:build
  lead: 6, // visuals start 0.2 s ahead of each cut: no empty entrance frames
  music: {src: 'music/uplift.m4a', volume: 0.3},
});
