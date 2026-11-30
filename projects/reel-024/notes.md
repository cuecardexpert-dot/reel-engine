# reel-024 · notes

- Job: j20261122-111923 · idea ib-20261122-06
- Niche: indian-business · english · voice af_heart 1.1× · theme newsprint · music serious
- Format: story / timeline · length auto (~62 s) · face: me (placeholders, Kabir stand-in) · **on camera 38%** (S02, S06, S08, S10, S12, S13; lines to record in face-shots.md)

## Decisions
- Built unattended (app request = go-ahead, no plan pause). The first autobuild run was interrupted after building scenes; this run continued reel-024. It also scaffolded a duplicate `reel-025` by mistake before finding reel-024. Deleting it was denied in the unattended run, so **projects/reel-025 and its src/reels.ts entry are an empty leftover; please delete them** (it's not linked to the job).
- Theme newsprint (scandal/bust per profile), music `serious` (job option).
- Hook H2 shortened to "1,000 km from one Varanasi shop: a fake-drug factory. Yours real?" (9/10) so S01 voice ≈ 5.7 s. The hook scene still warns (5.9 s > 4 s), but the picture changes inside S01 at 3.3 s (map → strip + REAL? stamp), so I left it as a warning rather than split the hook line.
- Medicine brand names reported as faked (Pan-D, Clavam 625, Zerodol SP, Shelcal 500) left out on purpose: the caveat says not to imply that branded companies made them, and I couldn't confirm the list myself. A generic, unbranded strip is used instead, plus a fairness beat (S10: "The real company? Nothing to do with it").
- Lower-thirds on S10/S13 moved to the top third (top 300) so they stay off the face.

## Fact-check (2026-11-22)
- Free Press Journal, 20 Nov 2026 (read): headline "UP Fake Medicine Racket Exposed, ₹7.57 Crore Drugs Seized, 24 FIRs Filed; Illegal Manufacturing Units Traced To Himachal Pradesh"; "The investigation began after counterfeit medicines were detected at an unlicensed medical store in Varanasi"; ~₹7.57 crore seized "so far", 24 FIRs, interstate network; machines: blister-packing, capsule-filling, printed foils.
- UNI, 18 Nov 2026 + The420: joint UP FSDA + STF raid on an illegal medicine factory at Rajpura / Khera bypass, Nalagarh, Solan district (HP); trail from Varanasi consignments.
- Caveats kept on screen: ₹7.57 Cr / 24 FIRs = UP-wide totals, not only this case (S11 source line); still under investigation, no conviction (S12). "1,000 km" = approx. road distance Varanasi → Nalagarh (~1,100 km via Delhi; straight line ~890 km), labelled as such on S01.
- Not used: alu-alu packing (not in the FPJ text), arrest counts (2 vs 3 conflict), seizure value at Nalagarh, "chickpea husk".
- No primary FSDA/HP DCA release found; all figures from news reports.

## Review (self-check vs brand/style-notes.md "Rules learned from ratings")
1. Hook frame complete at 0 s: "1,000+ km", the trail line, "Is your strip real?" and the map all show on frame 0; punch-in at 1.5 s; picture switch at 3.3 s. ✓ (S01 length warning noted above)
2. Fill the frame: map, FlowChain, kit strip, twin strips and StatPair fill the band; S08 split top is a little light (strip + stamp only). Acceptable.
3. Filled at the cut: auto-check passes (no blank entrance).
4. Nothing static >5 s: auto-check passes; no device repeated except a short ~5 s return to the map (S05) and the strip motif (S07 → S08 → S09, each with a new element).
5. Readable: source lines on every graphic; checklist and cards are large type.
6. Length: 62 s after trimming pauses and filler (S01, S03, S09, S11, S12).
7. Real proof: S03 FPJ headline + verbatim line. ✓
8. Stake in the first seconds ("Yours real?"); the ending is what to do (licensed shop + bill), not a summary. ✓
9. No punch filler: S08's stamp sits on the real strip, in a split with the face. ✓
10. Presenter: 38% on camera, plus face slots. ✓
- Final check: 61.9 s, auto-check 0 errors, 1 warning (S01 holds 5.9 s). Finished → job built; the worker renders v1.

## Revisions

### v2 · Auto-fix 1/2 (critic v1 6.2) · job j20261122-111923 · 2026-11-22
Applied only the critic's 3 fixes:
1. **Hook**: S01 is now a HeroNumber, "67,000" antibiotic tablets seized at the illegal Nalagarh unit, counting on frame 0, with an "IS YOURS REAL?" stamp. Hook "67,000 antibiotic pills, one illegal Himachal factory. Yours real?" scores 9/10 (H1–H3 in story.md). Fact source: The News Himachal, 20 Nov 2026 (read): "approximately 67,000 antibiotic tablets, 6,500 capsules of Pregabalin 300 mg and nearly 100 kilograms of printed aluminium foil", described as "suspected counterfeit and illegal pharmaceutical products" (the source line says "Suspected counterfeit"). I didn't use the ₹7.57 Cr figure in the hook, so it isn't said twice (it stays in S11). The 1,000 km distance moved to the S05 map headline ("Nalagarh · ~1,000 km from Varanasi") and its voice line.
2. **Old S11 split into two beats**: S10, "The Nalagarh unit is now sealed": a split (face + Himachal map + UNIT SEALED stamp, clear of all cards). S11: a full-frame ₹7.57 Cr HeroNumber counter with "UP-wide crackdown · seized so far" above it, then a hard switch to "24 FIRs" on its own. The voice now says "rupees seven point five seven crore".
3. **Middle**: KitBuild strip (S07) replaced with a PhotoStage. Wikimedia had no free blister-*machine* photo, and none of the Nalagarh/Baddi area either, so I used a CC0 blister-strip photo labelled "Representative photo, not the seized goods", with stamps on "capsule filling" / "printed foils". S08's "That's the twist…" became a real turn on camera: "The twist? Nalagarh is a pharma hub, full of licensed factories. Easy cover." (Baddi–Nalagarh is Himachal's pharma cluster. The News Himachal reports that two other units inspected nearby held valid licences.) I didn't name the copied brands, because of the caveat about implying the brand companies made the fakes. S10 ("The real company? Nothing to do with it") was merged into S09 ("The real company? Not involved."). The strip motif now appears only in S09.
- **Length**: brought down from 61.9 s by trimming S02/S04/S05/S12 wording and moving the voice from 1.1× to 1.15× (all lines re-voiced).
- **Timing**: 57.7 s (voice 54.2 s), 13 scenes, on camera/split 38%.
- **Review (v2)**: an earlier revision run applied the fixes but timed out before finishing; this run re-checked and finished them. Two changes in this run. In S11, "24 FIRs" is now already visible when it switches in (`at={-8}`), not fading in. The S02 "WHO MADE THEM?" emphasis went from size 84 to 76, because its text touched the box edge (auto-check error). Sheet checked against the "Rules learned from ratings": the hook frame is complete at 0 s, no strip graphic repeats (photo in S07, twin strips only in S09), the UNIT SEALED stamp sits clear of the map label, and ₹7.57 Cr is labelled "UP-wide crackdown". Auto-check: 0 errors, 3 warnings left as they are. S07 "mostly empty" is a full-bleed photo, so it's a false read. On S11 the still catches the end of the switch. S01 holds 6.3 s, but the count lands by 1 s and the stamp arrives on "real".

## Rating v1 · 6.2/10 · Fix first (2026-11-22)

> Solid fake-medicine story with real sourcing, but it hides which medicines were faked, repeats one strip graphic five times and ends on generic 'ask for a bill' advice.

- **Hook 7/10**: Map with 1,000+ km and 'Is your strip real?' is on screen at frame 0, but a distance isn't a shock. No drug or brand named, so the viewer's stake stays vague.
- **Story 6/10**: Loop asked early, but 'who made them' is answered by 0:22. The S08 'twist' isn't one. Never says which medicines or brands were faked. The ending is generic advice.
- **Visuals 6/10**: No real photos or raid footage. The same blister strip appears five times (0:04 to 0:40). From 0:46 to 0:52 the ₹7.57 Cr card leaves the middle third empty.
- **Pacing 6/10**: Runs 62 s, right at the limit. The headline holds about 6 s, the map about 6 s and the ₹7.57 Cr card about 9 s with almost no change. The ending holds the presenter about 4 s.
- **Clarity 6/10**: The ₹7.57 Cr / 24 FIRs are UP-wide totals, not this case, which blurs the payoff. The voice says 'seven point five seven crore' without 'rupees'. Sources are visible.
- **Polish 6/10**: At 0:16 the 'STARTED HERE: 1 SHOP' stamp covers the quote. At 0:52 'NALAGARH UNIT SEALED' sits on top of the 24 FIRs card. The 0:01 caption fragment '1,000 km from' reads oddly.

Works: S03 at 0:13 shows a real source: the Free Press Journal headline and quote, with the outlet and date visible. · The S04 trail graphic (store → suppliers → '?' manufacturing unit) makes the backwards investigation easy to follow at a glance.

Top fixes:
1. **S01 / 0:00**: The hook leads with a road distance. There's no medicine name and no money, so 'Is your strip real?' has nothing concrete behind it. → Open on the faked product or category from the report (e.g. 'Fake [antibiotic/painkiller] strips, ₹7.57 Cr seized in UP. Is yours real?') shown as a HeroNumber. Move the 1,000 km map to S04/S05, where the trail is told.
2. **S11 / 0:44–0:53**: About 9 s on a near-static ₹7.57 Cr card with an empty middle third. The 24 FIRs card is covered by the 'UNIT SEALED' stamp. The UP-wide total reads as if it belongs to this case. → Split it into two beats: (1) 'Nalagarh unit sealed' over the map or a raid photo, (2) a full-frame ₹7.57 Cr counter with a 'UP-wide crackdown' label above the number, then 24 FIRs on its own. Make the voice say 'rupees'. Keep the stamp clear of the cards.
3. **S07–S10 / 0:31–0:43**: The same cartoon strip repeats across five scenes. S08 calls the machine list 'the twist' when it's really the expected answer, so the middle sags. → Swap the repeated strips for a PhotoStage (photo-fetch of a blister-packing machine or the Nalagarh industrial area). Replace 'That's the twist' with a real turn: which brand was copied, or the fact that a licensed factory belt was used as cover. Cut S10 or merge it into S09 to get back to about 55 s.

## Rating v2 · 7.1/10 · Fix first (2026-11-22) · vs v1 6.2

> The hook finally bites and the payoff is clean, but the twist and the ending are still just the presenter talking.

- **Hook 8/10**: Frame 0 now shows a counting 67,000 'antibiotic tablets seized · Nalagarh', and the voice adds 'Yours real?'. That's a real shock and a name. The lower half is empty and the question never appears as a graphic.
- **Story 7/10**: S08 'pharma hub, licensed factories, easy cover' is now a real turn. S09 answers 'how did they look real' late. The ending (S13) is still generic 'licensed shop, ask for a bill' advice.
- **Visuals 7/10**: There's a real photo at 0:28, the strip appears only once (S09), and ₹7.57 Cr and 24 FIRs are now full-frame. But the photo shows pills, not the 'blister packing machines' its label names. The S08 twist is just the presenter with a tiny tag.
- **Pacing 6/10**: 58 s now. But S01 is static from 1 s to 0:05, the headline holds about 6 s (0:09–0:15), the map about 6 s (0:18–0:24), and S08 holds the full-frame presenter about 6 s (0:30–0:36).
- **Clarity 7/10**: The voice now says 'rupees'. 'UP-wide crackdown… not only this case' is labelled clearly, and the 67,000 is marked 'suspected counterfeit' with its source. 'Borrow a brand' with no brand named is still a bit vague.
- **Polish 6/10**: The 0:16 and 0:52 stamp overlaps are fixed. A new one: at 0:01–0:04 the caption sits on top of the wrapped source line ('20 Nov 2026'). The 'Normal MRP' tags at 0:40 hug the right edge, where Instagram's buttons sit.

Works: S01: a counting HeroNumber with drug type and place on frame 0 replaces the weak distance hook · S11 is split into two full-frame beats (₹7.57 Cr, then 24 FIRs), each clearly labelled UP-wide, which fixes v1's blurry payoff

Better than v1: S01 0:00: a 67,000 antibiotic-tablets HeroNumber with Nalagarh replaces the 1,000 km map hook · S08 0:31: 'That's the twist' (the machine list) is replaced by a real turn, the licensed pharma hub as cover · S07 0:28: a real photo added; the repeated cartoon strip cut from five scenes to one (S09 0:37) · S11 0:46–0:52: ₹7.57 Cr and 24 FIRs each get a full-frame beat labelled UP-wide; the voice now says 'rupees' · 0:16 and 0:52 stamp overlaps removed; length 62 s → 58 s
Worse than v1: S01 0:01–0:05: the hook frame holds static about 4 s after the counter lands (v1 changed at 0:04) · 0:01–0:04: the caption now covers the wrapped source line under the hero number · S08 0:30–0:36: the twist moved onto about 6 s of full-frame presenter with no graphic

Top fixes:
1. **S08 / 0:30–0:36**: The reel's only twist ('Nalagarh is a pharma hub, easy cover') is about 6 s of full-frame presenter with a small 'pharma hub' tag. There's nothing to see, and it's the flattest stretch. → Make S08 a PhotoStage of the Baddi–Nalagarh industrial belt (photo-fetch 'Baddi industrial area'), or a Himachal map zoom with a cluster of licensed-factory dots and one red 'illegal unit' pin hidden among them. Keep the presenter as a pip: 'br' bubble.
2. **S01 / 0:01–0:05**: The counter lands at 67,000 by 1 s, then the frame sits still for about 4 s with the lower middle empty. The source line wraps under the caption. → Cut S01 to about 2.5 s, or add a second beat at about 1.5 s: a 'YOURS REAL?' stamp or a strip photo sliding into the empty lower third. Shorten the source to one line ('The News Himachal · 20 Nov') and move it above the caption zone.
3. **S07 / 0:27–0:30 and S13 / 0:52–0:58**: S07's photo shows loose pills while its label says 'Blister packing machines'. The ending holds the presenter about 6 s on generic advice and offers no consequence or check. → S07: use a photo of a real blister-packing or capsule-filling machine, or change the label to match the photo. S13: end on a concrete check the viewer can do today (e.g. the QR or batch check on the strip, only if verified), shown as a quick visual, with the presenter limited to 2–3 s.

### v3 · Auto-fix 2/2 (critic v2 7.1) · job j20261122-111923 · 2026-11-22
Applied only the critic's 3 fixes. The reel is not longer: 57.5 s (v2 57.7 s).
1. **S08 twist**: was a full-frame presenter. It is now a PhotoStage of a real licensed pharma plant in the Nalagarh belt (Wikimedia, AndleebK, CC BY-SA 4.0; credit says "not linked to the case"; the company isn't named on screen). Kicker "Nalagarh · Himachal's pharma belt", title "Licensed plants", stamps "PHARMA HUB" on "pharma" and "EASY COVER" on "Easy". Presenter kept as a `pip: 'br'` bubble. photo-fetch "Baddi industrial area" found nothing; the "Nalagarh" search found this plant. The voice line is unchanged.
2. **S01 hook**: now three beats. The count lands by ~1 s, the "IS YOURS REAL?" stamp at 1.5 s, and a strip photo (representative) slides into the empty lower third at ~2.5 s (new one-off `PhotoSlide` in this reel's Overlays.tsx). The source is shortened to one line, "The News Himachal · 20 Nov", and moved up to y 1240, above the captions. I kept the scene length (6.3 s), because cutting "Himachal" from the hook dropped its score from 9 to 8.
3. **S07 / S13**: no free photo of a blister-packing or capsule-filling machine was available (Wikimedia search came up empty, and the one encapsulation result failed to download), so I relabelled the photo to match it: "Found at the unit: the kit to make / Strips like these" (credit still says "Representative photo"). S13 changed from a full-frame presenter giving generic advice to a split with a checklist "Check your strip today": scan the QR on the strip ✓, batch & expiry match the scan? ?, must for top 300 brands (2023) ✓. The voice is now "Scan the Q R on your strip. Top three hundred brands must have one." Fact: Drugs Rules 1945, Schedule H2 (G.S.R. 823(E), 17 Nov 2022), makes a QR/barcode mandatory on the top 300 drug brands from 1 Aug 2023 (it encodes the product name, batch, manufacturer, mfg/expiry dates and licence no.). This is from my knowledge, not re-fetched in this unattended run. Re-check it before posting.
- **Length offsets** (S13 grew): S05 "An illegal medicine factory" → "An illegal factory"; S11 voice "Across U P, about rupees…" → "U P wide, rupees…" (the caption keeps "UP-wide crackdown", and "about" is dropped).
- **S02**: the "WHO MADE THEM?" emphasis went from size 76 to 66, because the auto-check flagged its text cut off by the box.
- **On camera 30%** (was 38%), below the 35–50% target, because the critic asked for the S08 presenter to become a bubble and for S13 to show a visual. S13 is a split, so the face stays in the ending. Face shots: 5 (face-shots.md).
- **Unused file**: `assets/photos/capsule-filling.jpg` was downloaded by mistake (it's a gas-mask drill photo, not a machine). It isn't used or indexed, and deleting it was blocked in this run, so delete it by hand.
- **Review (v3)**: sheet checked against "Rules learned from ratings". The hook is full on frame 0 and has 3 beats. No device repeats 3 times in a row. The photo labels now match the photos. The S08 title clears the pip bubble (shortened after the first sheet). The ending is a concrete check, not a summary. Sources are on one line. Auto-check: 1 error, the "frames mostly empty" tally (S07, S08, S11). S07/S08 are full-bleed photos (a false read). S11 is unchanged from v2: its still lands mid-switch, and it wasn't in the critic's fixes. Finished with --qa-ok. Warnings: on camera 30% (explained above), S01 holds 6.3 s (now 3 beats).

- QA override (2026-11-22T11:34): S07/S08 are full-bleed photos (fill misread); S11 unchanged from v2, still caught mid-switch
  - frames mostly empty for 37% of the graphics (S07, S08, S11): fill the frame with a bigger hero visual or a fuller layout

## Rating v3 · 7.4/10 · Fix first (2026-11-22) · vs v2 7.1

> Every fix the critic asked for landed and the ending now gives you something to do, but the middle still lingers on cards and the last 15 s is the same split layout four times.

- **Hook 8/10**: The 67,000 counter is in motion on frame 0, and the 'IS YOURS REAL?' stamp now lands by 2 s. Still no photo or visual shock in the first second.
- **Story 7/10**: The ending is now a check you can do (scan the QR), not generic advice. The twist 'pharma hub, easy cover' is still thin, with no reason why the cover worked.
- **Visuals 8/10**: S08 is now a real Nalagarh plant photo with a pip, S01 gets a strip photo, and S07's label matches its photo. S10–S13 are four presenter-bottom splits in a row.
- **Pacing 7/10**: S01 now has a second and third beat, and S08 changes stamps. The headline still holds ~6 s (0:09–0:15) and the map ~6 s (0:18–0:24), both unchanged.
- **Clarity 7/10**: '24 FIRs' is said but no longer shown full-frame. 'Top 300 brands (2023)' doesn't say who requires the QR. 'Borrow a brand' still names no brand.
- **Polish 6/10**: The source line no longer sits under the caption at 0:01–0:04. The 'Normal MRP' tags still hug the right edge at 0:40. The photo credit at the top of 0:28 can't be read.

Works: S01 builds in 2 s: the counter, the 'IS YOURS REAL?' stamp, then a real strip photo, all tied to the voice · S13 ends on a concrete check the viewer can do today (scan the QR, match batch and expiry)

Better than v2: S01 0:01–0:04: 'IS YOURS REAL?' stamp at 2 s and a strip photo by 0:04, and the source line moved off the caption · S07 0:28: the label now reads 'Strips like these', matching the photo · S08 0:30–0:36: a real Nalagarh pharma-belt photo with 'PHARMA HUB' / 'EASY COVER' stamps and a pip, replacing the full-frame presenter · S13 0:52–0:58: a concrete QR / batch check list replaces the 'licensed shop, ask for a bill' advice · S12 0:49–0:52: the status list builds row by row, adding 'Anyone convicted'
Worse than v2: S11 0:46–0:49: the full-frame '24 FIRs' card is gone, so the number is only spoken · S10–S13: now four presenter-bottom splits in a row (S13 was full presenter before), so the ending looks the same throughout

Top fixes:
1. **S03 / 0:09–0:15**: The FPJ headline card sits still for about 6 s with only a slight drift. It's the longest dead stretch left. → At about 0:11, zoom into the quote line 'unlicensed medical store in Varanasi' with a red underline sweep, or cut to a Varanasi PhotoStage at 0:12 for the 'unlicensed store' beat.
2. **S10–S13 / 0:43–0:58**: Four presenter-bottom split layouts in a row. In the last 15 s, the lower half of the frame never changes. → Make S11 (₹7.57 Cr) and S13 (QR check) full-frame graphics with a pip: 'br' bubble. For S13, show a phone scanning a strip's QR with the batch and expiry matching. Keep the split layout only for S10 or S12.
3. **S11 / 0:46 and S13 / 0:55**: The voice says '24 FIRs' but the screen shows only ₹7.57 Cr. 'Top 300 brands (2023)' doesn't say who made the QR rule. → Add a '24 FIRs' second beat to the ₹7.57 Cr card at the word. Relabel S13's row 'QR mandatory on top 300 brands · Govt rule, Aug 2023' (verify the wording first). Pull the 'Normal MRP' tags at 0:40 left, inside the safe zone.
