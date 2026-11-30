import React from 'react';
import {ARoll} from '../../templates/ARoll';
import {Background} from '../../templates/Background';
import {BigNumber} from '../../templates/BigNumber';
import {Checklist} from '../../templates/Checklist';
import {HeadlineCard} from '../../templates/HeadlineCard';
import {CtaPill, Emphasis, LowerThird} from '../../templates/Overlays';
import {Pillars} from '../../templates/Pillars';
import {ProductionLine} from '../../templates/ProductionLine';
import {buildReel, type Scene} from '../../templates/ReelBuilder';
import {Split} from '../../templates/Split';
import {StatementCard} from '../../templates/StatementCard';
import {Timeline, type TimelineItem} from '../../templates/Timeline';

// Scene list mirrors scene-plan.md. A-roll scenes have no `src` yet (V0 animatic).

const timeline = (shift: number): TimelineItem[] => [
  {date: 'JULY', title: '~11 eye-care brands recalled', sub: 'Voluntary recall', at: 10 - shift},
  {date: 'THEN', title: '332 batches under question', sub: 'Regulators seek details', at: 100 - shift},
  {date: 'AUGUST', title: 'Show-cause notice', sub: "Regulators not satisfied with response", at: 195 - shift},
  {date: 'NOW', title: 'All eye-care production halted', sub: 'Until regulators accept corrective action', at: 300 - shift, color: 'bad'},
];

