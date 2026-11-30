# reel-015 notes · BSNL 4G live, loss widens to ₹1,532 crore

Job `j20261119-225814` (app, Ideas → Create reel; idea `2026-11-19-bsnl-completes-100-000-site-4g-rollout-yet-quarterly-loss-wi`). Built unattended by the auto-builder on 2026-11-19.

## Decisions
- **Niche:** indian-business. Radar category "Business Mystery / Telecom"; the job asked for `story`, which matches the profile table.
- **Theme: `bharat`.** PSU telecom plus a national 4G network fits "economy / infrastructure". The last Indian Business reel on bharat was reel-005, so it isn't a back-to-back repeat. Also reads fine in `paper` if you want a policy look.
- **Music: `news`** (tense mystery). The last reels used tech / terminal beds, so this isn't a repeat.
- **Voice:** auto → Hinglish `hm_omega` at 1.25× (language default). Length auto: the script runs 81.6 s, inside 60–90 s.
- **Face: none.** On camera is 0% by request. Visual change every 4–9 s, with a different template per beat.
- **Script:** used the user-edited script from the job as written. The one addition is in S09: "yaani har user se kamai", because ARPU is jargon for most viewers.
- **New reusable hero `CapexGap`** (templates/): cost lands every period while revenue ramps, and the hatched gap is the loss. It is clearly labelled **illustrative** on screen, because BSNL does not report a separate depreciation figure.
- **Engine improvement:** `LineChart` gets `ticks="plain"` (full Indian-grouped numbers) so values already in crore don't show as "₹1.1K".
- The "taxpayer" ending is backed on screen by the reported ₹3.22 trillion (₹3,22,000 crore) across 3 revival packages. It is framed as a what-to-watch question, not a prediction.

## Fact-check (2026-11-19)
Both sources are news reports: tele.net (18 Nov 2026) and Mint (17 Nov 2026, read via allpress.in). I found no BSNL filing or PIB release online, so every number on screen is labelled "as reported".

| Claim | Status | Note |
|---|---|---|
| Net loss ₹1,532 Cr (Jul–Sep 2026, consolidated) | Verified (2 reports) | tele.net: Rs 15.32 bn |
| Year-ago loss ₹1,106 Cr | Verified with a caveat | Both reports give ₹1,106 Cr. Q2 FY26 was **originally** reported as ₹1,357 Cr (Mint / Angel One, 2025). FY26 was restated after the BBNL merger, so ₹1,106 Cr is the restated comparison. The S02 footnote says this. |
| Previous quarter ₹1,280 Cr | Verified | Mint, tele.net |
| Revenue ₹5,032 Cr, −4.1% YoY (−5.2% QoQ), fibre / fixed access the main drag | Verified | |
| Consumer mobility ₹2,455.6 Cr, +9.4% YoY | Verified | Shown as ₹2,456 Cr. "4G kaam karna shuru" is our reading, phrased as a question on screen ("4G CHAL PADA?"). |
| Expenses ₹7,732.7 Cr, +8.8% YoY; D&A, network and employee costs | Verified | No separate depreciation number, so none is shown |
| ARPU: BSNL ~₹108, Airtel ₹271, Jio ₹218.8, Vi ₹198 | As reported | Periods are not stated; shown with "approx, as cited, periods may differ" |
| 4G across 1,00,000 sites | Verified (2 reports) | |
| 3 revival packages, ₹3.22 trillion | As reported (Mint) | |

## Checks
- Logos fetched: BSNL (Commons), Airtel, Vodafone Idea (Wikidata); Jio was already in the library.
- `tsc` is clean for the new files. I checked stills for every scene in `storyboard/` and fixed these issues:
  - S02 axis showed "₹1.1K"; now uses plain ticks.
  - S03 repeated the fibre point and showed a broken "▼ -main drag" chip.
  - S04 cards were in the wrong order for "Lekin".
  - S07 LOSS chip overlapped the columns.
  - S10 labels wrapped into the title.
  - S11 kicker sat beside the word instead of under it.
- Not rendered here; the worker renders `v1-bharat.mp4`.

## Revisions
| Version | Date | Request | Change |
|---|---|---|---|
| v1 | 2026-11-19 | New reel (app job) | First build |

## Flags for you
- This is the Indian Business account's first reel with the new business templates (EarningsCard). Feedback on the bharat look and the `news` bed goes to `niches/indian-business/style-notes.md`.

## Rating v1 · 4.7/10 · Don't post (2026-11-20)

> There's a smart insight about depreciation coming before revenue, but it's buried under a blank opening and five dead frames, so nobody stays long enough to hear it.

- **Hook 3/10**: Frames at 0.1–2 s show only an empty bharat background and a tiny source line. The ₹1,532 cr and the BSNL name only appear around 4 s.
- **Story 6/10**: Clear question and a good mechanism (depreciation first, revenue later), with a what-to-watch ending. The middle is a flat list of numbers with no real turn after 0:34.
- **Visuals 5/10**: Mostly the same card style, and the money-stack ghosts are decoration. The S07/S08 chart is 'illustrative', not BSNL data. There is no real headline or filing screenshot, and nobody on camera.
- **Pacing 4/10**: Near-blank frames at 0:00–0:03, 0:16, 0:34, 1:01 and 1:10, plus a flat orange screen at 0:25. Scene entrances are too slow for a fast hook.
- **Clarity 6/10**: The logic is easy to follow. The chart labels (₹1,131/₹1,513) don't match the spoken ₹1,106/₹1,532 mid-animation. 'Illustrative' and '~₹108' weaken trust.
- **Polish 5/10**: 'SASTA' is cut off at 1:16. Chart and source text are tiny on a phone. The large empty lower half makes cards look small. Captions sit consistently and inside safe zones.

Works: The mechanism beat at S07–S08 ('Tower aaj, customer kal', depreciation first and revenue later) is a genuinely clear insight. · The ending at S10–S11 sets up something to watch: mobile revenue growth vs cost growth, or the taxpayer pays. It is not a summary.

Top fixes:
1. **S01 / 0:00–0:03**: The first frame is empty and the ₹1,532 cr reveal arrives around 4 s, so scrollers leave before anything appears. → Show '₹1,532 CRORE LOSS' plus the BSNL logo and '4G aa gaya, phir bhi?' fully set at frame 0, with motion on it. Drop the count-up from 0, or start it near the final value.
2. **0:16, 0:25, 0:34, 1:01, 1:10 (S03/S05/S09/S10 entrances)**: Each new scene opens on a blank or flat orange frame for 1–2 s, which creates dead air five times. → Make every scene's main element visible within 0.2 s, and replace the orange wipe with a quick cut and whoosh. Bring the ARPU rows and race bars in already full, then animate them.
3. **S03 / S07–S08 / 0:19 and 0:49**: There is no real proof artefact, and the key chart is labelled illustrative rather than BSNL data. The whole reel is the same card style. → Add a real Mint headline or a crop of the results filing in S03. Rebuild S08 from BSNL's actual depreciation vs revenue numbers across quarters. Enlarge chart labels to at least 32 px and fill the lower half of the frame.
