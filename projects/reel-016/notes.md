# reel-016 notes · Solar power wasted, yet more coal?

Job `j20261120-082640` (app, Ideas → Create reel; idea `ib-20261014-01`). Built unattended by the auto-builder on 2026-11-20.

## Decisions
- **Niche:** indian-business. Job format `story`.
- **Language: English.** The brief script was written in Hinglish, but the job's language is `english`, so I adapted it to English rather than translating word for word. Voice `ai-male` → `am_michael` at 1.1×.
- **Length:** the job asked for ~60 s. A full adaptation ran 88 s, so I cut it to 11 lines (~66 s, inside 60 s ±10%). What was dropped: the "16 July" date in the voice (still on screen), the spoken hydro mention (kept as a fine-print line), and the 1–2 GW figure in the voice (on screen in S08).
- **Theme: `paper`.** This is a planning / policy story (the CEA's coal plan). The last Indian Business reel used `bharat`, so this avoids a back-to-back repeat. `bharat` (infrastructure) would also fit.
- **Music: `serious`.** Policy story, no wins. The previous reel used `news`.
- **Face: none.** On camera is 0% by request. Visual change every 4–6 s; S04 (12 s) is split into 3 beats.
- **New reusable hero `DayCurve`** (templates/): a 24-hour demand line against a solar hump. The sun moves across and sets into a moon. Zones hatch the midday surplus (curtailed) and the evening gap. It is labelled **illustrative** on screen, because no single dataset covers midday curtailment and evening shortages hour by hour for these months.
- **Fixes applied from the research caveats:**
  - Curtailment is explained as a grid constraint ("Transmission fell short"), not as plain "waste". S02 uses "SOLAR WASTED" only as the hook's shorthand.
  - The shortage is described as an evening shortage that was small (~1–2 GW, monthly peak met), not a general shortage.
  - 105–150 GW is a revised total versus 97 GW, not 105–150 GW extra. It is said and shown as the CEA chief's estimate, not an approved plan.
  - No 231 / 307 GW totals are on screen.
  - The renewables balance line ("~50 GW a year will continue") is on screen in S04.
- **Left out (unverified):** coal stocks 32 → 85 plants, "14% solar held back in Apr–Jun", the NEP 2018 "U-turn", and hydro percentages.

## Fact-check (2026-11-20)
The CREA PDF itself was not readable. Every CREA number is labelled "as reported" with the outlet's name.

| Claim | Status | Source |
|---|---|---|
| 1,835 MU curtailed Jul–Aug 2026 (1,462 solar + 373 wind) | Verified, as reported (several outlets agree) | CREA snapshot via Business Today, TaiyangNews, The Edge, NewsBytes |
| 4.2% of solar curtailed | As reported (some outlets say "over 4%") | Business Today, The Edge |
| Peak 270 GW on 16 July 2026, vs ~230 GW a year earlier (+18%) | As reported | CREA via TaiyangNews / Business Today |
| 97 GW new coal planned by 2035 | Verified | CEA study (2025), Reuters, Down To Earth, Outlook Business |
| "Now, probably it will go up to 105 GW or even 150 GW" (13 Oct 2026, 20th India Energy Summit) | Verified wording (Reuters) | OilPrice / Engineering News (Reuters), KNN |
| ~50 GW/yr renewables to continue | Official statement | KNN, Reuters |
| 9.1 GWh BESS operating vs ~151 GWh tendered | As reported (single secondary source for 151) | CREA via TaiyangNews |
| ~1–2 GW shortage in non-solar hours, Aug 2026; monthly peak met | As reported (broker report, CEA data) | Antique via ANI / Tribune |
| Coal ~two-thirds of generation, Jul–Sep 2026 | As reported | CREA via Business Today |

## Checks
- `tsc`: clean for the new files.
- Logos: none needed. The only bodies named (CEA, CREA, Grid-India) are public institutions, and the rules forbid emblems.
- I checked stills for every scene (`storyboard/`) and fixed these issues:
  - S02 "CLEAN POWER WASTED" overflowed the frame and the kicker sat beside it; now "SOLAR WASTED".
  - S03 value labels wrapped into the title.
  - S06 zone chip wrapped and covered the demand line, and the stamp collided with it. DayCurve chips now sit under their hatch and the stamp sits higher.
  - S08 the moon was invisible; it is now a crescent.
- Not rendered here; the worker renders `v1-paper.mp4`.
- A stale `assets/vo/reel-016/S12.wav` is left over from the first, longer voice pass. It isn't in the manifest and isn't used.

## Revisions
| Version | Date | Request | Change |
|---|---|---|---|
| v1 | 2026-11-20 | New reel (app job) | First build |

## Flags for you
- This is the first Indian Business reel voiced in English. Tell me whether English or Hinglish suits this account.

## Rating v1 · 5/10 · Don't post (2026-11-20)

> Smart story with a great twist line, buried under a blank opening and too many empty stamp slides. Fix the first 3 seconds before anything else.

- **Hook 3/10**: 0.1–2 s is a blank paper page with only a tiny source line. The 1.8 bn number only lands around 3–4 s. Nobody stops for an empty frame.
- **Story 7/10**: Strong question (wasted solar but more coal?) with a clear answer (the clock) and a real twist (clean energy ≠ power on demand). Ends on what to watch. The viewer stake is thin.
- **Visuals 5/10**: The 1.8 bn, the CEA quote and the day-curve mechanism carry real information. But the stamps at 0:10, 0:28 and 0:52 sit on empty pages, and one curve chart runs about 18 s.
- **Pacing 5/10**: The opening is dead for about 3 s. From 0:31 to 0:49 it is the same curve chart with small overlays. Several stamp scenes are filler beats. No A-roll or punch-ins to break the rhythm.
- **Clarity 6/10**: Easy to follow and sources are shown. But 95 GW counts up to 97 GW (0:19 vs 0:22), so it reads as two numbers. Source lines are too tiny to read.
- **Polish 6/10**: Captions are clean and inside safe zones. Grey 'emphasis' words (0:10 'more coal', 0:40 '9.1 GWh', 0:61 'wires') look dimmed, not highlighted. Lots of empty upper frame.

Works: The S05–S08 day-curve mechanism (midday solar cut, evening shortfall) makes 'why coal' visible in one chart. · S10's 'Clean energy ≠ Clean power on demand' is a sharp, shareable twist line.

Top fixes:
1. **S01 / 0:00–0:03**: Frame 1 is an empty page. The hook number and the question appear late, and the voice opens with setup ('In July and August'). → Show '1.8 bn units WASTED' plus the coal question on frame 1, already moving. Rewrite the voice to lead with the shock: 'India threw away 1.8 billion units of solar — and wants MORE coal?'
2. **S02 0:10, S04 0:28, S09 0:52**: Stamp-only scenes ('SOLAR WASTED', 'ESTIMATE', 'ON COMMAND') on empty pages are punch filler. They add no information. → Replace them with real content. For S02, use a headline card of the CEA coal story. For S04 'ESTIMATE', overlay it on the quote card. For S09, use a coal-share bar ('~2/3 of Jul–Sep power') filling the frame.
3. **S05–S08 / 0:31–0:49**: About 18 s on the same curve chart with minor overlays. It feels static, and the 95→97 GW count-up at 0:19 also confuses. → Split it into two different devices: punch in on the midday cut, then a dark 'after sunset' version with the shortfall number big. Show 97 GW from frame 1, with no count-up.
