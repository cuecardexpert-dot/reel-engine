import React from 'react';
import {AppScreen} from '../../templates/AppScreen';
import {ARoll} from '../../templates/ARoll';
import {Background} from '../../templates/Background';
import {BeforeAfter} from '../../templates/BeforeAfter';
import {BreathWave} from '../../templates/BreathWave';
import {Checklist} from '../../templates/Checklist';
import {DayStrip} from '../../templates/DayStrip';
import {HeadlineCard} from '../../templates/HeadlineCard';
import {NotEqual} from '../../templates/NotEqual';
import {CtaPill, Emphasis, LowerThird} from '../../templates/Overlays';
import {ProcessFlow} from '../../templates/ProcessFlow';
import {buildReel, type Scene} from '../../templates/ReelBuilder';
import {RingHero} from '../../templates/RingHero';
import {Split} from '../../templates/Split';
import {StatementCard} from '../../templates/StatementCard';
import {TagStack} from '../../templates/TagStack';

// Scene list mirrors scene-plan.md. A-roll scenes have no `src` yet (V0).

const scenes: Scene[] = [
  {
    id: 'S01', kind: 'V', dur: 4.5, line: 'Aapki ungli mein pehni ek *ring*, ab neend mein *saans rukne* ke signs pakad sakti hai.',
    sfx: [{at: 0, name: 'heartbeat'}, {at: 1.2, name: 'heartbeat', volume: 0.6}, {at: 3.17, name: 'beep'}],
    render: () => (
      <><Background tint="blue" /><RingHero chips={[{text: 'Overnight body signals', at: 30}, {text: 'Breathing patterns', at: 55}]} badge={{text: 'RISK SIGNS FLAGGED', at: 95}} /></>
    ),
  },
  {
    id: 'S02', kind: 'A', dur: 3, line: 'Samsung ne Galaxy Ring mein *sleep apnea* risk detection laaya hai.',
    render: (d) => <ARoll dur={d}><LowerThird logo="Samsung" title="Galaxy Ring" sub="Sleep apnea risk detection · Nov 2026" delay={8} /></ARoll>,
  },
  {
    id: 'S03', kind: 'V', dur: 4, pip: 'tr', line: 'Aur Samsung ka daava hai: ye karne wali duniya ki *pehli smart ring* yahi hai.',
    render: () => (
      <><Background /><HeadlineCard kicker="Wearables · Health tech" headline="World's first smart ring with sleep apnea risk detection, says Samsung" highlight="first smart ring" meta="Seoul · Nov 3, 2026" source="Source: Samsung" logo="Samsung" /></>
    ),
  },
  {
    id: 'S04', kind: 'S', dur: 3.5, line: 'US FDA aur Korea ke regulator, dono se *clearance* mil chuka hai.',
    sfx: [{at: 0.53, name: 'tick'}, {at: 1.53, name: 'tick'}, {at: 1.9, name: 'ding'}],
    render: (d) => (
      <Split dur={d} top={<Checklist title="Regulatory green lights" items={[{label: 'US FDA · cleared Jul 2026', ok: true, at: 10}, {label: 'Korea MFDS · Oct 2026', ok: true, at: 40}]} />} />
    ),
  },
  {
    id: 'S05', kind: 'A', dur: 2.5, line: 'Par pehle samjho, sleep apnea hota kya hai?',
    render: (d) => <ARoll dur={d} punch={1.1} />,
  },
  {
    id: 'S06', kind: 'V', dur: 6, pip: 'br', line: 'Neend mein saans baar baar *ruk jaati hai*, ya bahut kam ho jaati hai. Aur aapko *pata bhi nahi* chalta.',
    sfx: [{at: 1.6, name: 'beep'}, {at: 1.85, name: 'beep'}, {at: 3.9, name: 'beep'}, {at: 4.15, name: 'beep'}],
    render: () => <><Background tint="bad" /><BreathWave title="Breathing during sleep" pauses={[[1.6, 2.9], [3.9, 5.1]]} /></>,
  },
  {
    id: 'S07', kind: 'S', dur: 4.5, line: 'Bas lagta hai: *kharrate*, *thakaan*, aur din bhar focus nahi hota.',
    sfx: [{at: 0.83, name: 'pop'}, {at: 1.67, name: 'pop'}, {at: 2.6, name: 'pop'}, {at: 3.2, name: 'pop'}],
    render: (d) => (
      <Split dur={d} top={<TagStack title="What you notice" tags={[{text: 'Snoring', at: 25}, {text: 'Daytime tiredness', at: 50}, {text: 'Poor sleep', at: 78}, {text: "Can't focus", at: 96}]} />} />
    ),
  },
  {
    id: 'S08', kind: 'A', dur: 2.5, line: 'Toh ring ye pakadti kaise hai?', sfx: [{at: 1.0, name: 'pop'}],
    render: (d) => <ARoll dur={d} punch={1.12}><Emphasis text="KAISE?" delay={28} /></ARoll>,
  },
  {
    id: 'S09', kind: 'V', dur: 5.5, pip: 'br', line: 'Ring raat bhar body ke signals record karti hai, software unme *patterns* dhoondta hai, jo saans ki rukawat ki taraf ishara karein.',
    sfx: [{at: 0.2, name: 'tick'}, {at: 2.0, name: 'tick'}, {at: 3.67, name: 'tick'}],
    render: () => <><Background /><ProcessFlow title="How it works" steps={['Ring records signals', 'Software finds patterns', 'Flags disruptions']} at={[6, 60, 110]} /></>,
  },
  {
    id: 'S10', kind: 'V', dur: 4.5, transition: 'cut', line: 'Iske liye sirf *2 raaton* ka valid data chahiye, *10 din* ke andar.',
    sfx: [{at: 1.33, name: 'pop'}, {at: 2.33, name: 'pop'}],
    render: () => <><Background tint="blue" /><DayStrip title="What it needs" valid={[{index: 2, at: 40}, {index: 6, at: 70}]} big="2 nights" sub="of valid data within 10 days" /></>,
  },
  {
    id: 'S11', kind: 'V', dur: 4, transition: 'cut', line: 'Aur result seedha aapke *phone* ki health app mein.',
    sfx: [{at: 0, name: 'whoosh-soft'}, {at: 1.33, name: 'ding'}],
    render: () => (
      <><Background /><AppScreen app="Health app" section="Sleep" device="Ring connected"
        result={{label: 'Sleep apnea risk', title: 'Signs of breathing disruption', detail: 'Screens for signs of moderate to severe sleep apnea.', tone: 'bad', at: 40}}
        cta="Talk to a doctor" note="Risk screening · not a diagnosis" /></>
    ),
  },
  {
    id: 'S12', kind: 'A', dur: 3, line: 'Ab *asli baat*. Ye sirf ek naya feature nahi hai.',
    render: (d) => <ARoll dur={d} />,
  },
  {
    id: 'S13', kind: 'V', dur: 5.5, pip: 'br', line: 'Smart rings ab tak *steps aur sleep score* dikhati thi. Ab ye *regulated health screening* ki taraf badh rahi hain.',
    sfx: [{at: 2.3, name: 'whoosh-soft'}],
    render: () => (
      <><Background tint="good" /><BeforeAfter switchAt={75}
        before={{label: 'UNTIL NOW', title: 'Wellness tracking', items: ['Steps', 'Sleep score', 'Heart rate', 'Recovery']}}
        after={{label: 'NOW', title: 'Health screening', items: ['Sleep apnea risk', 'Regulator-cleared']}} /></>
    ),
  },
  {
    id: 'S14', kind: 'A', dur: 3.5, line: 'Wearables ki agli ladai battery ya display pe nahi, *health features* pe hogi.',
    sfx: [{at: 2.0, name: 'stamp', volume: 0.6}],
    render: (d) => <ARoll dur={d} punch={1.06}><Emphasis text="HEALTH WARS" delay={60} /></ARoll>,
  },
  {
    id: 'S15', kind: 'V', dur: 4, line: 'Lekin yaad rakho: ye *risk detection* hai, *diagnosis nahi.*',
    sfx: [{at: 1.5, name: 'impact', volume: 0.6}],
    render: () => <><Background tint="bad" /><NotEqual left="Risk detection" right="Diagnosis" at={45} note="It flags signs. A doctor diagnoses." /></>,
  },
  {
    id: 'S16', kind: 'S', dur: 4.5, line: 'Sirf *18+* adults ke liye, doctor ki jagah nahi leta. Aur India launch abhi *confirm nahi* hai.',
    render: (d) => (
      <Split dur={d} top={<StatementCard initials="!" speaker="The fine print" context="per Samsung" color="bad" statement="18+ only. *Not a substitute* for a doctor. *India launch: not confirmed.*" />} />
    ),
  },
  {
    id: 'S17', kind: 'A', dur: 3.5, line: 'Toh sawal ye hai: *kitni medical zimmedari* hum ek gadget ko dein?',
    sfx: [{at: 1.6, name: 'riser', volume: 0.25}],
    render: (d) => <ARoll dur={d} punch={1.08}><Emphasis text="AAPKI RAAY?" delay={70} /></ARoll>,
  },
  {
    id: 'S18', kind: 'A', dur: 3, transition: 'cut', line: '*Comment* mein batao, aur aise tech breakdowns ke liye *follow* karo.',
    sfx: [{at: 1.0, name: 'ding'}],
    render: (d) => <ARoll dur={d}><CtaPill text="Follow for tech breakdowns" delay={30} /></ARoll>,
  },
];

export const {Component: Reel003, frames: REEL003_FRAMES, scenes: REEL003_SCENES} = buildReel(scenes, {theme: 'cloud'});
