# reel-012 notes

## Job
Reel Radar job `j20261114-120251-a3e2` · "Right to Repair Laws Have Now Been Introduced in All 50 US States" · Hinglish · theme `paper` + variant `neon` · format/length/voice/music all `auto` · face `none`. Unattended build (autobuilder). No fallbacks.

## Fact-check (2026-11-14)
| Claim | Status |
|-------|--------|
| Right to Repair bills introduced in all 50 US states; Wisconsin was the last | ✅ iFixit News, Elizabeth Chamberlain, **24 Feb 2025** |
| By then 5 states had passed electronics repair laws (NY, CA, MN, OR, CO) | ✅ same article |
| "One in five Americans lives in a state that has passed Right to Repair" | ✅ same article |
| Manufacturers argued that repair information would expose trade secrets and endanger customers | ✅ same article (shown paraphrased, no quote marks) |
| Washington passed an electronics repair law in 2025 (6th state) | ✅ iFixit "Double Trouble…Washington Passes Two Right to Repair Bills"; in force 1 Jan 2026 |
| Texas HB 2963 signed June 2025, "the seventh state overall" for consumer electronics | ✅ iFixit, 23 Jun 2025 (applies to products sold after 1 Sep 2026) |
| 25.75% of Americans live in a state with an enforceable Right to Repair law as of Jan 2026 | ✅ PIRG / Fair Share, 1 Jan 2026 |
| Brief's framing "ab… introduce ho gaye" (just happened) | ⚠️ The milestone dates from **Feb 2025**, about 21 months ago. The reel dates it on screen and adds what happened since (WA, TX, 1 in 4+) so it isn't stale news |

## Decisions (V1)
- **Script rewritten** from the brief: it was thin and repetitive ("Yeh update iFixit source se confirm hai"). New shape: hook (50/50) → source → the last blank (Wisconsin) → the problem → what the law asks for → the pushback → twist ("introduced ≠ passed") → 5 → 7 laws → 1 in 4+ Americans → India CTA. I replaced the brief's ending ("Full story ke liye iFixit check karo") with a comment CTA. iFixit stays credited on screen (S02 source card).
- **Format:** story (milestone + what changed since). **Length:** ~67 s.
- **Voice:** auto + Hinglish → `hm_omega` 1.25×.
- **Theme:** `paper` from the job, which also fits "regulation / policy explainers" in the style table. Checked every scene in `neon` too.
- **Music:** `uplift` (a consumer win). Differs from reel-011 `hype` and reel-010 `news`.
- **The brief's shot plan:** the US map filling up is kept as the hero (S01/S03). I swapped the broken-phone split screen for a parts/manuals/tools ✗ checklist (no stock photos), and the scrolling states list for the tile map's counter.
- **US map as a tile grid** (equal squares), not a geographic outline: every state, including small ones like RI and DE, is readable in 9:16, and no boundary is redrawn.
- S10 compares two different measures, labelled precisely: "state passed a law" (Feb 2025, iFixit) vs "enforceable law in force" (Jan 2026, PIRG).
- No Apple/Google logos: the article names no specific opponent, so I didn't single any company out (fairness rule).

## Engine improvements
- New template **`USTileMap`** (`templates/USTileMap.tsx`): 50-state tile grid, layered fills (`'all'` diagonal wave or a list), `hold`, `dimAt` (tint earlier layers so a new layer pops), live `counter` (one or several layers, "7 / 50"), `pulse`, `stamp`, `legend`. Documented in `templates/README.md`.

## Stills
`storyboard/` (paper + neon) frames 170, 360, 540/560, 740, 940, 1120, 1280, 1490, 1610, 1840, 2000. Fixes made: counter showed "5 / 5" and "7 / 7" (now "/ 50", turns green when the layer completes); Wisconsin lights green so the last state stands out; S04 "SIRF COMPANY" moved down (Syne wraps the rows in neon) and lands on "sab"; S05 gets an "AAPKA DEVICE" beat to fill the empty half; S06 tags lost their quote marks (they're paraphrases) and were shortened so they don't wrap in neon. All text sits inside the safe zones with no caption overlap.

## Revisions
| Version | Date | Notes |
|---------|------|-------|
| v1-paper / v1-neon | 2026-11-14 | First build from the app request (worker renders). |
