import React from 'react';
import manifest from '../../assets/vo/reel-017/manifest.json';
import {Background} from '../../templates/Background';
import {BeforeAfter} from '../../templates/BeforeAfter';
import {DealDiagram} from '../../templates/DealDiagram';
import {DotGrid} from '../../templates/DotGrid';
import {MoneyCounter} from '../../templates/MoneyCounter';
import {Emphasis} from '../../templates/Overlays';
import {ProcessFlow} from '../../templates/ProcessFlow';
import {buildReel, type Scene} from '../../templates/ReelBuilder';
import {RegulatorOrder} from '../../templates/RegulatorOrder';
import {StatementCard} from '../../templates/StatementCard';
import {TagStack} from '../../templates/TagStack';
import {Timeline} from '../../templates/Timeline';
import {TugOfWar} from '../../templates/TugOfWar';
import {Fine, voiceKit} from '../../templates/reelKit';
import lines from './lines.json';

// Tata Sons IPO: RBI says list, Tata Trusts say no
// indian-business · story · faceless · hinglish hm_omega 1.25× · theme newsprint · music news.
// Sources: see notes.md (RBI UL list Aug 2026, Business Today / Outlook / Moneylife / Reuters-via-press, Sep–Nov 2026).
const {L, at, s, pad} = voiceKit(lines, manifest);

const STAKES = 'Stakes as reported (approx.): Tata Trusts ~66% · SP Group ~18.4%';

// Shared timeline (S06 → S09 continue it).
const tl = (a: {s22: number; s25: number; m24: number; s26: number}) => [
  {date: 'Sep 2022', title: 'Upper Layer list mein naam', sub: 'RBI scale-based framework', at: a.s22},
  {date: 'Mar 2024', title: 'Registration surrender ki arzi', sub: 'Karz chukane ke baad (debt-free)', at: a.m24},
  {date: '30 Sep 2025', title: 'Listing deadline', sub: 'Nikal gayi — Tata Sons unlisted', at: a.s25, color: 'bad'},
  {date: '11–12 Sep 2026', title: 'RBI: arzi reject', sub: 'Tata Sons Upper Layer NBFC hi rahegi', at: a.s26, color: 'bad'},
];

