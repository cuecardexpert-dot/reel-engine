# reel-007 — Touchscreen MacBook Pro teardown

**Requested from the app** (job `j20261113-204232-bd9a`, via Reel Radar) · Hinglish · theme `newsprint` · voice `hm_omega` 1.25× · ≈85.6 s · 15 scenes

## Story
iFixit took apart Apple's first touchscreen MacBook Pro (PROLED XDR). Good news first: the whole lid comes off easily (three-screw hinges, simplified cable brackets). The twist is inside. The panel can't be replaced on its own, and separating it cracked the OLED and touch layers. MagSafe is easy to remove, but USB-C repairs mean pulling the logic board, and HDMI, the SD reader, storage and memory are soldered. The glowing logo sits behind the display panel. The good parts: the battery is removable and a board swap just works. iFixit's score is 5/10 (+1 vs the M5 model).

## Brief → reel
The brief's script only covered the lid ("3 screws + simplified brackets") and padded the rest with meta lines ("yeh claim exactly utna hi hai jitna source mein…"). Those lines are not viewer-facing, so they were dropped. The reel uses the full verified teardown from the cited source instead. The brief's shot plan (screws highlighted → brackets → lid lifts off) is kept as S03.

## Fact-check (2026-11-13)
| Claim | Status |
|-------|--------|
| First touchscreen MacBook, "MacBook Pro with PROLED XDR display", unveiled late Oct 2026 | ✅ The Register |
| iFixit teardown | ✅ The Register, MacRumors (Nov 10) |
| Entire lid comes off relatively easily; three-screw hinges; streamlined display-cable brackets | ✅ The Register |
| Panel alone can't be replaced; separating it delaminated the glass and cracked the OLED + touch layers | ✅ The Register |
| Repair may be costlier than expected | ✅ The Register (wording kept as "ho sakta hai" / "may cost more"; **no prices**, none in sources) |
| MagSafe: two screws and a bracket | ✅ The Register |
| USB-C ports need logic-board removal | ✅ The Register |
| HDMI, SDXC reader, storage, memory soldered | ✅ The Register |
| Logo lit by an LED strip along one edge through a diffuser; behind the display panel, so near-impossible to repair | ✅ The Register |
| Battery hard to remove but removable | ✅ The Register |
| Board swap: Repair Assistant recognised battery, display, Touch ID; touch needed no calibration | ✅ The Register, MacRumors |
| iFixit score 5/10, one point higher than M5 MacBook Pro | ✅ The Register |
| Brief: "out-of-warranty repairs expensive for common ports and screens" | ⚠️ Softened to "mehenge pad sakte hain" (may be expensive), since no prices were published |
| Screen size / chip | ❓ Not stated in sources, so left out |

## Decisions
- **Theme:** the job asked for `bold`, which isn't one of the 9 themes. I used `newsprint` because it's the boldest look (Anton condensed, black + red, stamps) and suits a "teardown just dropped" news story. To be confirmed by the user (style-notes open question).
- **New template `DeviceTeardown`** (hero, 4 views: lid / layers / ports / logo). It's a neutral laptop illustration with no Apple shapes; the only brand mark is the real Apple logo via `<Logo>`. Added to `templates/README.md`.
- Logos: iFixit fetched from Wikidata (Q984913); Apple from the existing library (Simple Icons).
- No real teardown photos: iFixit images are copyrighted, so I used illustrations instead.
- S09 pill "Not replaceable on their own" is my wording for "soldered to the board".
- Fixes from the still check: removed the S01 face bubble (it covered the headline card); the crack now happens on "alag" (separation) instead of after the scene ends; the CRACKED stamp moved below the stack; the MagSafe module no longer slides off-screen; the logo scene uses a hatched "sealed behind the display panel" layer so the logo stays visible.
- Music `night-pulse-90` at 0.3, ducked under the voice (same as reel-005/006).

## Revision history
| Version | Date | Notes |
|---------|------|-------|
| v1-newsprint | 2026-11-13 | First build from the app request. Faceless draft (A-roll placeholders), Hindi AI voice, music, SFX. |
