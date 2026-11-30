import React from 'react';
import manifestEn from '../../assets/vo/reel-004/manifest.json';
import manifestHi from '../../assets/vo/reel-004-hi/manifest.json';
import {ARoll} from '../../templates/ARoll';
import {Background} from '../../templates/Background';
import {BeforeAfter} from '../../templates/BeforeAfter';
import {BigNumber} from '../../templates/BigNumber';
import {BreakdownBar} from '../../templates/BreakdownBar';
import {wordAt} from '../../templates/Captions';
import {Checklist} from '../../templates/Checklist';
import {HeadlineCard} from '../../templates/HeadlineCard';
import {NotEqual} from '../../templates/NotEqual';
import {CtaPill, Emphasis} from '../../templates/Overlays';
import {ProcessFlow} from '../../templates/ProcessFlow';
import {buildReel, type Scene} from '../../templates/ReelBuilder';
import {Split} from '../../templates/Split';
import {TagStack} from '../../templates/TagStack';
import {UndergroundGas} from '../../templates/UndergroundGas';
import {sec} from '../../templates/theme';
import linesEn from './lines-en.json';
import linesHi from './lines.json';

// Scene list mirrors scene-plan.md. Words live in lines.json (Hinglish, main) and lines-en.json (English);
// scene lengths come from each language's generated voiceover. A-roll has no `src` yet.

const PAD = 0.45;
type Lines = Record<string, {line: string}>;
type Lang = {lines: Lines; manifest: Record<string, unknown>; voDir: string; cue: Record<string, string>; whyCoal: string};

// The spoken word each animation beat waits for, per language.
const EN: Lang = {
  lines: linesEn.lines, manifest: manifestEn, voDir: 'vo/reel-004', whyCoal: 'WHY COAL?',
  cue: {s01pipe: 'without', s06pipe: 'flows', s09cond: 'only', s12gas: 'Gas', s12less: 'replace', s15: "aren't", s17: 'Follow'},
};
const HI: Lang = {
  lines: linesHi.lines, manifest: manifestHi, voDir: 'vo/reel-004-hi', whyCoal: 'COAL KYUN?',
  cue: {s01pipe: 'badalna', s06pipe: 'upar', s09cond: 'tabhi', s12gas: 'Desi', s12less: 'imports', s15: 'hamesha', s17: 'follow'},
};

