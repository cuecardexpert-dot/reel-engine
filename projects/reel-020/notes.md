# reel-020 · notes

- Job: j20261120-180859 · idea ib-20261120-01
- Niche: indian-business · english · voice af_heart 1.1× · theme bharat · music news

## Decisions
- Format story/timeline (job option). Theme `bharat` (infrastructure, per profile). Music `news` (`serious` was used on reel-018, so I avoided back-to-back reuse). Faceless (`face: none`), so on-camera is 0%.
- Length auto: 84.3 s spoken, 89.1 s total. I kept the brief's full beat list; it lands just under 90 s.
- Built unattended with no plan approval pause (app job). scene-plan.md was written for the record.
- New template `CostWaterfall` (hero, S09): first estimate → add-on bars → hatched "not itemised" remainder → total, with a running counter. Documented in templates/README.md; catalog regenerated.
- One-off `DateField` in Reel.tsx (S05): an empty completion-date field with a blinking cursor and a "NO DATE YET" tag, so the RTI scene has a second beat and fills the frame.
- Logos: logo-fetch found nothing for NHSRCL and hit HTTP 429 (rate limit) on Wikimedia for BEML twice. Both appear as text only. JICA is named in text only.

## Fact-check (2026-11-20)
- ₹2,02,797 Cr revised (shown as ₹2.03 L Cr) vs ₹1.08 L Cr first estimate, ₹92,761 Cr spent by March 2026, and "date after award of all contract packages". These come from the NHSRCL RTI reply **as reported** (Deccan Herald / The Wire / Metro Rail Today, Nov 2026). I couldn't see the reply itself, so every scene says "as reported". The revised cost still awaits approval and is shown as an estimate (S13).
- Spend: I used the RTI's ₹92,761 Cr (Mar 2026). The fine print in S04 notes the Lok Sabha figure of ₹90,966 Cr (Jun 2026, different basis).
- Ministry break-up (taxes and cess ₹29,330 Cr, trains and signalling ₹16,500 Cr, inflation ₹19,084 Cr, land ₹16,695 Cr) is as reported (Business Today, ThePrint, Whalesbook). Base plus these items = ₹1,89,609 Cr. The remaining ₹13,188 Cr to ₹2,02,797 Cr is shown hatched as "Not itemised in reports". I made no claim about what it is.
- First stretch: the brief said Surat–Vapi. The latest reports (Statesman / Business Today Nov 2026, minister) say **Surat–Bilimora, ~50 km, 15 Aug 2027**. Spoken as "the first stretch, in Gujarat"; on screen as Surat–Bilimora, with a fine-print note about the earlier Surat–Vapi plan. Full line December 2029 is shown as a target, not an official completion date.
- BEML B28: built in Bengaluru with ICF, 280 km/h design speed, prototype early 2027 (BEML / Swarajya, Jun 2026). It is planned for launch per NHSRCL/Railways (DeshGujarat, Mar 2026). I did not claim the Japanese E10 order is cancelled.
- India–Japan dispute: NHSRCL withheld the records citing an NDA and the RTI Act exemption for information from foreign governments (as reported). The S06 note includes MEA's rejection of a former Japanese minister's claims, for balance.
- Funding: "Railways' budget, not a fresh JICA loan, will cover most of the overrun" is labelled "not officially confirmed" (Swarajya / Angel One, Mar 2026).
- Timeline history: foundation stone Sep 2017 (Ahmedabad); original target Dec 2023 (missed). Both are widely reported.

## Review (self-check vs brand/style-notes reel-019 row + IB notes)
- Fill the frame: S05 was a top-third card, so I added the DateField. I enlarged S01's bars. S11/S12 now show the full timeline (2017 → 2023 missed → 2027 → 2029) instead of one lonely item.
- Nothing static over 5 s: the auto-check flagged S05 (5.6 s), fixed with the DateField + tag beat. S09 (15 s) adds a bar every ~2–3 s with a running counter.
- Varied devices: bars, kinetic words, map, gauge, document, tug-of-war, tags, ≠, waterfall, before/after, timeline, open-items list. No device repeats except the Timeline continuing across S11–S12.
- Icons match meaning: open items use amber "?" (pending), with no green ticks anywhere. "Original target: Missed" is red.
- Each number is said once. ₹2.03 L Cr is spoken only in the hook; the waterfall shows it again visually but it isn't re-spoken. The ending says "estimate" without repeating the figure.
- Hero visual: CostWaterfall (new).
- Auto-check: 0 errors. Remaining warnings: S02 / S08 (kinetic word / ≠ scenes, measured before their second word lands) and S13 (3 short rows). These are accepted as short punch scenes.
- Fixed during review: S04 gauge showed "86.00%" (now `decimals={0}`). S05 `expected` text ran off screen (moved to a RegulatorOrder `matter` line). S01's small print overlapped the bar labels, and its ₹2.03 label touched the title. The CostWaterfall labels collided with the amounts, so I redesigned it to name left / amount right on each row.

