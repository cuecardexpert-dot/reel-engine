import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import manifest from '../../assets/vo/reel-016/manifest.json';
import {Background} from '../../templates/Background';
import {BarCompare} from '../../templates/BarCompare';
import {BigNumber} from '../../templates/BigNumber';
import {wordAt} from '../../templates/Captions';
import {Checklist} from '../../templates/Checklist';
import {DayCurve} from '../../templates/DayCurve';
import {NotEqual} from '../../templates/NotEqual';
import {Emphasis} from '../../templates/Overlays';
import {QuoteCard} from '../../templates/QuoteCard';
import {buildReel, type Scene} from '../../templates/ReelBuilder';
import {SAFE, sec, useTheme} from '../../templates/theme';
import lines from './lines.json';

// Scene list mirrors scene-plan.md. Words live in lines.json; scene lengths come from the voiceover.
// Indian Business niche · story format, faceless (job face: none). English am_michael 1.1×. Theme paper, music serious.
// Sources: CREA Quarterly Energy Snapshot Q2 2026–27 (12 Oct 2026, via Business Today / TaiyangNews / The Edge),
// Reuters via OilPrice + KNN (13 Oct 2026, CEA chair at the 20th India Energy Summit), ANI / Tribune (Aug shortages).

const PAD = 0.3;
type Id = keyof typeof lines.lines;
const L = (id: Id) => lines.lines[id].line;
const F = (id: Id) => sec(manifest[id] + PAD);
const at = (id: Id, word: string, offset = 0) => wordAt(L(id), F(id), word, offset, 'spoken');
const s = (frames: number) => frames / 30;

// Small print (source / caveat) above the caption band.
const Fine: React.FC<{text: string; top?: number}> = ({text, top = 1240}) => {
  const t = useTheme();
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top, left: SAFE.side, right: SAFE.side, textAlign: 'center', fontFamily: t.body, fontSize: 26, fontWeight: 600, color: t.muted}}>{text}</div>
    </AbsoluteFill>
  );
};

// Illustrative 24-hour shape (hourly, 0–24 h). Not real grid data; labelled on screen.
const DEMAND = [190, 185, 182, 180, 180, 185, 195, 205, 212, 215, 218, 220, 222, 220, 218, 216, 218, 225, 238, 248, 250, 245, 230, 210, 192];
const SOLAR = [0, 0, 0, 0, 0, 0, 3, 18, 45, 75, 100, 118, 125, 122, 110, 90, 62, 32, 8, 0, 0, 0, 0, 0, 0];
const CURVE_NOTE = 'Illustrative shape of a day, not actual grid data.';
const CURTAIL = {from: 10, to: 15, kind: 'surplus' as const, text: '4.2% CUT', sub: 'of solar · Jul–Aug 2026'};
const GAP = {from: 18.5, to: 22.5, kind: 'gap' as const, text: 'SHORT: ~1–2 GW', sub: 'Evenings, Aug 2026'};

