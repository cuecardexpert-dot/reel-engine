import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {SAFE, tone, useTheme} from '../../templates/theme';
import manifest from '../../assets/vo/reel-020/manifest.json';
import {Background} from '../../templates/Background';
import {BarCompare} from '../../templates/BarCompare';
import {BeforeAfter} from '../../templates/BeforeAfter';
import {Checklist} from '../../templates/Checklist';
import {CostWaterfall} from '../../templates/CostWaterfall';
import {Gauge} from '../../templates/Gauge';
import {IndiaMap} from '../../templates/IndiaMap';
import {NotEqual} from '../../templates/NotEqual';
import {Emphasis} from '../../templates/Overlays';
import {buildReel, type Scene} from '../../templates/ReelBuilder';
import {RegulatorOrder} from '../../templates/RegulatorOrder';
import {TagStack} from '../../templates/TagStack';
import {Timeline} from '../../templates/Timeline';
import {TugOfWar} from '../../templates/TugOfWar';
import {Fine, voiceKit} from '../../templates/reelKit';
import lines from './lines.json';

// Bullet train cost nearly doubles to ₹2.03 lakh crore. Why no end date?
// indian-business · story · faceless · english af_heart 1.1× · theme bharat · music news.
// Sources: see notes.md (NHSRCL RTI reply as reported by Deccan Herald / The Wire / Metro Rail Today, Nov 2026).
const {L, at, s, pad} = voiceKit(lines, manifest);

