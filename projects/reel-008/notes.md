# reel-008 — Car subscriptions on top of record payments

**Requested from the app** (job `j20261113-211854-97a9`, via Reel Radar) · English · theme `cloud` · voice `af_heart` 1.1× · ≈84.7 s · 14 scenes

## Story
New-car payments in the US hit a record $787/month (Edmunds, Q3 2026), and some automakers now charge monthly for features already built into the car. Volkswagen offered UK ID.3 owners +27 hp (201 → 228) for £16.50/month; an Edmunds analyst's Subaru needs a subscription for remote start and location, which his 2024 F-150 had free; BMW tried paid heated seats and dropped it in Sept 2023. Drivers are cooling off (86% → 68% willing to pay for connected services). Why carmakers keep going: "if even anybody signs up, they make money."

## Brief → reel
The brief's script was a thin, hedged Hinglish draft built on one generic fact ("new cars increasingly require subscriptions") with meta lines like "Supported fact ke mutabik…". Those lines aren't for viewers, so I dropped them. The reel uses the specific, checkable facts from the cited Fortune article instead. The brief's hook ("features ke liye subscription?"), shot ideas (dashboard with glowing icons, subscription icon, phone/app) and ending ("Kya yeh change theek hai? Comment mein batao") are kept as S01, the FeatureLocks car screen and S14.
**Language:** the job says `english`, so the script and voice are English (af_heart), even though the brief draft was in Hinglish.

## Fact-check (2026-11-13, source: Fortune, Nov 4 2026)
| Claim | Status |
|-------|--------|
| Average financed new-car payment $787 in Q3 2026, up from $756 a year earlier (Edmunds) | ✅ Fortune |
| "Record" payment | ✅ Fortune headline ("a record $787 average payment") |
| Average loan rate near 7% | ✅ Fortune |
| VW "Power on Demand", ID.3 Pro / Pro S, UK, 2025: £16.50 (~$22)/month, 201 → 228 hp; extra 27 hp already in the hardware | ✅ Fortune (also widely reported in 2025) |
| VW: customer feedback "has been positive" | ✅ Fortune; shown on screen (S07) for fairness |
| BMW heated-seat subscription: UK, Germany, South Korea, never the US; dropped Sept 2023 | ✅ Fortune |
| Subaru: location + remote start need a subscription; his 2024 F-150 had both free | ✅ Fortune, quoting Edmunds' Ivan Drury about his own cars. Phrased as "an Edmunds analyst says his Subaru…", not as a rule for all Subarus |
| S&P Global Mobility Connected Car Study: 68% (2025) would pay for connected services, down from 86% (2024) | ✅ Fortune |
| Drury quote: "There's huge backlash, but at the same time, if even anybody signs up, they make money." | ✅ Fortune |
| Brief: "new cars increasingly require subscriptions" | ⚠️ Edmunds says it doesn't formally track how widespread this is. Softened to "**some** automakers" |
| Brief caveat: "consumers report frustration" | ✅ Kept as the survey drop plus the quote, with no invented numbers |

## Decisions
- **Theme:** the job asked for `clean`, which isn't one of the 9 themes. I used `cloud` (light, clean SaaS look, white cards, indigo), which fits consumer tech too. Added to the open questions in style-notes.
- **New template `FeatureLocks`** (hero): a generic in-car screen with feature tiles that appear, lock (padlock drops, price tag lands), unlock (value counts up) or show "✓ Free". Options for header logo and notes/stamp. It's a neutral illustration, not any carmaker's UI. Added to `templates/README.md`.
- **Engine improvement: caption timing `spoken` mode.** Captions and `wordAt()` beats used to be timed by caption characters, so number-heavy lines ("$787", "£16.50", "2024") ran ahead of the voice. `buildReel({timing: 'spoken'})` and `wordAt(..., 'spoken')` now weight digits and currency/percent symbols by how long they take to say. It's opt-in, so earlier reels are unchanged.
- Logos: Volkswagen, BMW, Subaru, Fortune from Wikidata; Edmunds from a Commons search (not used on screen). BMW's Wikidata logo is the "BMW GROUP" wordmark, which I kept (never redraw logos).
- No Ford logo on the F-150 tiles. It's only a comparison point in the analyst's quote.
- Fixes from the still check: FeatureLocks tiles now use a CSS grid (flex-wrap was stacking them in one column); price tags moved into the tile text so they don't cover icons; BarCompare labels shortened (201 / 228, "+27" badge) because "201 hp" wrapped; removed the S03 face bubble, which covered the subline; the S01 kicker no longer repeats "Fortune" next to the logo; the S07 VW lower third now lands mid-line instead of at the cut.
- On-camera ≈31%, below the target, because this is a faceless draft with number-heavy beats. pip suggestions are in scene-plan.md.
- Music `night-pulse-90` at 0.3, ducked under the voice (same as reel-005 to reel-007).

## Revision history
| Version | Date | Notes |
|---------|------|-------|
| v1-cloud | 2026-11-13 | First build from the app request. Faceless draft (A-roll placeholders), English AI voice, music, SFX. |
