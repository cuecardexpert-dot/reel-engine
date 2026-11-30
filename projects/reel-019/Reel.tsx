import React from 'react';
import manifest from '../../assets/vo/reel-019/manifest.json';
import {Background} from '../../templates/Background';
import {BigNumber} from '../../templates/BigNumber';
import {Checklist} from '../../templates/Checklist';
import {HeadlineCard} from '../../templates/HeadlineCard';
import {NotEqual} from '../../templates/NotEqual';
import {Emphasis} from '../../templates/Overlays';
import {ProcessFlow} from '../../templates/ProcessFlow';
import {buildReel, type Scene} from '../../templates/ReelBuilder';
import {TerminalCode} from '../../templates/TerminalCode';
import {Timeline} from '../../templates/Timeline';
import {Fine, voiceKit} from '../../templates/reelKit';
import lines from './lines.json';

// ₹ nahi, ¥220 ka security app: Android 14 pe remote wipe fail kyun?
// consumer-tech · story format · faceless · english af_heart 1.1× · theme cloud · music tech.
// Sources: aeonmobile.jp notice 17 Nov 2026, ASCII.jp, AOSP DevicePolicyManager docs, Google device-admin deprecation page, Kaspersky known issues.
// Safeguards: never state the exact API Aeon hit (Aeon/AhnLab don't say); no user numbers, refunds or fix date.
const {L, at, s, pad} = voiceKit(lines, manifest);

