# reel-017 · notes

- Job: j20261120-133504 · idea ib-20261117-01
- Niche: indian-business · hinglish · voice hm_omega 1.25× · theme newsprint · music news
- Format: story / timeline (job option) · length auto → 89.7 s · faceless (face: none), on-camera 0%

## Decisions
- Built unattended (auto-builder); no plan approval pause, per the app-request rule.
- Theme `newsprint` (job set it; fits a regulator-vs-owner showdown). Music `news` (reel-016 used `serious`, so no back-to-back repeat).
- Script from the job was used as the base and tightened from 107 s → 89.7 s (dropped filler, kept every beat).
- New reusable template **TugOfWar** (`templates/TugOfWar.tsx`): two sides pull one rope, demand words stamp in, centre flag moves with `steps`, chips stack per side. Used in S02 (RBI vs Tata Trusts) and S12 (SP Group vs Tata Trusts).
- No RBI logo used (central-bank seal treated like a government emblem): RBI appears as a text card. Shapoorji Pallonji logo not found → text label.
- S15 ending ("aap bhi hissa khareed paoge") framed as "if and when it lists", with "No IPO date announced. Not investment advice." on screen.
- S14 (why RBI won't back down) is our analysis, labelled so on screen.

## Fact-check (20 Nov 2026) — what changed vs the brief
- **Debt repaid:** script said "2024 mein ₹21,000 crore se zyada". Sources disagree (₹20,300 Cr, ₹20,642 Cr FY23, ₹21,813 Cr FY24). Changed to "₹20,000 crore se zyada", with the range in small print.
- **Stakes:** "66%" → "lagbhag 66%"; SP Group "~18.4%" on screen (reports: 18.37%–18.5%). Not checked against MCA filings.
- **16 Nov letter:** wording "including the requirement of listing by your company" is as reported (Business Today, Reuters via Finimize/Outlook Money). The full letter is not public; the source line on screen says so. Tata Sons response shown: no public comment (as reported).
- **Noel Tata:** only "which is not ours" is shown as his words; the rest is labelled paraphrase (Outlook Business).
- **Upper Layer list:** FY27 list of 17 NBFCs (Aug 2026), with Tata Sons the only unlisted one (Business Standard, Business Today). Tata Sons was first classified Upper Layer in Sep 2022; the 3-year listing deadline was 30 Sep 2025.
- **RBI rejection:** 11–12 Sep 2026, Tata Sons' March 2024 application to surrender its CIC registration.
- Not stated (uncertain): a new deadline, penalties, whether the board formally approved listing, the Bombay HC caveat, the "100 years private" hook, and asset size.
- 26 Nov board-meeting outcomes are shown as "reported options, none confirmed".

## Sources
- RBI UL list FY27: business-standard.com (6 Aug 2026), businesstoday.in (6 Aug 2026)
- 16 Nov letter: businesstoday.in (17 Nov 2026), outlookmoney.com, moneylife.in, finimize.com (citing Reuters)
- Rejection: theprint.in, outlookbusiness.com (Sep 2026)
- Noel Tata: outlookbusiness.com, "Noel Tata's argument against Tata Sons listing"
- Debt repayment: business-standard.com, dhanamonline.com, outlookbusiness.com
- SP stake/stance: businesstoday.in, moneylife.in, outlookbusiness.com (Sep 2026)

## Fallbacks
- None needed: Hinglish hm_omega voice (auto), faceless graphics only.

## Revisions

## Rating v1 · 5.4/10 · Don't post (2026-11-20)

> Good story, real proof, but it looks like a half-empty slideshow with a weak first frame, and nobody's on camera to carry it.

- **Hook 5/10**: Frame 0.1 is an almost blank page with a faint grid. '17 NBFCs' fills a small strip. There's no Indian viewer stake and no question on screen until 0:07.
- **Story 7/10**: Strong conflict (RBI vs Trusts), real twist (RBI rejects, Nov 16 letter), good what-to-watch ending. The viewer stake arrives only at 1:19.
- **Visuals 4/10**: Every frame uses the top 30% and leaves the rest as empty paper. The same timeline repeats four times (0:28–0:49). 0:34 and 0:52 are blank. There's no presenter on screen.
- **Pacing 5/10**: Ninety seconds of small card updates without a real visual reset. 0:28–0:52 is one slow timeline crawl. The hook builds over 2 s instead of hitting at once.
- **Clarity 6/10**: Easy to follow and sources are cited. But the source text is tiny, 'Upper Layer NBFC' is never explained in plain words, and ₹19,549 vs ₹20,000 is confusing.
- **Polish 5/10**: The caption style is consistent, but the boxes are small. Highlighting splits words ('NBFCs' half grey). The faded first frame and the blank frames look unfinished.

Works: Real proof artefacts: the RBI letter with 'including the requirement of listing' highlighted (0:55) and the Noel Tata quote card (0:58) are credible and on-story. · A clean two-sided conflict (RBI says list vs Trusts say no, with SP Group as third party) that escalates to a dated board meeting.

Top fixes:
1. **S01 / 0:00–0:02**: The first frame is a faint, mostly empty grid. The shock and stake aren't visible and the build-in wastes the first second. → Open fully drawn at frame 0. Show a big '16 listed / 1 not: TATA SONS' with the Tata logo filling the centre and the question 'Kya aap Tata Sons ke shares khareed paoge?' on screen. Move the S15 stake up into S01/S02.
2. **S05–S09 / 0:22–0:52**: The cards sit in the top third with 60% empty paper. The same timeline is redrawn four times, and 0:34 and 0:52 are near-blank frames. → Scale cards and timeline to fill the middle 70% of the frame. Replace the repeated timeline with a split: a deadline countdown stamp 'MISSED 30 Sep 2025' (S06) and a big '₹20,000 Cr karz chukaya' MoneyCounter (S07). Hold the RBI 'REJECTED' stamp full-frame for S09. Fill the blank frames.
3. **Whole reel**: It has no A-roll or face for 90 s and is all small text cards on paper. That reads as an animatic and makes nobody visible responsible for the claims. → Add the talking-head recording (40–60% on camera) or at least a pip 'br' presenter. Cut length to about 60 s by merging S03/S04 and S12/S13.