// One-off: an empty "completion date" form field with a blinking cursor; a TBD tag lands when the reply is read.
const DateField: React.FC<{at: number; stampAt: number}> = ({at: inAt, stampAt}) => {
  const t = useTheme();
  const f = useCurrentFrame();
  const p = interpolate(f, [inAt, inAt + 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const st = interpolate(f, [stampAt, stampAt + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const blink = Math.floor(f / 15) % 2 === 0;
  const bad = tone(t, 'bad');
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 900, left: SAFE.side, right: SAFE.side, opacity: p, transform: `translateY(${(1 - p) * 40}px)`}}>
        <div style={{fontFamily: t.body, fontSize: 30, fontWeight: 800, letterSpacing: 3, textTransform: 'uppercase', color: t.muted}}>Full corridor · completion date</div>
        <div style={{marginTop: 18, height: 170, borderRadius: 20, border: `4px solid ${t.text}`, background: t.panel, display: 'flex', alignItems: 'center', gap: 26, padding: '0 40px',
          fontFamily: t.display, fontWeight: 900, fontSize: 86, letterSpacing: 6, color: t.muted}}>
          <span>DD / MM / YYYY</span>
          <span style={{width: 8, height: 100, background: t.text, opacity: blink ? 1 : 0}} />
        </div>
        <div style={{position: 'absolute', right: -6, top: 30, transform: `scale(${1.6 - 0.6 * st}) rotate(-8deg)`, opacity: st, padding: '10px 26px', borderRadius: 12,
          background: bad, color: '#fff', fontFamily: t.display, fontWeight: 900, fontSize: 54, letterSpacing: 2}}>NO DATE YET</div>
      </div>
    </AbsoluteFill>
  );
};

const RTI ='NHSRCL RTI reply, as reported (Deccan Herald / The Wire / Metro Rail Today, Nov 2026)';

const scenes: Scene[] = [
  {
    id: 'S01', kind: 'V', line: L('S01'),
    sfx: [{at: 0.15, name: 'riser', volume: 0.4}, {at: s(at('S01', '₹2.03')), name: 'impact', volume: 0.55}],
    render: () => (
      <><Background tint="bad" /><BarCompare title="Bullet train cost · ₹ lakh crore" max={2.45} badge="~1.9×" delay={at('S01', '₹1.08', -6)} top={380} barArea={680} bars={[
        {label: 'First estimate', value: 1.08, display: '₹1.08', color: 'muted'},
        {label: 'Revised estimate', value: 2.03, display: '₹2.03', color: 'bad'},
      ]} />
        <Fine text="NHSRCL RTI reply, as reported (Nov 2026)" top={1290} /></>
    ),
  },
  {
    id: 'S02', kind: 'V', line: L('S02'), transition: 'flash',
    sfx: [{at: s(at('S02', 'None')), name: 'stamp', volume: 0.5}, {at: s(at('S02', 'Why?')), name: 'pop'}],
    render: () => (
      <><Background tint="accent" /><Emphasis text="NONE" kicker="Official finish date" delay={0} top={460} size={240} color="bad" />
        <Emphasis text="WHY?" delay={at('S02', 'Why?', -15)} top={860} size={300} /></>
    ),
  },
  {
    id: 'S03', kind: 'V', line: L('S03'), transition: 'whip',
    sfx: [{at: s(at('S03', 'Mumbai')), name: 'pop'}, {at: s(at('S03', 'Ahmedabad.')), name: 'pop'}, {at: s(at('S03', 'public')), name: 'ding', volume: 0.4}],
    render: () => (
      <><Background /><IndiaMap title="India's first high-speed rail line" headline="508 km · 12 stations" width={780}
        highlight={[
          {state: 'Maharashtra', color: 'accent', at: at('S03', 'Mumbai', -4)},
          {state: 'Gujarat', color: 'accent', at: at('S03', 'Ahmedabad.', -4)},
        ]}
        pins={[
          {name: 'Mumbai', lat: 19.07, lon: 72.88, at: at('S03', 'Mumbai', -2), label: 'Mumbai', big: true},
          {name: 'Ahmedabad', lat: 23.02, lon: 72.57, at: at('S03', 'Ahmedabad.', -2), label: 'Ahmedabad', big: true},
        ]}
        arcs={[{from: 'Mumbai', to: 'Ahmedabad', at: at('S03', 'Mumbai'), color: 'bad'}]} />
        <Fine text="Funded by the Centre, Gujarat, Maharashtra and a Japanese (JICA) loan" top={1250} /></>
    ),
  },
  {
    id: 'S04', kind: 'V', line: L('S04'), transition: 'zoom',
    sfx: [{at: s(at('S04', '₹92,761')), name: 'tick'}, {at: s(at('S04', 'entire')), name: 'impact', volume: 0.45}],
    render: () => (
      <><Background /><Gauge title="Already spent vs the first estimate" min={0} max={100} suffix="%" decimals={0}
        bands={[{from: 0, to: 75, color: 'muted'}, {from: 75, to: 100, color: 'bad', label: 'Nearly gone'}]}
        marks={[{value: 100, label: 'First estimate'}]}
        steps={[
          {value: 45, label: 'Spending…', at: at('S04', 'March', -4)},
          {value: 86, label: '₹92,761 Cr spent', at: at('S04', '₹92,761', -2)},
          {value: 86, label: '86% of the first estimate', at: at('S04', 'entire', -2)},
        ]} />
        <Fine text={`As of March 2026. ${RTI}. A Lok Sabha reply counted ₹90,966 Cr by June 2026 (different basis).`} top={1230} /></>
    ),
  },
  {
    id: 'S05', kind: 'V', line: L('S05'), transition: 'whip',
    sfx: [{at: s(at('S05', 'deadline?')), name: 'whoosh-soft'}, {at: s(at('S05', 'after')), name: 'ding', volume: 0.4}],
    render: () => (
      <><Background /><RegulatorOrder regulator="National High Speed Rail Corporation Ltd" short="NHSRCL" kind="RTI reply · completion date" date="Nov 2026 (as reported)"
        matter="When will the Mumbai–Ahmedabad corridor be completed?"
        excerpt={['The completion date can be ascertained after the award of all contract packages.']}
        highlight="after the award of all contract packages"
        source="Wording as reported by Deccan Herald / The Wire; we could not view the reply itself" delay={at('S05', 'deadline?', -10)} />
        <DateField at={at('S05', 'deadline?', -2)} stampAt={at('S05', 'awarded.', -2)} /></>
    ),
  },
  {
    id: 'S06', kind: 'V', line: L('S06'), transition: 'zoom',
    sfx: [{at: s(at('S06', 'India')), name: 'pop'}, {at: s(at('S06', 'Japan')), name: 'pop'}, {at: s(at('S06', 'signalling')), name: 'tick'}, {at: s(at('S06', 'trains.')), name: 'tick'}],
    render: () => (
      <><Background /><TugOfWar kicker="Inside the project" title="Two partners, two plans"
        left={{name: 'India', sub: 'NHSRCL · Railways', demand: 'OUR PICK', tone: 'accent', at: at('S06', 'India', -4)}}
        right={{name: 'Japan', sub: 'Tech partner · JICA loan', demand: 'OUR PICK', tone: 'blue', at: at('S06', 'Japan', -4)}}
        steps={[{at: at('S06', 'disagreed'), pos: -0.25}, {at: at('S06', 'trains.'), pos: 0.2}]}
        chips={[
          {text: 'Signalling system', at: at('S06', 'signalling', -2), side: 'left'},
          {text: 'Trainsets', at: at('S06', 'trains.', -2), side: 'right'},
        ]}
        note="Disagreements reported via the RTI; MEA has called a former Japanese minister's claims 'at variance with facts'" /></>
    ),
  },
  {
    id: 'S07', kind: 'V', line: L('S07'), transition: 'flash',
    sfx: [{at: s(at('S07', 'Refused.')), name: 'stamp', volume: 0.55}, {at: s(at('S07', 'secrecy')), name: 'tick'}],
    render: () => (
      <><Background tint="bad" /><Emphasis text="REFUSED" kicker="India–Japan records, via RTI" delay={at('S07', 'Refused.', -3)} top={520} size={170} color="bad" />
        <TagStack top={860} color="bad" tags={[
          {text: 'Non-disclosure agreement', at: at('S07', 'secrecy', -4)},
          {text: 'RTI Act exemption: info from a foreign government', at: at('S07', 'pact.', -2)},
        ]} />
        <Fine text={`Grounds cited by NHSRCL. ${RTI}`} top={1250} /></>
    ),
  },
  {
    id: 'S08', kind: 'V', line: L('S08'), transition: 'whip',
    sfx: [{at: s(at('S08', 'money')), name: 'whoosh-soft'}, {at: s(at('S08', 'never')), name: 'impact', volume: 0.5}],
    render: () => (
      <><Background tint="accent" /><NotEqual left="First estimate" right="Full price" at={at('S08', 'never', -4)} leftTone="muted" rightTone="bad"
        note="Railway ministry's explanation, as reported" /></>
    ),
  },
  {
    id: 'S09', kind: 'V', line: L('S09'), transition: 'zoom',
    sfx: [
      {at: s(at('S09', 'Taxes')), name: 'pop'}, {at: s(at('S09', 'Trains')), name: 'pop'},
      {at: s(at('S09', 'Inflation.')), name: 'pop'}, {at: s(at('S09', 'Land,')), name: 'pop'},
      {at: s(at('S09', 'rest?')), name: 'tick'}, {at: s(at('S09', 'itemised.')), name: 'impact', volume: 0.5},
    ],
    render: () => (
      <><Background /><CostWaterfall kicker="Where the extra came from" title="How ₹1.08 became ₹2.03 lakh crore"
        base={{label: 'First estimate', value: 108000, display: '₹1.08 L Cr'}}
        steps={[
          {label: 'Taxes & cess', sub: 'left out', value: 29330, display: '+₹29,330 Cr', at: at('S09', 'Taxes', -3), tone: 'bad'},
          {label: 'Trains & signalling', value: 16500, display: '+₹16,500 Cr', at: at('S09', 'Trains', -3)},
          {label: 'Inflation', value: 19084, display: '+₹19,084 Cr', at: at('S09', 'Inflation.', -3)},
          {label: 'Land', sub: 'mostly Mumbai', value: 16695, display: '+₹16,695 Cr', at: at('S09', 'Land,', -3)},
          {label: 'Not itemised in reports', value: 13188, display: '+₹13,188 Cr', at: at('S09', 'rest?', -2), unknown: true},
        ]}
        total={{label: 'Revised estimate', value: 202797, display: '₹2.03 L Cr', at: at('S09', 'itemised.', -2)}}
        format={(v) => `₹${Math.round(v).toLocaleString('en-IN')} Cr`}
        note="Ministry's break-up as reported (Business Today, ThePrint). Gap = ₹2,02,797 Cr minus the listed items." /></>
    ),
  },
  {
    id: 'S10', kind: 'V', line: L('S10'), transition: 'whip',
    sfx: [{at: s(at('S10', 'trains?')), name: 'whoosh-soft'}, {at: s(at('S10', 'BEML')), name: 'ding', volume: 0.45}],
    render: () => (
      <><Background tint="good" /><BeforeAfter switchAt={at('S10', 'BEML', -6)}
        before={{label: 'The plan', title: 'Japanese Shinkansen trains', items: ['Part of the Japan tech package']}}
        after={{label: 'Now planned at launch', title: 'BEML B28 · made in India', items: ['Built in Bengaluru with ICF', 'Design speed 280 km/h', 'Prototype due early 2027']}} />
        <Fine text="NHSRCL / Railways statements, as reported (DeshGujarat, Mar 2026; BEML, Jun 2026)" top={1250} /></>
    ),
  },
  {
    id: 'S11', kind: 'V', line: L('S11'), transition: 'zoom',
    sfx: [{at: s(at('S11', 'August')), name: 'pop'}, {at: s(at('S11', 'Gujarat.')), name: 'tick'}],
    render: () => (
      <><Background /><Timeline title="What to watch" items={[
        {date: 'Sep 2017', title: 'Foundation stone', sub: 'Ahmedabad', at: -20, color: 'muted'},
        {date: 'Dec 2023', title: 'Original target', sub: 'Missed', at: at('S11', 'watch?', -4), color: 'bad'},
        {date: 'Aug 2027', title: 'First stretch opens', sub: 'Surat–Bilimora, ~50 km · minister\'s target', at: at('S11', 'August', -4), color: 'accent'},
      ]} />
        <Fine text="Earlier plan: Surat–Vapi, ~100 km; latest statements name Surat–Bilimora" top={1250} /></>
    ),
  },
  {
    id: 'S12', kind: 'V', line: L('S12'), transition: 'cut',
    sfx: [{at: s(at('S12', 'December')), name: 'pop'}],
    render: () => (
      <><Background /><Timeline title="What to watch" items={[
        {date: 'Sep 2017', title: 'Foundation stone', sub: 'Ahmedabad', at: -30, color: 'muted'},
        {date: 'Dec 2023', title: 'Original target', sub: 'Missed', at: -20, color: 'muted'},
        {date: 'Aug 2027', title: 'First stretch opens', sub: 'Surat–Bilimora, ~50 km · minister\'s target', at: -10, color: 'muted'},
        {date: 'Dec 2029', title: 'Full 508 km line', sub: 'Target, not an official completion date', at: at('S12', 'December', -4), color: 'bad'},
      ]} />
        <Fine text="Minister's targets as reported (Nov 2025 – Nov 2026)" top={1250} /></>
    ),
  },
  {
    id: 'S13', kind: 'V', line: L('S13'), transition: 'flash',
    sfx: [{at: s(at('S13', 'estimate.')), name: 'stamp', volume: 0.5}, {at: s(at('S13', 'final')), name: 'tick'}],
    render: () => (
      <><Background tint="bad" /><Checklist title="Still open" items={[
        {label: 'Revised ₹2.03 L Cr approved', ok: false, pending: true, at: at('S13', 'remember:', -2)},
        {label: 'Official finish date', ok: false, pending: true, at: at('S13', 'estimate.', -4)},
        {label: 'Final cost', ok: false, pending: true, at: at('S13', 'final', -4)},
      ]} />
        <Fine text="Reports say Railways' budget, not a fresh JICA loan, will cover most of the overrun (not officially confirmed)" top={1250} /></>
    ),
  },
];

export const {Component: Reel020, frames: REEL020_FRAMES, scenes: REEL020_SCENES} = buildReel(scenes, {
  theme: 'bharat',
  timing: 'spoken',
  voice: {dir: 'vo/reel-020', manifest, pad},
  music: {src: 'music/news.m4a', volume: 0.3},
});