const scenes: Scene[] = [
  {
    id: 'S01', kind: 'V', line: L('S01'),
    sfx: [{at: 0.15, name: 'riser', volume: 0.4}, {at: s(at('S01', 'unlisted')), name: 'impact', volume: 0.5}],
    render: () => (
      <><Background /><DotGrid kicker="RBI · Upper Layer NBFCs · FY27" value="1 / 17" label="Sirf ek unlisted: Tata Sons" lit={[16]} total={17} cols={6} litAt={at('S01', 'unlisted', -4)} />
        <Fine text="RBI Upper Layer list, Aug 2026 (as reported by Business Standard, Business Today)" top={1240} /></>
    ),
  },
  {
    id: 'S02', kind: 'V', line: L('S02'), transition: 'whip',
    sfx: [{at: s(at('S02', 'list')), name: 'stamp', volume: 0.45}, {at: s(at('S02', 'nahi')), name: 'impact', volume: 0.5}],
    render: () => (
      <><Background /><TugOfWar kicker="Tata Sons IPO" title="Ek company, do aawaazein"
        left={{name: 'RBI', sub: 'Regulator', demand: 'LIST KARO', tone: 'blue', at: at('S02', 'RBI', -4)}}
        right={{name: 'Tata Trusts', sub: '~66% ke maalik', logo: 'Tata Trusts', demand: 'NAHI', tone: 'bad', at: at('S02', '66%', -6)}}
        steps={[{at: at('S02', 'list'), pos: -0.4}, {at: at('S02', 'nahi'), pos: 0.35}]} /></>
    ),
  },
  {
    id: 'S03', kind: 'V', line: L('S03'), transition: 'zoom',
    sfx: [{at: s(at('S03', 'parent')), name: 'pop'}, {at: s(at('S03', 'Tata', 0)), name: 'tick'}, {at: s(at('S03', 'Trusts')), name: 'ding', volume: 0.45}],
    render: () => (
      <><Background /><DealDiagram title="Kaun kiska maalik?" headline="Tata Sons = group ki parent"
        nodes={[
          {id: 'tr', label: 'Tata Trusts', logo: 'Tata Trusts', x: 20, y: 0, at: at('S03', 'Trusts', -8), focus: true, color: 'accent'},
          {id: 'sp', label: 'SP Group', sub: 'Mistry family', x: 80, y: 0, at: at('S03', 'Trusts', 4)},
          {id: 'ts', label: 'Tata Sons', logo: 'Tata Sons', sub: 'Unlisted holding co.', x: 50, y: 50, at: at('S03', 'Tata', -4), focus: true},
          {id: 'g', label: 'TCS · Tata Motors · Tata Steel · Tata Capital…', sub: 'Listed group companies', x: 50, y: 100, at: at('S03', 'parent', -2)},
        ]}
        links={[
          {from: 'tr', to: 'ts', label: '~66%', at: at('S03', 'Trusts', 0)},
          {from: 'sp', to: 'ts', label: '~18.4%', at: at('S03', 'Trusts', 10)},
          {from: 'ts', to: 'g', label: 'Controls', at: at('S03', 'parent', 4)},
        ]}
        note={STAKES} /></>
    ),
  },
  {
    id: 'S04', kind: 'V', line: L('S04'), transition: 'flash',
    sfx: [{at: s(at('S04', 'Kyun')), name: 'stamp', volume: 0.5}],
    render: () => (
      <><Background tint="bad" /><Emphasis text="NO IPO" delay={2} top={560} size={150} color="bad" />
        <Emphasis text="KYUN?" delay={at('S04', 'Kyun', -2)} top={900} size={130} /></>
    ),
  },
  {
    id: 'S05', kind: 'V', line: L('S05'), transition: 'whip',
    sfx: [{at: s(at('S05', 'Upper')), name: 'tick'}, {at: s(at('S05', 'teen')), name: 'tick'}, {at: s(at('S05', 'list', 0)), name: 'ding', volume: 0.4}],
    render: () => (
      <><Background /><ProcessFlow title="RBI ka rule (Scale-Based Regulation)"
        steps={['NBFC bahut badi ho gayi', 'RBI ki Upper Layer list mein naam', '3 saal ka time', 'Stock market listing zaroori']}
        at={[2, at('S05', 'Upper', -4), at('S05', 'teen', -4), at('S05', 'hona', -6)]} />
        <Fine text="RBI scale-based regulatory framework for NBFCs (Oct 2021)" top={1240} /></>
    ),
  },
  {
    id: 'S06', kind: 'V', line: L('S06'), transition: 'cut',
    sfx: [{at: s(at('S06', '2022')), name: 'pop'}, {at: s(at('S06', 'Deadline')), name: 'tick'}, {at: s(at('S06', 'Nikal')), name: 'error', volume: 0.4}],
    render: () => (
      <><Background /><Timeline title="Tata Sons vs listing rule" items={tl({s22: at('S06', '2022', -4), s25: at('S06', 'Deadline', -2), m24: 9999, s26: 9999})} /></>
    ),
  },
  {
    id: 'S07', kind: 'V', line: L('S07'), transition: 'zoom',
    sfx: [{at: s(at('S07', '₹20,000')), name: 'riser', volume: 0.35}, {at: s(at('S07', 'debt-free')), name: 'ding', volume: 0.45}],
    render: () => (
      <><Background tint="good" /><MoneyCounter amount={20000e7} decimals={0} color="good" kicker="Tata Sons ne karz chukaya · FY24"
        delay={at('S07', '₹20,000', -10)} countFrames={Math.max(30, at('S07', 'debt-free') - at('S07', '₹20,000'))}
        compare="Plan: debt-free bano → NBFC registration chhodo → listing se bacho" />
        <Fine text="'Over ₹20,000 crore' per reports; figures cited range ~₹20,300–21,800 Cr" top={1250} /></>
    ),
  },
  {
    id: 'S08', kind: 'V', line: L('S08'), transition: 'cut',
    sfx: [{at: s(at('S08', 'Phir')), name: 'pop'}, {at: s(at('S08', 'registration')), name: 'tick'}],
    render: () => (
      <><Background /><Timeline title="Tata Sons vs listing rule" items={tl({s22: -100, s25: -100, m24: at('S08', 'Phir', -4), s26: 9999})} /></>
    ),
  },
  {
    id: 'S09', kind: 'V', line: L('S09'), transition: 'cut',
    sfx: [{at: s(at('S09', 'September')), name: 'pop'}, {at: s(at('S09', 'mana')), name: 'stamp', volume: 0.5}],
    render: () => (
      <><Background tint="bad" /><Timeline title="Tata Sons vs listing rule" items={tl({s22: -100, s25: -100, m24: -100, s26: at('S09', 'September', -4)})} />
        <Emphasis text="REJECTED" delay={at('S09', 'mana', -2)} top={1080} size={90} color="bad" /></>
    ),
  },
  {
    id: 'S10', kind: 'V', line: L('S10'), transition: 'whip',
    sfx: [{at: s(at('S10', 'letter')), name: 'whoosh-soft'}, {at: s(at('S10', 'listing')), name: 'stamp', volume: 0.5}],
    render: () => (
      <><Background /><RegulatorOrder regulator="Reserve Bank of India" short="RBI" kind="Letter to Tata Sons" date="16 November 2026"
        matter="Reply to Tata Sons' 6 Oct 2026 request for compliance guidance"
        excerpt={['…comply with all regulations applicable to upper layer NBFCs, including the requirement of listing by your company.']}
        highlight="including the requirement of listing"
        stamp={{text: 'LISTING', at: at('S10', 'listing', 2), color: 'bad'}}
        response={{who: 'Tata Sons', text: 'No public comment on the letter (as reported)'}}
        source="Wording as reported by Reuters, Business Today (17 Nov 2026). Full letter not public."
        delay={at('S10', 'letter', -8)} /></>
    ),
  },
  {
    id: 'S11', kind: 'V', line: L('S11'), transition: 'flash',
    sfx: [{at: s(at('S11', 'Noel')), name: 'pop'}, {at: s(at('S11', 'which')), name: 'impact', volume: 0.45}],
    render: () => (
      <><Background tint="bad" /><StatementCard initials="NT" speaker="Noel Tata" context="Chairman, Tata Trusts · as reported by Outlook Business"
        statement="Listed holding company ke investors ka legit interest hai *financial return*. Their mandate — *“which is not ours.”*"
        note="Paraphrased; only the quoted words are his" color="bad" /></>
    ),
  },
  {
    id: 'S12', kind: 'V', line: L('S12'), transition: 'whip',
    sfx: [{at: s(at('S12', 'Shapoorji')), name: 'pop'}, {at: s(at('S12', '18%')), name: 'ding', volume: 0.45}],
    render: () => (
      <><Background /><TugOfWar kicker="Asli ladai" title="Listing: kaun kis taraf?"
        left={{name: 'SP Group', sub: 'Shapoorji Pallonji', demand: 'LIST KARO', tone: 'good', at: at('S12', 'Shapoorji', -4)}}
        right={{name: 'Tata Trusts', sub: 'Noel Tata', logo: 'Tata Trusts', demand: 'NAHI', tone: 'bad', at: 0}}
        steps={[{at: at('S12', '18%'), pos: -0.25}]}
        chips={[
          {text: '~18.4% stake', side: 'left', at: at('S12', '18%', -2), tone: 'good'},
          {text: 'RBI: rules follow karo', side: 'left', at: at('S12', '18%', 8)},
          {text: '~66% stake', side: 'right', at: 6, tone: 'bad'},
        ]}
        note="SP Group backs listing publicly (Shapoor Mistry, Sep 2026). Stakes approx., as reported." /></>
    ),
  },
  {
    id: 'S13', kind: 'V', line: L('S13'), transition: 'zoom',
    sfx: [{at: s(at('S13', 'Listing')), name: 'tick'}, {at: s(at('S13', 'cash')), name: 'ding', volume: 0.5}],
    render: () => (
      <><Background tint="good" /><BeforeAfter switchAt={at('S13', 'cash', -6)}
        before={{label: 'Aaj', title: 'Unlisted stake', items: ['Koi market price nahi', 'Bechna mushkil', 'Value sirf kaagaz par']}}
        after={{label: 'Listing ke baad', title: 'Price wala stake', items: ['Roz ka market price', 'Bech sakte, girvi rakh sakte', 'Karz chukane ka raasta']}} />
        <Fine text="SP Group is reported to carry heavy debt; analysis, not a forecast" top={1250} /></>
    ),
  },
  {
    id: 'S14', kind: 'V', line: L('S14'), transition: 'whip',
    sfx: [{at: s(at('S14', 'chhoot')), name: 'tick'}, {at: s(at('S14', 'kamzor')), name: 'error', volume: 0.45}],
    render: () => (
      <><Background /><ProcessFlow title="RBI peeche kyun nahi hatega?"
        steps={['16 NBFCs ne rule maana', 'Akeli Tata Sons ko chhoot?', 'Agli badi NBFC bhi chhoot maangegi', 'Rule hi kamzor']}
        at={[2, at('S14', 'Ek', -4), at('S14', 'chhoot', 2), at('S14', 'kamzor', -6)]} />
        <Fine text="Our analysis of RBI's position; RBI has not said this publicly" top={1240} /></>
    ),
  },
  {
    id: 'S15', kind: 'V', line: L('S15'), transition: 'zoom',
    sfx: [{at: s(at('S15', 'Listing')), name: 'whoosh-soft'}, {at: s(at('S15', 'hissa')), name: 'ding', volume: 0.5}],
    render: () => (
      <><Background tint="accent" /><DealDiagram title="Listing ke baad" headline="Shareholder list mein ek naya naam?"
        nodes={[
          {id: 'tr', label: 'Tata Trusts', logo: 'Tata Trusts', x: 0, y: 0, at: 0},
          {id: 'sp', label: 'SP Group', x: 50, y: 0, at: 0},
          {id: 'you', label: 'AAP', sub: 'Public shareholders', x: 100, y: 0, at: at('S15', 'aap', -4), focus: true, color: 'good'},
          {id: 'ts', label: 'Tata Sons', logo: 'Tata Sons', x: 50, y: 80, at: 0, focus: true},
        ]}
        links={[
          {from: 'tr', to: 'ts', at: 0},
          {from: 'sp', to: 'ts', at: 0},
          {from: 'you', to: 'ts', label: 'hissa?', at: at('S15', 'hissa', -2), color: 'good'},
        ]}
        note="If and when it lists. No IPO date announced. Not investment advice." delay={2} /></>
    ),
  },
  {
    id: 'S16', kind: 'V', line: L('S16'), transition: 'cut',
    sfx: [{at: s(at('S16', '26')), name: 'beep', volume: 0.4}, {at: s(at('S16', 'Agla')), name: 'riser', volume: 0.35}],
    render: () => (
      <><Background /><TagStack title="26 Nov board meeting: kya ho sakta hai?" top={480} tags={[
        {text: 'IPO plan', at: at('S16', '26', 0)},
        {text: 'RBI se aur time', at: at('S16', 'board', 0)},
        {text: 'Restructuring', at: at('S16', 'Agla', -6)},
        {text: 'Court challenge', at: at('S16', 'Agla', 2)},
      ]} />
        <Fine text="Options reported in the press; none confirmed. No new RBI deadline reported." top={1200} /></>
    ),
  },
];

export const {Component: Reel017, frames: REEL017_FRAMES, scenes: REEL017_SCENES} = buildReel(scenes, {
  theme: 'newsprint',
  timing: 'spoken',
  voice: {dir: 'vo/reel-017', manifest, pad},
  music: {src: 'music/news.m4a', volume: 0.3},
});
