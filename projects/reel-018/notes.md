# reel-018 · notes

- Job: j20261120-165630 · idea ib-20261107-01
- Niche: indian-business · english · voice af_heart 1.1× · theme newsprint · music serious

## Decisions
- Built unattended (no plan-approval pause). Format **versus** (job option), faceless (`face: none` → 0% on camera), English (job language) with `ai-female` → `af_heart` 1.1×. Length auto: 80.9 s, 14 scenes.
- Theme `newsprint` (job asked for it; in the niche pool). Music `serious` (reel-017 used `news`; avoid back-to-back repeats).
- Pasted Hinglish script translated into English and tightened. Changes vs the brief, after fact-checking:
  - "atta, palm oil aur cheeni" → **palm oil and sugar** only. Q2 FY27 coverage names sugar and palm oil; the May 2026 call called wheat *deflationary*, so atta was dropped.
  - "usse pehle pack chhote kiye" → "Earlier, it had already shrunk packs". The grammage cut was announced around Britannia's May 2026 call (Iran-war input costs, as reported); the brief's quarter labels differed, so no quarter is named.
  - Hargave's remarks are **paraphrased** on a StatementCard with the note "not a verbatim quote". The exact Reuters/ET wording could not be read; no QuoteCard was used.
  - The ₹5 entry pack is confirmed by several reports (packs ₹5–₹125), shown in the S03 source line.
  - Campa cola numbers (₹10 for 200 ml vs ₹20 for 250 ml; distributor trade margin 6–8% vs 3.5–5%) come from **2024** coverage and are labelled that way. The script's "dukaandaar ka margin" became "trade margin", because sources say *distributors*.
  - Britannia's Q2 FY27 figures are **as reported** (BW Retail World, exchange4media, Business Today, 6 Nov 2026): net sales ₹5,542 Cr +16.6%, profit ₹726 Cr +10.8%, EBITDA margin 19.7% → 18.2%. The source line flags that consolidated revenue was reported as ₹5,598 Cr. No BSE filing was opened.
  - Fairness beat (S13): "no room" is a rival's view; Reliance had not responded; rollout is Tamil Nadu only.
- S14 "check the grams" uses an illustrative pack with a blank "Net wt: __ g". No Independence vs Britannia grammage comparison exists, so no gram numbers are shown.
- Logos: Reliance shows the Reliance Industries mark (RCPL's parent; simple-icons). **Britannia shows as a text label.** Commons search returned the *Britannia Airways* logo (wrong company), then Wikimedia answered 429 with an HTML error page that logo-fetch had saved as `logo.svg`. Registry entry set to text-label. The Coca-Cola logo is not used for "Coke / Pepsi" (text only), so one brand doesn't stand in for two.
- India map shown whole, not cropped (an earlier draft used `focus` and cropped it).
- Auto-check: 0 errors. Warnings: Britannia text logo, plus long scenes (S03 map, S07 statement, S10 earnings card); each has staged in-scene beats.

## Engine improvements
- New template **PackShrink** (hero: generic ₹5 pack, fixed price tag, biscuits drop out and the pack narrows; grams label can pulse; stamp + chips). For shrinkflation and "same price, less product" stories.
- Bug fix in `scripts/logo-fetch.mjs`: it no longer saves an HTML error page (HTTP 429/403) as a logo. It retries the download and fails cleanly instead.
- Open: the commons-search fallback matches any file containing the name's words ("Britannia" → Britannia Airways). Short brand names need a manual check.

## Sources
- RCPL Independence expansion: The Week/PTI 2 Nov 2026; DT Next; medianews4u (30 Oct 2026); lapaasvoice (₹5 entry packs).
- Hargave remarks: BW Retail World; Upstox; Finimize; Reuters (6 Nov 2026, via secondary).
- Britannia Q2 FY27: BW Retail World; exchange4media; Business Today (6 Nov 2026); compoundingai/sovrenn call summaries (3.5% price hike).
- Grammage cut: The Statesman / NewsBytes (May 2026 call).
- Campa: Outlook Business (TCPL); Business Standard (trade margins, Nov 2024); Benzinga/Reuters (Oct 2024 bottle prices).

## Revisions

## Rating v1 · 5.1/10 · Don't post (2026-11-20)

> Smart margin-war angle, but it opens on a blank frame with no ₹5 shock, and the half-empty slides make it feel like a slideshow, not a reel.

- **Hook 4/10**: At 0.1 s the frame is almost empty, with only a grey 'Cola playbook, new aisle'. There's no ₹5, no Britannia and no question until about 4 s. Nothing makes you stop scrolling.
- **Story 6/10**: There's a real question (why not the Campa play?), a twist (Britannia raised prices) and a reframe ('margin war'). But the viewer stake only arrives at 1:16, and story.md is missing.
- **Visuals 5/10**: The map, ₹10 vs ₹20 bars and results card carry real data. But 0:25 (tiny logos), 0:28 (plain red) and 0:40 (blank) are near-empty. There's no face and no real headline.
- **Pacing 5/10**: Most cuts land about every 3 s. But the map holds from 0:10 to 0:16 with almost no change, and the red flash and blank frames around 0:28 and 0:40 are dead beats.
- **Clarity 6/10**: Easy to follow overall. 'EBITDA margin' isn't explained for a general viewer. The CEO quote is paraphrased, and the source lines are too small to read on a phone.
- **Polish 5/10**: The 2–3 word caption chunks often split phrases ('much of the', 'and it's only'), and emphasis is on almost every chunk. The bottom 40% of most frames is empty space.

Works: S12 'Price war ≠ Margin war' is a sharp reframe that pays off the ₹5 floor question · S14 'Check the grams' gives a concrete action for the viewer, with a good pack-label visual

Top fixes:
1. **S01–S02 / 0:00–0:04**: Frame 1 is nearly blank and the hook has no number, no Britannia and no question. The ₹5 floor only appears at 0:07. → Open on the giant ₹5 with Reliance vs Britannia logos already in motion. Voice: 'Reliance wants to undercut Britannia's ₹5 biscuit. Is there any room below ₹5?' Move the Campa line after that.
2. **S05–S06, S08 / 0:25–0:31, 0:40**: Dead frames: the trade-margin chart is tiny logos on white, 0:28 is a plain red slab, and 0:40 is blank before the +3.5% appears. → Make S05 a large margin comparison (Campa trade margin vs Coke/Pepsi, with numbers). Replace the red flash with the SAME PLAY? card from frame 1, and have +3.5% on screen at the S08 cut.
3. **All scenes / captions + lower half**: No A-roll or face. Captions break phrases mid-thought and emphasise nearly every chunk. The bottom half of most frames is empty. → Add pip presenter or twin bubble. Caption full phrases of 4–6 words with one highlight per line. Scale graphics so they fill the frame down to the caption band, and use a real Reuters/BW headline card as proof in S07.