const scenes: Scene[] = [
  {
    id: 'S01', kind: 'A', dur: 3.5, line: 'Sun Pharma. India ki *sabse badi* drug company.',
    render: (d) => <ARoll dur={d}><LowerThird logo="Sun Pharmaceutical" title="Sun Pharma" sub="India's largest drugmaker" delay={6} /></ARoll>,
  },
  {
    id: 'S02', kind: 'V', dur: 4.5, pip: 'tr', sfx: [{at: 0.9, name: 'whoosh-soft'}], line: 'Ab regulators ne iske Assam plant ka *poora eye-care production* rok diya hai.',
    render: () => (
      <><Background tint={'bad'} /><HeadlineCard kicker="Pharma · Regulation" headline="Regulators halt all eye-care production at Sun Pharma's Assam plant" highlight="all eye-care production" meta="Assam facility" source="Source: Reuters" logo="Sun Pharmaceutical" /></>
    ),
  },
  {
    id: 'S03', kind: 'S', dur: 3, line: 'Ek medicine nahi. *Poora production.*', sfx: [{at: 1.6, name: 'stamp'}],
    render: (d) => <Split dur={d} framing="MCU · punch-in 112%" top={<ProductionLine kicker="Assam plant · eye-care line" stopAt={14} decel={30} stampAt={48} />} />,
  },
  {
    id: 'S04', kind: 'A', dur: 2, line: 'Ye hua kaise? Timeline dekho.',
    render: (d) => <ARoll dur={d} />,
  },
  {
    id: 'S05', kind: 'V', dur: 6.5, pip: 'br', sfx: [{at: 0.33, name: 'pop'}, {at: 3.33, name: 'pop'}], line: 'July mein *11 eye-care brands* recall hue. Phir regulators ne *332 batches* ki details maangi.',
    render: () => <><Background /><Timeline title="How it escalated" items={timeline(0)} /></>,
  },
  {
    id: 'S06', kind: 'V', dur: 5.5, pip: 'br', sfx: [{at: 0.33, name: 'pop'}, {at: 3.6, name: 'riser', volume: 0.35}, {at: 3.83, name: 'impact'}], line: 'August mein *show-cause notice* aaya. Regulators response se satisfied nahi the. Aur ab, *production band.*',
    render: () => <><Background tint={'bad'} /><Timeline title="How it escalated" items={timeline(185)} /></>,
  },
  {
    id: 'S07', kind: 'S', dur: 6, line: 'Ek baat clear rakho: ye abhi *clear nahi hai* ki saare 332 batches contaminated the, ya kisi patient ko harm hua.',
    render: (d) => (
      <Split dur={d} top={<StatementCard initials="?" speaker="What we don't know yet" context="per Reuters" statement="*Unclear* whether all 332 batches were contaminated, or whether patients were harmed." />} />
    ),
  },
  {
    id: 'S08', kind: 'V', dur: 6, pip: 'br', line: 'Sun Pharma ka kehna hai ki usne khud manufacturing pause ki, *remedial measures* liye, aur *compliance report* submit ki.',
    render: () => (
      <><Background tint={'blue'} /><StatementCard initials="SUN" speaker="Sun Pharma's side" context="company statement, per Reuters" statement="Voluntarily paused manufacturing, took *remedial measures*, and submitted a *compliance report*." /></>
    ),
  },
  {
    id: 'S09', kind: 'A', dur: 2.5, line: 'Par asli lesson yahan hai.',
    render: (d) => <ARoll dur={d} punch={1.08} />,
  },
  {
    id: 'S10', kind: 'V', dur: 6, sfx: [{at: 0.33, name: 'tick'}, {at: 0.93, name: 'tick'}, {at: 1.53, name: 'tick'}, {at: 2.2, name: 'tick'}, {at: 3.93, name: 'error'}], line: 'Formula hai. Brand hai. Demand hai. Factory bhi hai. Lekin regulator ko *quality system* pe trust nahi,',
    render: () => (
      <><Background /><Checklist title="What the plant still has" items={[
        {label: 'Formula', ok: true, at: 4},
        {label: 'Brand', ok: true, at: 22},
        {label: 'Demand', ok: true, at: 40},
        {label: 'Factory', ok: true, at: 60},
        {label: 'Regulatory trust', ok: false, at: 112},
      ]} /></>
    ),
  },
  {
    id: 'S11', kind: 'S', dur: 3, sfx: [{at: 0.1, name: 'whoosh-soft'}, {at: 1.33, name: 'impact', volume: 0.6}], line: 'toh commercial capacity effectively *zero.*',
    render: (d) => <Split dur={d} top={<BigNumber from={100} to={0} suffix="%" color={'bad'} kicker="Sellable eye-care output" sub="Assam plant, until the fix is accepted" countFrames={36} />} />,
  },
  {
    id: 'S12', kind: 'A', dur: 4, line: 'Aur ye wahi plant hai jise Sun ek bada *sterile manufacturing hub* banana chahta tha.',
    render: (d) => <ARoll dur={d}><LowerThird title="The plan for this plant" sub="One of Sun's larger sterile-manufacturing hubs" delay={30} /></ARoll>,
  },
  {
    id: 'S13', kind: 'A', dur: 2.5, sfx: [{at: 0.8, name: 'pop'}], line: 'Toh pharma mein *asli product* kya hai?',
    render: (d) => <ARoll dur={d} punch={1.12}><Emphasis text="ASLI PRODUCT?" delay={24} size={130} /></ARoll>,
  },
  {
    id: 'S14', kind: 'V', dur: 5, pip: 'br', sfx: [{at: 0.27, name: 'whoosh-soft'}, {at: 1.67, name: 'pop'}, {at: 2.5, name: 'pop'}, {at: 3.33, name: 'pop'}], line: 'Sirf medicine nahi. Ek *trusted manufacturing process.*',
    render: () => (
      <><Background tint={'good'} /><Pillars lead="In pharma, the product isn't only" struck="the medicine" strikeAt={8}
        items={[{title: 'Quality system', icon: 'shield', at: 50}, {title: 'Trusted process', icon: 'market', at: 75}, {title: 'Regulatory trust', icon: 'export', at: 100}]} /></>
    ),
  },
  {
    id: 'S15', kind: 'A', dur: 4.5, sfx: [{at: 2.0, name: 'stamp', volume: 0.6}], line: 'Factory medicine bana sakti hai, par *regulatory trust* ke bina bech nahi sakti.',
    render: (d) => <ARoll dur={d}><Emphasis text="TRUST = CAPACITY" delay={60} size={110} /></ARoll>,
  },
  {
    id: 'S16', kind: 'A', dur: 3, sfx: [{at: 1.0, name: 'ding'}], line: 'Aise hi business breakdowns ke liye *follow* karo.',
    render: (d) => <ARoll dur={d}><CtaPill text="Follow for business breakdowns" delay={30} /></ARoll>,
  },
];

export const {Component: Reel002, frames: REEL002_FRAMES, scenes: REEL002_SCENES} = buildReel(scenes, {theme: 'paper'});
