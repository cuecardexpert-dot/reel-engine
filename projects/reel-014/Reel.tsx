import React from 'react';
import manifest from '../../assets/vo/reel-014-en/manifest.json';
import {Background} from '../../templates/Background';
import {BrowserScripts} from '../../templates/BrowserScripts';
import {wordAt} from '../../templates/Captions';
import {Checklist} from '../../templates/Checklist';
import {NewsCard} from '../../templates/NewsCard';
import {NotEqual} from '../../templates/NotEqual';
import {Emphasis} from '../../templates/Overlays';
import {PaymentHijack} from '../../templates/PaymentHijack';
import {ProcessFlow} from '../../templates/ProcessFlow';
import {buildReel, type Scene} from '../../templates/ReelBuilder';
import {SupplyChainFan} from '../../templates/SupplyChainFan';
import {sec} from '../../templates/theme';
import lines from './lines.en.json';

// Scene list mirrors scene-plan.md. Words live in lines.en.json (v2, English); v1 was Hinglish (lines.json, vo/reel-014).
// Breaking format, faceless. English voice af_heart 1.12×. Theme terminal. Music: serious.
// Sources: BleepingComputer (16 Nov 2026), Reuters via GMA News (18 Nov 2026), StepSecurity analysis of Scott Helme's findings.
// Safeguards: never "all visitors hacked", never "all 178 companies breached", never "iPhone exploits succeeded".

const PAD = 0.35;
type Id = keyof typeof lines.lines;
const L = (id: Id) => lines.lines[id].line;
const F = (id: Id) => sec(manifest[id] + PAD);
const at = (id: Id, word: string, offset = 0) => wordAt(L(id), F(id), word, offset, 'spoken');
const s = (frames: number) => frames / 30;

// Generic placeholder hosts only (no real attacker domains on screen).
const SITES = [
  {name: 'Zoom', logo: 'Zoom'},
  {name: 'BBC', logo: 'BBC'},
  {name: 'CNN', logo: 'CNN'},
  {name: 'Salesforce', logo: 'Salesforce'},
  {name: 'Fox News'},
  {name: 'KLM'},
];