const scenes: Scene[] = [
  {
    id: 'S01', kind: 'V', line: L('S01'),
    sfx: [{at: 0.15, name: 'riser', volume: 0.4}, {at: s(at('S01', '1.8', 30)), name: 'impact', volume: 0.5}],
    render: () => (
      <><Background /><BigNumber to={1.8} decimals={1} suffix=" bn" color="bad" kicker="Units of solar + wind the grid couldn't take"
        sub="July–August 2026" delay={at('S01', '1.8', -12)} countFrames={40} />
        <Fine text="1,835 MU curtailed (1,462 solar + 373 wind) · CREA, as reported by Business Today, TaiyangNews" top={1210} /></>
    ),
  },
  {
    id: 'S02', kind: 'V', line: L('S02'), transition: 'whip',
    sfx: [{at: s(at('S02', 'more')), name: 'stamp', volume: 0.45}, {at: s(at('S02', 'How')), name: 'pop'}],
    render: () => (
      <><Background />
        <Emphasis text="SOLAR WASTED" delay={2} top={SAFE.top + 120} size={120} color="good" />
        <Emphasis text="+ MORE COAL?" delay={at('S02', 'more', -4)} top={SAFE.top + 400} size={140} color="bad" />
        <Emphasis text="HOW?" delay={at('S02', 'How', -2)} top={SAFE.top + 660} size={150} color="accent" /></>
    ),
  },
  {
    id: 'S03', kind: 'V', line: L('S03'), transition: 'zoom',
    sfx: [{at: s(at('S03', '270')), name: 'impact', volume: 0.45}],
    render: () => (
      <><Background /><BarCompare title="India's peak demand · GW" top={SAFE.top + 60} barArea={440} max={280} badge="+18%" delay={at('S03', '270', -16)}
        bars={[
          {label: 'July 2025', value: 230, display: '~230', color: 'muted'},
          {label: '16 July 2026', value: 270, display: '270', color: 'bad'},
        ]} />
        <Fine text="CREA, as reported by TaiyangNews / Business Today" top={1200} /></>
    ),
  },
  {
    id: 'S04', kind: 'V', line: L('S04'), transition: 'whip',
    sfx: [{at: s(at('S04', '97')), name: 'tick'}, {at: s(at('S04', 'Now')), name: 'whoosh-soft'}, {at: s(at('S04', '150')), name: 'impact', volume: 0.45}, {at: s(at('S04', 'His')), name: 'stamp', volume: 0.45}],
    render: () => {
      const q = at('S04', 'Now', -6);
      const e = at('S04', 'His', -4);
      return (
        <><Background />
          <Sequence durationInFrames={q} layout="none">
            <BigNumber to={97} suffix=" GW" color="text" kicker="New coal planned by 2035" sub="CEA study, 2025" delay={at('S04', '97', -10)} countFrames={30} />
          </Sequence>
          <Sequence from={q} durationInFrames={e - q} layout="none">
            <QuoteCard quote="Now, probably it will go up to 105 GW or even 150 GW." highlight="105 GW or even 150 GW"
              name="Ghanshyam Prasad" role="Chairperson, Central Electricity Authority" source="20th India Energy Summit, 13 Oct 2026 · via Reuters" delay={2} />
          </Sequence>
          <Sequence from={e} layout="none">
            <Emphasis text="ESTIMATE" kicker="Not an approved plan" delay={2} top={SAFE.top + 300} size={170} color="accent" />
            <Fine text="He also said India will keep adding ~50 GW of renewables a year." top={1000} />
          </Sequence></>
      );
    },
  },
  {
    id: 'S05', kind: 'V', line: L('S05'), transition: 'flash',
    sfx: [{at: s(at('S05', 'clock')), name: 'tick'}, {at: s(at('S05', 'midday')), name: 'ding', volume: 0.4}],
    render: () => (
      <><Background /><DayCurve kicker="The answer: the clock" title="Right power, wrong hour" demand={DEMAND} solar={SOLAR}
        at={4} drawFrames={Math.max(30, at('S05', 'midday') - 4)} sun={{from: 6, to: 12.5, at: 8, len: Math.max(30, at('S05', 'midday') - 4)}} note={CURVE_NOTE} /></>
    ),
  },
  {
    id: 'S06', kind: 'V', line: L('S06'), transition: 'cut',
    sfx: [{at: s(at('S06', 'Transmission')), name: 'error', volume: 0.35}, {at: s(at('S06', '4.2%')), name: 'stamp', volume: 0.45}],
    render: () => (
      <><Background /><DayCurve kicker="Midday" title="Grid full. Solar cut." demand={DEMAND} solar={SOLAR}
        at={-200} sun={{from: 12.5, to: 13, at: 0, len: 60}} zones={[{...CURTAIL, at: at('S06', 'cut', -6)}]}
        stamp={{text: 'LINES FULL', at: at('S06', 'Transmission', 4), tone: 'bad'}} note={CURVE_NOTE} /></>
    ),
  },
  {
    id: 'S07', kind: 'V', line: L('S07'), transition: 'whip',
    sfx: [{at: s(at('S07', '9.1')), name: 'pop'}, {at: s(at('S07', '151')), name: 'impact', volume: 0.4}],
    render: () => (
      <><Background /><BarCompare title="Battery storage in India · GWh" top={SAFE.top + 40} barArea={480} max={151} badge="~16×" delay={at('S07', '9.1', -10)}
        bars={[
          {label: 'Running', value: 9.1, display: '9.1', color: 'good'},
          {label: 'Tendered', value: 151, display: '151', color: 'muted'},
        ]} />
        <Fine text="As of Aug 2026 · CREA snapshot, as reported by TaiyangNews" top={1200} /></>
    ),
  },
  {
    id: 'S08', kind: 'V', line: L('S08'), transition: 'flash',
    sfx: [{at: s(at('S08', 'evening')), name: 'whoosh-soft'}, {at: s(at('S08', 'sunset')), name: 'error', volume: 0.35}],
    render: () => (
      <><Background /><DayCurve kicker="After sunset" title="Demand peaks. Solar's gone." demand={DEMAND} solar={SOLAR}
        at={-200} sun={{from: 13, to: 20.5, at: 2, len: Math.max(30, at('S08', 'sunset'))}} zones={[{...CURTAIL, at: -200}, {...GAP, at: at('S08', 'sunset', -4)}]}
        note="Illustrative shape. Aug 2026: ~1–2 GW short in non-solar hours, monthly peak met (Antique, via ANI)." /></>
    ),
  },
  {
    id: 'S09', kind: 'V', line: L('S09'), transition: 'cut',
    sfx: [{at: s(at('S09', 'command')), name: 'beep', volume: 0.4}, {at: s(at('S09', 'coal')), name: 'impact', volume: 0.5}],
    render: () => (
      <><Background />
        <Emphasis text="ON COMMAND" kicker="7 PM: what can switch on?" delay={2} top={SAFE.top + 160} size={130} color="accent" />
        <Emphasis text="TODAY: COAL" delay={at('S09', 'coal', -6)} top={SAFE.top + 480} size={140} color="bad" />
        <Fine text="Coal made about two-thirds of India's power in Jul–Sep 2026 (CREA); hydro output also fell." top={1060} /></>
    ),
  },
  {
    id: 'S10', kind: 'V', line: L('S10'), transition: 'zoom',
    sfx: [{at: s(at('S10', 'Not', 4)), name: 'stamp', volume: 0.5}],
    render: () => (
      <><Background /><NotEqual left="Clean energy" right="Clean power on demand" at={at('S10', 'Not', 2)} leftTone="good" rightTone="bad"
        note="The gap: transmission + storage" /></>
    ),
  },
  {
    id: 'S11', kind: 'V', line: L('S11'), transition: 'whip',
    sfx: [{at: s(at('S11', 'wires')), name: 'tick'}, {at: s(at('S11', 'batteries')), name: 'tick'}, {at: s(at('S11', 'Watch')), name: 'ding', volume: 0.45}],
    render: () => (
      <><Background /><Checklist title="What to watch" items={[
        {label: 'New transmission lines', ok: false, pending: true, at: at('S11', 'wires', -4)},
        {label: 'Batteries: 9.1 → 151 GWh', ok: false, pending: true, at: at('S11', 'batteries', -4)},
        {label: 'Coal plan: 97 GW → ?', ok: false, pending: true, at: at('S11', 'Watch', -2)},
      ]} /></>
    ),
  },
];

export const {Component: Reel016, frames: REEL016_FRAMES, scenes: REEL016_SCENES} = buildReel(scenes, {
  theme: 'paper',
  timing: 'spoken',
  voice: {dir: 'vo/reel-016', manifest, pad: PAD},
  music: {src: 'music/serious.m4a', volume: 0.3},
});