## Revisions
- **v2 · job j20261120-180859 · "Punchier hook" (2026-11-20).** Only S01–S02 changed.
  - S01 now says "One lakh crore… now over two lakh crore! India's bullet train bill nearly doubled." It opens on the number and rounds it in speech (over 2 is still accurate for 2.03). The caption and bars keep the exact ₹1.08 → ₹2.03. Before, it read the decimals aloud ("one point zero eight…").
  - S02 now says "Finish date? None! Why?" (it was "And still, no finish date. Why?"). On screen: a big NONE stamp (kicker "Official finish date") from frame 0, and WHY? lands just before it is spoken. Hook is about 3.5 s, down from about 5 s; total 88.4 s (was 89.1 s).
  - Review: sheet re-checked. S01 bars fill the frame. The S02 still is clean, with both stamps fully visible. Other scenes are unchanged and the visuals are unchanged.
  - QA: the auto-check flags every letter of the rotated, oversized S02 stamps as "cut off by its box". The still shows nothing clipped, so this is a false alarm, passed with --qa-ok.

- QA override (2026-11-20T13:17): S02 stamp letters (rotated, 240-300px) flagged as cut off; still shows NONE/WHY? fully visible
  - S02: text cut off by its box — "E" at [722,419,892,697]
  - S02: text cut off by its box — "?" at [809,822,956,1133]

## Rating v2 · 5.5/10 · Don't post (2026-11-20)

> Great number and a real RTI receipt, but the reel has no face and blank frames, and it contradicts its own 'no end date' hook.

- **Hook 6/10**: Frame 1 is a faded half-chart showing only ₹1.08. The doubling lands at about 1 s. The voice never uses 'bullet train' or a viewer stake until S03, and 'no end date' only arrives at 0:07.
- **Story 6/10**: The 'why no date' loop gets answered at 0:28 (S05). S12 then gives December 2029, which undercuts the premise. The ending 'still an estimate' is a soft recap, not a consequence.
- **Visuals 5/10**: There's no A-roll or face at all. 0:34 and 0:40 are nearly blank cream frames. S09 and S11 use tiny text across a third of the screen. The gauge repeats for 9 s.
- **Pacing 5/10**: Gauge 0:16–0:25 and RTI 0:28–0:31 sit almost static. S09 runs about 15 s as one slowly growing table. 88 s feels long for the info delivered.
- **Clarity 5/10**: 'None' finish date vs 'December 2029' is contradictory. The gauge jumps from 34% to 86% without explanation. S09 crore figures can't be read at phone size.
- **Polish 5/10**: Sources are shown, but at microscopic size. Partial caption fragments ('the money go?', 'was never the') read awkwardly. Small italic labels in S10 and S11 are unreadable. The style is consistent and inside safe zones.

Works: The S01 ₹1.08 → ₹2.03 bar compare with the ~1.9× badge is instantly clear and the right opening number. · The S05 RTI reply card is a real proof artefact quoting the actual wording with its source.

Top fixes:
1. **S01 / 0:00–0:02**: Frame 1 shows a faded ₹1.08 bar only. 'Bullet train' and 'no end date' aren't on screen together until 0:07. → Start with both bars and the ~1.9× badge already in motion at frame 1. Put a 'NO FINISH DATE' stamp on the same screen. Open the voice with 'India's bullet train now costs ₹2 lakh crore, and has no finish date.'
2. **S06–S08 / 0:34–0:49**: 0:34 and 0:40 are almost empty frames. S08's 'First estimate ≠ Full price' floats in white space. These are dead stretches mid-reel. → Have S06's India vs Japan cards appear on the first word and S07's REFUSED stamp land at the cut. Swap S08 for a real ministry quote card. Add pip or A-roll punch-ins to fill the frame.
3. **S09 + S11–S12 / 0:52–1:25**: The 15 s table has tiny rows. 'December 2029' contradicts the 'no end date' hook, and the ending is a recap. → Show S09 as 4 big stacked bars, one per beat, each figure ≥80 px. Frame 2029 as 'a minister's target, not an official date'. End on what to watch in 2027 and what's at stake for taxpayers if it slips again.