const scenes: Scene[] = [
  {
    id: 'S01', kind: 'V', line: L('S01'),
    sfx: [{at: 0.2, name: 'riser', volume: 0.4}, {at: s(at('S01', 'hiding')), name: 'whoosh-soft'}, {at: s(at('S01', 'Wasn')), name: 'error', volume: 0.5}],
    render: () => (
      <><Background tint="bad" /><BrowserScripts url="zoom.us" logo="Zoom" xrayAt={at('S01', 'hiding', -4)}
        scripts={[
          {label: 'Analytics', src: 'cdn.analytics-vendor.com/a.js', at: at('S01', 'hiding')},
          {label: 'A/B testing', src: 'cdn.testing-vendor.com/snippet.js', at: at('S01', 'hiding', 6), badAt: at('S01', 'Wasn', -2)},
          {label: 'Chat widget', src: 'widget.chat-vendor.com/w.js', at: at('S01', 'hiding', 12)},
        ]} /></>
    ),
  },
  {
    id: 'S02', kind: 'V', line: L('S02'), transition: 'whip',
    sfx: [{at: s(at('S02', 'researchers')), name: 'pop'}, {at: s(at('S02', '178')), name: 'impact', volume: 0.5}],
    render: () => (
      <><Background /><NewsCard source="BleepingComputer" date="Nov 16, 2026" tag="Security"
        headline="Optimizely hack infected CNN, Fox News, BBC, Salesforce sites with malware" highlight="malware" delay={4} />
        <Emphasis text="178 ORGS" kicker="Scott Helme's scan" color="bad" delay={at('S02', '178', -2)} top={1190} size={92} /></>
    ),
  },
  {
    id: 'S03', kind: 'V', line: L('S03'), transition: 'flash',
    sfx: [{at: s(at('S03', 'servers')), name: 'tick'}, {at: s(at('S03', 'how')), name: 'beep', volume: 0.45}],
    render: () => (
      <><Background /><NotEqual left="Hack their servers" right="Get code on the page" leftTone="muted" rightTone="bad"
        at={at('S03', 'servers', -4)} note="The attackers took another route" />
        <Emphasis text="SO HOW?" color="accent" delay={at('S03', 'how', -6)} top={1080} size={100} /></>
    ),
  },
  {
    id: 'S04', kind: 'V', line: L('S04'), transition: 'zoom',
    sfx: [{at: s(at('S04', 'analytics')), name: 'tick'}, {at: s(at('S04', 'ads')), name: 'tick'}, {at: s(at('S04', 'testing')), name: 'tick'}, {at: s(at('S04', 'browser')), name: 'ding', volume: 0.4}],
    render: () => (
      <><Background /><BrowserScripts kicker="Just a normal website" url="bbc.com" logo="BBC" xrayAt={at('S04', 'other', -2)}
        scripts={[
          {label: 'Analytics', src: 'cdn.analytics-vendor.com/a.js', at: at('S04', 'analytics', -4)},
          {label: 'Ads', src: 'ads.ad-network.com/tag.js', at: at('S04', 'ads', -4)},
          {label: 'A/B testing', src: 'cdn.testing-vendor.com/snippet.js', at: at('S04', 'testing', -4)},
        ]}
        chip={{text: 'Runs inside your browser', at: at('S04', 'browser', -6), color: 'accent'}} /></>
    ),
  },
  {
    id: 'S05', kind: 'V', line: L('S05'), transition: 'whip',
    sfx: [{at: s(at('S05', 'Optimizely')), name: 'pop'}, {at: s(at('S05', 'flaw')), name: 'error', volume: 0.4}, {at: s(at('S05', 'slip')), name: 'impact', volume: 0.45}],
    render: () => (
      <><Background /><ProcessFlow title="Optimizely · Experimentation" steps={['Flaw in the signup flow', 'Attacker gets in', 'Code lands in customer projects']}
        at={[at('S05', 'signup', -4), at('S05', 'flaw', 4), at('S05', 'slip', -6)]} /></>
    ),
  },
  {
    id: 'S06', kind: 'V', line: L('S06'), transition: 'cut',
    sfx: [{at: s(at('S06', 'poison')), name: 'error', volume: 0.5}, {at: s(at('S06', '178')), name: 'impact', volume: 0.5}, {at: s(at('S06', 'truck')), name: 'stamp', volume: 0.4}],
    render: () => (
      <><Background tint="bad" /><SupplyChainFan supplier={{label: 'Optimizely', sub: 'A/B testing script'}} sites={SITES}
        linkAt={4} poisonAt={at('S06', 'poison', -4)} more={{text: '+172 more organizations', at: at('S06', '178')}} /></>
    ),
  },
  {
    id: 'S07', kind: 'V', line: L('S07'), transition: 'whip',
    sfx: [{at: s(at('S07', 'crypto')), name: 'tick'}, {at: s(at('S07', 'hacker')), name: 'error', volume: 0.5}],
    render: () => (
      <><Background /><PaymentHijack mode="crypto" kicker="Trick 1 · Crypto clipper" coin="BTC"
        from="bc1qdemo7k3vfx9wallet2you8pay4n0w" to="bc1qhack3r5wap9addr6ess0demo1xyz"
        swapAt={at('S07', 'quietly', -2)} swapNote="→ hacker's wallet" attacker="Hacker's wallet" attackerSub="your money goes here" /></>
    ),
  },
  {
    id: 'S08', kind: 'V', line: L('S08'), transition: 'zoom',
    sfx: [{at: s(at('S08', 'Card')), name: 'tick'}, {at: s(at('S08', 'CVV')), name: 'tick'}, {at: s(at('S08', 'send')), name: 'whoosh', volume: 0.5}],
    render: () => (
      <><Background /><PaymentHijack mode="card" kicker="Trick 2 · Card skimmer" typeAt={4} leakAt={at('S08', 'copy', -4)}
        attacker="Attacker server" /></>
    ),
  },
  {
    id: 'S09', kind: 'V', line: L('S09'), transition: 'flash',
    sfx: [{at: s(at('S09', 'iPhone')), name: 'beep', volume: 0.4}, {at: s(at('S09', 'Apple')), name: 'pop'}, {at: s(at('S09', 'fixed')), name: 'ding', volume: 0.45}],
    render: () => (
      <><Background /><NewsCard source="Reuters" date="Nov 18, 2026" tag="Report"
        headline="Popular websites compromised in bid to steal crypto, target iPhone users" highlight="target iPhone users" delay={4} />
        <Emphasis text="FIXED IN 2025" kicker="Apple → Reuters · updated iPhones safe" color="good" delay={at('S09', 'Apple', -2)} top={1190} size={78} /></>
    ),
  },
  {
    id: 'S10', kind: 'V', line: L('S10'), transition: 'whip',
    sfx: [{at: s(at('S10', 'blocked')), name: 'ding', volume: 0.35}, {at: s(at('S10', 'removed')), name: 'ding', volume: 0.35}, {at: s(at('S10', 'told')), name: 'ding', volume: 0.35}],
    render: () => (
      <><Background tint="good" /><Checklist title="Optimizely's response" items={[
        {label: 'Hole blocked and fixed', ok: true, at: at('S10', 'blocked', -4)},
        {label: 'Injected code removed', ok: true, at: at('S10', 'removed', -4)},
        {label: 'Affected customers told', ok: true, at: at('S10', 'told', -10)},
      ]} /></>
    ),
  },
  {
    id: 'S11', kind: 'V', line: L('S11'), transition: 'cut',
    sfx: [{at: s(at('S11', 'visitor')), name: 'impact', volume: 0.45}, {at: s(at('S11', 'Nobody')), name: 'tick'}],
    render: () => (
      <><Background /><NotEqual left="Script found" right="Every visitor hacked" leftTone="bad" rightTone="muted"
        at={at('S11', 'mean', -4)} note="How many were hit: not known yet (Reuters)" /></>
    ),
  },
  {
    id: 'S12', kind: 'V', line: L('S12'), transition: 'zoom',
    sfx: [{at: s(at('S12', 'Indians')), name: 'pop'}, {at: s(at('S12', 'OTP')), name: 'impact', volume: 0.45}],
    render: () => (
      <><Background tint="blue" /><SupplyChainFan kicker="India uses these sites too" supplier={{label: 'You', sub: 'in India, every day', tag: 'VISITOR'}}
        sites={SITES.slice(0, 4)} linkAt={4} />
        <Emphasis text="OTP = EXTRA WALL" kicker="India · most online card payments" color="good" delay={at('S12', 'OTP', -6)} top={1060} size={78} /></>
    ),
  },
  {
    id: 'S13', kind: 'V', line: L('S13'), transition: 'whip',
    sfx: [{at: s(at('S13', 'updated')), name: 'ding', volume: 0.35}, {at: s(at('S13', 'Check')), name: 'ding', volume: 0.35}, {at: s(at('S13', 'statement')), name: 'ding', volume: 0.35}],
    render: () => (
      <><Background tint="good" /><Checklist title="What you should do" items={[
        {label: 'Keep your phone / iOS updated', ok: true, at: at('S13', 'updated', -4)},
        {label: 'Sent crypto on Nov 16? Check the address', ok: true, at: at('S13', 'Check', -6)},
        {label: 'Watch your card statement', ok: true, at: at('S13', 'statement', -14)},
      ]} /></>
    ),
  },
  {
    id: 'S14', kind: 'V', line: L('S14'), transition: 'flash',
    sfx: [{at: s(at('S14', 'padlock')), name: 'tick'}, {at: s(at('S14', 'safe')), name: 'stamp', volume: 0.45}, {at: s(at('S14', 'follow')), name: 'ding'}],
    render: () => (
      <><Background /><BrowserScripts url="trusted-brand.com" stamp={{text: 'PADLOCK ≠ SAFE CODE', at: at('S14', 'safe', 2)}}
        xrayAt={at('S14', 'padlock', -2)}
        scripts={[
          {label: "The site's own code", src: '/static/app.js', at: at('S14', 'code', -2), firstParty: true},
          {label: 'Third-party script', src: 'cdn.some-vendor.com/x.js', at: at('S14', 'code', 4), badAt: at('S14', 'safe', -2)},
        ]} /></>
    ),
  },
];

export const {Component: Reel014, frames: REEL014_FRAMES, scenes: REEL014_SCENES} = buildReel(scenes, {
  theme: 'terminal',
  timing: 'spoken',
  voice: {dir: 'vo/reel-014', manifest, pad: PAD},
  music: {src: 'music/serious.m4a', volume: 0.3},
});