const scenes: Scene[] = [
  {
    id: 'S01', kind: 'V', line: L('S01'),
    sfx: [{at: 0.15, name: 'riser', volume: 0.4}, {at: s(at('S01', 'month')), name: 'impact', volume: 0.5}, {at: s(at('S01', 'stopped')), name: 'error', volume: 0.45}],
    render: () => (
      <><Background tint="accent" /><BigNumber to={220} prefix="¥" kicker="Per month · Japan" sub="≈ ₹130 (approx, Nov 2026 rate)" delay={4} />
        <Emphasis text="FEATURE BROKEN" color="bad" delay={at('S01', 'stopped', -4)} top={1180} size={84} />
        <Fine text="Aeon Mobile Security Plus · ¥220/month incl. tax · Source: aeonmobile.jp" /></>
    ),
  },
  {
    id: 'S02', kind: 'V', line: L('S02'), transition: 'whip',
    sfx: [{at: s(at('S02', 'stolen')), name: 'tick'}, {at: s(at('S02', 'command')), name: 'beep', volume: 0.4}, {at: s(at('S02', 'erased')), name: 'ding', volume: 0.4}],
    render: () => (
      <><Background /><ProcessFlow title="Remote wipe · the promise" steps={['Phone stolen', 'Send one command', 'All data erased']}
        at={[at('S02', 'stolen', -4), at('S02', 'command', -4), at('S02', 'erased', -6)]} /></>
    ),
  },
  {
    id: 'S03', kind: 'V', line: L('S03'), transition: 'zoom',
    sfx: [{at: s(at('S03', 'notice')), name: 'pop'}, {at: s(at('S03', 'fails')), name: 'stamp', volume: 0.45}],
    render: () => (
      <><Background /><HeadlineCard kicker="Aeon Mobile · notice · 17 Nov 2026" headline="Remote wipe fails on Android 14 and later"
        highlight="fails" meta="Option: Aeon Mobile Security Plus" source="aeonmobile.jp · ASCII.jp (summary)" /></>
    ),
  },
  {
    id: 'S04', kind: 'V', line: L('S04'), transition: 'flash',
    sfx: [{at: s(at('S04', 'running')), name: 'tick'}, {at: s(at('S04', 'locks')), name: 'tick'}, {at: s(at('S04', 'No')), name: 'error', volume: 0.5}],
    render: () => (
      <><Background tint="bad" /><Checklist title="Wipe sent to an Android 14 phone" items={[
        {label: '"Remote control running" shown', ok: true, at: at('S04', 'running', -4)},
        {label: 'Phone locks, screen turns off', ok: true, at: at('S04', 'locks', -4)},
        {label: 'Data wiped', ok: false, at: at('S04', 'No', -4)},
      ]} />
        <Fine text="As described in Aeon Mobile's notice, 17 Nov 2026" /></>
    ),
  },
  {
    id: 'S05', kind: 'V', line: L('S05'), transition: 'whip',
    sfx: [{at: s(at('S05', 'hacker')), name: 'whoosh-soft'}, {at: s(at('S05', 'policy')), name: 'impact', volume: 0.45}],
    render: () => (
      <><Background /><NotEqual left="A hacker" right="Android's rules" leftTone="muted" rightTone="accent"
        at={at('S05', 'hacker', -2)} note="Aeon's explanation" />
        <Emphasis text="WHO BROKE IT?" color="bad" delay={4} top={1230} size={80} /></>
    ),
  },
  {
    id: 'S06', kind: 'V', line: L('S06'), transition: 'cut',
    sfx: [{at: s(at('S06', 'era')), name: 'tick'}, {at: s(at('S06', 'phasing')), name: 'tick'}, {at: s(at('S06', 'system')), name: 'pop'}],
    render: () => (
      <><Background tint="blue" /><Timeline title="Google retires Device Admin" items={[
        {date: '2018', title: 'Android 9', sub: 'Device Admin deprecated for work use', at: at('S06', 'era', -8)},
        {date: '2019', title: 'Android 10', sub: 'Old admin policies start to fail', at: at('S06', 'era', 6)},
        {date: '2023', title: 'Android 14', sub: 'Wipe rules change for new apps', at: at('S06', 'phasing', -2)},
        {date: 'Nov 2026', title: 'Aeon flags failing wipes', sub: 'On Android 14 and later', at: at('S06', 'system', -6), color: 'bad'},
      ]} />
        <Fine text="Source: developers.google.com/android/work/device-admin-deprecation" /></>
    ),
  },
  {
    id: 'S07', kind: 'V', line: L('S07'), transition: 'zoom',
    sfx: [{at: s(at('S07', 'call')), name: 'tick'}, {at: s(at('S07', 'error')), name: 'error', volume: 0.5}],
    render: () => (
      <><Background /><TerminalCode title="Security app · targets Android 14" lines={[
        {text: '// remote wipe request arrives', kind: 'comment', at: 4},
        {text: 'devicePolicyManager.wipeData(0)', kind: 'cmd', at: at('S07', 'wipe', -6)},
        {text: 'IllegalStateException', kind: 'err', at: at('S07', 'error', -4)},
        {text: '// main user is not wiped', kind: 'comment', at: at('S07', 'error', 10)},
      ]} />
        <Fine text="Android developer docs (DevicePolicyManager.wipeData, apps targeting API 34+). Aeon has not confirmed this is its cause." /></>
    ),
  },
  {
    id: 'S08', kind: 'V', line: L('S08'), transition: 'whip',
    sfx: [{at: s(at('S08', 'cause')), name: 'tick'}, {at: s(at('S08', 'alone')), name: 'whoosh-soft'}, {at: s(at('S08', 'unavailable')), name: 'stamp', volume: 0.45}],
    render: () => (
      <><Background tint="bad" /><Checklist title="Remote wipe on Android 14+" items={[
        {label: 'Aeon: exact cause not named', ok: false, pending: true, at: at('S08', 'cause', -4)},
        {label: 'Aeon Security Plus: wipe fails', ok: false, at: at('S08', 'alone', -2)},
        {label: 'Kaspersky: Data Wipe unavailable', ok: false, at: at('S08', 'unavailable', -6)},
      ]} />
        <Fine text="Source: Kaspersky for Android known issues (support.kaspersky.com)" /></>
    ),
  },
  {
    id: 'S09', kind: 'V', line: L('S09'), transition: 'flash',
    sfx: [{at: s(at('S09', 'deciding')), name: 'riser', volume: 0.35}, {at: s(at('S09', 'all')), name: 'impact', volume: 0.5}],
    render: () => (
      <><Background /><NotEqual left="Keep remote wipe" right="Drop it on Android 14+" leftTone="good" rightTone="bad"
        at={at('S09', 'deciding', -2)} note="Aeon: still investigating · next steps later" />
        <Fine text="No fix date, refunds or price change announced (Aeon notice, 17 Nov 2026)" /></>
    ),
  },
  {
    id: 'S10', kind: 'V', line: L('S10'), transition: 'zoom',
    sfx: [{at: s(at('S10', 'India')), name: 'pop'}, {at: s(at('S10', 'anti')), name: 'ding', volume: 0.35}],
    render: () => (
      <><Background tint="blue" /><BigNumber to={130} prefix="≈ ₹" kicker="Japan only · not sold in India" sub="What ¥220/month is in rupees (approx)" delay={4} />
        <Emphasis text="ANTI-THEFT?" kicker="India: paid security apps sell it" color="accent" delay={at('S10', 'anti', -4)} top={1180} size={84} /></>
    ),
  },
  {
    id: 'S11', kind: 'V', line: L('S11'), transition: 'whip',
    sfx: [{at: s(at('S11', 'renew')), name: 'tick'}, {at: s(at('S11', 'lock')), name: 'error', volume: 0.4}, {at: s(at('S11', 'Hub')), name: 'ding', volume: 0.45}],
    render: () => (
      <><Background tint="good" /><Checklist title="Before you renew" items={[
        {label: 'Wipe tested on Android 14+?', ok: false, pending: true, at: at('S11', 'renew', -2)},
        {label: 'Or does it only lock?', ok: false, pending: true, at: at('S11', 'lock', -6)},
        {label: 'Free: Google Find Hub can erase', ok: true, at: at('S11', 'Hub', -6)},
      ]} />
        <Fine text="Your wallet: don't pay for a wipe your phone can't run" /></>
    ),
  },
];

export const {Component: Reel019, frames: REEL019_FRAMES, scenes: REEL019_SCENES} = buildReel(scenes, {
  theme: 'cloud',
  timing: 'spoken',
  voice: {dir: 'vo/reel-019', manifest, pad},
  music: {src: 'music/tech.m4a', volume: 0.3},
});