const makeReel = (lang: Lang) => {
  const L = (id: string) => lang.lines[id].line;
  const F = (id: string) => sec((lang.manifest[id] as number) + PAD);
  // Frame (scene-local) where a word is spoken, so beats land on the voice.
  const at = (id: string, word: string, offset = 0) => wordAt(L(id), F(id), word, offset);
  const c = lang.cue;
  const s = (frames: number) => frames / 30;

  const scenes: Scene[] = [
    {
      id: 'S01', kind: 'V', line: L('S01'),
      sfx: [{at: 0.1, name: 'riser', volume: 0.3}, {at: s(at('S01', 'gas')), name: 'impact', volume: 0.5}],
      render: () => <><Background tint="#FF8A3D" /><UndergroundGas steps={{drill: 4, inject: 22, react: 36, gas: at('S01', 'gas'), pipe: at('S01', c.s01pipe)}} /></>,
    },
    {
      id: 'S02', kind: 'S', line: L('S02'), sfx: [{at: s(at('S02', '₹43')), name: 'tick'}],
      render: (d) => <Split dur={d} top={<BigNumber to={43000} prefix="₹" suffix=" Cr" kicker="Reliance · coal-to-gas" sub="proposed project" delay={at('S02', '₹43', -6)} countFrames={40} />} />,
    },
    {
      id: 'S03', kind: 'V', pip: 'tr', line: L('S03'), sfx: [{at: 0.8, name: 'whoosh-soft'}],
      render: () => (
        <><Background /><HeadlineCard kicker="Energy · Andhra Pradesh" headline="Reliance plans ₹43,000-crore coal-to-gas project in Andhra Pradesh" highlight="coal-to-gas" meta="Draft MoU · Nov 12, 2026" source="Source: Reuters" logo="Reliance Industries" /></>
      ),
    },
    {
      id: 'S04', kind: 'A', line: L('S04'), sfx: [{at: s(at('S04', 'twist')), name: 'pop'}],
      render: (d) => <ARoll dur={d} punch={1.12}><Emphasis text="THE TWIST" delay={at('S04', 'twist', -4)} /></ARoll>,
    },
    {
      id: 'S05', kind: 'V', pip: 'br', line: L('S05'), sfx: [{at: s(at('S05', 'Reliance')), name: 'whoosh-soft'}],
      render: () => (
        <><Background /><BeforeAfter switchAt={at('S05', 'Reliance')}
          before={{label: 'THE USUAL WAY', title: 'Mine it, burn it', items: ['Dig it up', 'Transport it', 'Burn it']}}
          after={{label: "RELIANCE'S PLAN", title: 'Gasify it underground', items: ['Coal stays in place', 'Pipe the gas out']}} /></>
      ),
    },
    {
      id: 'S06', kind: 'V', line: L('S06'),
      sfx: [{at: s(at('S06', 'Wells')), name: 'tick'}, {at: s(at('S06', 'Oxygen')), name: 'tick'}, {at: s(at('S06', 'controlled')), name: 'whoosh-soft'}, {at: s(at('S06', c.s06pipe)), name: 'ding', volume: 0.35}],
      render: () => (
        <><Background tint="#FF8A3D" /><UndergroundGas steps={{drill: at('S06', 'Wells'), inject: at('S06', 'Oxygen'), react: at('S06', 'controlled'), gas: at('S06', 'gas'), pipe: at('S06', c.s06pipe)}} /></>
      ),
    },
    {
      id: 'S07', kind: 'A', line: L('S07'),
      render: (d) => <ARoll dur={d} />,
    },
    {
      id: 'S08', kind: 'V', line: L('S08'), sfx: [{at: s(at('S08', '₹3,000')), name: 'pop'}],
      render: () => (
        <><Background /><BreakdownBar title="Where the money goes" total="₹43,000 Cr" segments={[
          {label: 'Phase 1 · Exploration & pilots', value: 3000, display: '₹3,000 Cr', sub: 'Geological studies, pilot trials', at: at('S08', '₹3,000')},
          {label: 'Phase 2 · Expansion', value: 40000, display: '₹40,000 Cr', sub: 'Comes later', color: 'muted', at: 9999},
        ]} /></>
      ),
    },
    {
      id: 'S09', kind: 'V', line: L('S09'), sfx: [{at: s(at('S09', '₹40,000')), name: 'pop'}, {at: s(at('S09', c.s09cond)), name: 'stamp', volume: 0.6}],
      render: () => (
        <><Background tint="bad" /><BreakdownBar title="Where the money goes" total="₹43,000 Cr" segments={[
          {label: 'Phase 1 · Exploration & pilots', value: 3000, display: '₹3,000 Cr', sub: 'Geological studies, pilot trials', at: -100},
          {label: 'Phase 2 · Expansion', value: 40000, display: '₹40,000 Cr', sub: 'Only after successful trials + approvals', color: 'blue', at: at('S09', '₹40,000'), conditionalAt: at('S09', c.s09cond)},
        ]} /></>
      ),
    },
    {
      id: 'S10', kind: 'S', line: L('S10'), sfx: [{at: 0.45, name: 'tick'}, {at: 1.2, name: 'tick'}],
      render: (d) => (
        <Split dur={d} top={<Checklist title="Before the ₹40,000 Cr" items={[{label: 'Pilot trials succeed', ok: false, pending: true, at: 8}, {label: 'Regulatory approvals', ok: false, pending: true, at: 30}]} />} />
      ),
    },
    {
      id: 'S11', kind: 'A', line: L('S11'), sfx: [{at: s(at('S11', 'coal')), name: 'pop'}],
      render: (d) => <ARoll dur={d} punch={1.12}><Emphasis text={lang.whyCoal} delay={at('S11', 'coal', -4)} /></ARoll>,
    },
    {
      id: 'S12', kind: 'S', line: L('S12'),
      sfx: [{at: s(at('S12', 'India')), name: 'tick'}, {at: s(at('S12', c.s12gas)), name: 'tick'}, {at: s(at('S12', c.s12less)), name: 'ding', volume: 0.35}],
      render: (d) => (
        <Split dur={d} top={<ProcessFlow title="The energy security bet" steps={['Domestic coal → gas', 'Fertiliser & chemicals', 'Fewer imports']} at={[at('S12', 'India'), at('S12', c.s12gas), at('S12', c.s12less)]} />} />
      ),
    },
    {
      id: 'S13', kind: 'A', line: L('S13'), sfx: [{at: s(at('S13', 'energy')), name: 'stamp', volume: 0.6}],
      render: (d) => <ARoll dur={d} punch={1.06}><Emphasis text="ENERGY SECURITY" delay={at('S13', 'energy', -4)} /></ARoll>,
    },
    {
      id: 'S14', kind: 'S', line: L('S14'),
      sfx: [{at: s(at('S14', 'carbon')), name: 'pop'}, {at: s(at('S14', 'groundwater')), name: 'pop'}, {at: s(at('S14', 'economics')), name: 'pop'}],
      render: (d) => (
        <Split dur={d} top={<TagStack title="The hard questions" color="bad" tags={[{text: 'Carbon emissions', at: at('S14', 'carbon')}, {text: 'Groundwater risk', at: at('S14', 'groundwater')}, {text: 'Unproven economics', at: at('S14', 'economics')}]} />} />
      ),
    },
    {
      id: 'S15', kind: 'V', line: L('S15'), sfx: [{at: s(at('S15', c.s15)), name: 'impact', volume: 0.6}],
      render: () => <><Background tint="good" /><NotEqual left="Energy security" right="Decarbonisation" leftTone="accent" rightTone="good" at={at('S15', c.s15)} note="Fewer imports can still mean more emissions." /></>,
    },
    {
      id: 'S16', kind: 'A', line: L('S16'), sfx: [{at: s(at('S16', 'commercially', -30)), name: 'riser', volume: 0.25}],
      render: (d) => <ARoll dur={d} punch={1.08}><Emphasis text="SUSTAINABLE?" delay={at('S16', 'commercially')} /></ARoll>,
    },
    {
      id: 'S17', kind: 'A', transition: 'cut', line: L('S17'), sfx: [{at: s(at('S17', c.s17)), name: 'ding'}],
      render: (d) => <ARoll dur={d}><CtaPill text="Follow for business breakdowns" delay={at('S17', c.s17)} /></ARoll>,
    },
  ];

  return buildReel(scenes, {
    theme: 'midnight',
    voice: {dir: lang.voDir, manifest: lang.manifest, pad: PAD},
    music: {src: 'music/night-pulse-90.wav', volume: 0.3},
  });
};

// Main version: Hinglish (Hindi voice). English kept as Reel004En.
export const {Component: Reel004, frames: REEL004_FRAMES, scenes: REEL004_SCENES} = makeReel(HI);
export const {Component: Reel004En, frames: REEL004EN_FRAMES, scenes: REEL004EN_SCENES} = makeReel(EN);
