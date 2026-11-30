# reel-019 · notes

- Job: j20261120-171759 · idea nodate-aeon-mobile-android-remote-wipe-no-longer-works
- Niche: consumer-tech · english · voice af_heart 1.1× · theme cloud · music tech

## Decisions
- Unattended build (no plan pause). Story format, faceless (face: none → 0% on camera), 11 graphic scenes, ~80 s.
- Language: job says English, so the Hinglish brief draft was rewritten in English; AI female → af_heart.
- Theme `cloud` (job choice; in the consumer-tech pool). Music `tech` (security/tech mood; auto pick).
- India beat: the product is Japan-only, so said plainly; ¥220 ≈ ₹130 (approx, ~₹0.59/¥ mid-market 13–14 Nov 2026, BookMyForex). The wallet ending: check whether a paid anti-theft app really wipes on Android 14+, and Google's free Find Hub can erase a lost phone.
- Brief caveats respected: the exact API Aeon hit is never stated as fact (S07 shows Android's documented wipeData change with an on-screen "Aeon has not confirmed" note); no user numbers, refunds or fix date; no claim about Norton/Quick Heal/McAfee.
- Added a checkable instance of "not alone": Kaspersky's Android known-issues page lists Data Wipe as unavailable on Android 14+ (replaces the brief's vague AV-Comparatives line).
- HeadlineCard in S03 is a labelled summary of the notice, not a verbatim quote.
- Logos: logo-fetch for Aeon, AhnLab, Kaspersky and Android failed (Wikimedia HTTP 429, retried 3×). Company names are shown as text and no logos are drawn. Re-run `node scripts/logo-fetch.mjs "Aeon" "Kaspersky"` later if a revision wants logos.
- S05: moved "WHO BROKE IT?" below the ≠ cards (it covered "A hacker") and shortened the right card to "Android's rules" (the long label touched the frame edges).

## Sources
- https://aeonmobile.jp/news/notice_261117_01/ · https://aeonmobile.jp/option/
- https://ascii.jp/en/elem/000/004/452/4452486/
- https://developer.android.com/reference/android/app/admin/DevicePolicyManager (wipeData: IllegalStateException for API 34+ on the main user)
- https://developers.google.com/android/work/device-admin-deprecation
- https://support.kaspersky.ru/help/Kaspersky/Android_knownissues/en-US/195718.htm
- https://www.bookmyforex.com (JPY/INR, 13–14 Nov 2026)

## Revisions

## Rating v1 · 3.9/10 · Don't post (2026-11-20)

> A Japanese app's bug notice dressed up as Indian business. Nobody in India stops scrolling for ¥220.

- **Hook 3/10**: At 0.1 s the frame is blank apart from a tiny source line. ¥220 for a Japanese app has no Indian stake, no question and no hook in the voice. English voice instead of the Hinglish default.
- **Story 4/10**: India shows up only at 1:07, and only as 'this app isn't sold in India'. The open loop 'who broke it' is answered at 0:37 in jargon. The ending is useful advice but has no stakes or twist.
- **Visuals 4/10**: Mostly small cards floating on empty pastel space (0:22, 0:37, 0:43–0:49, 1:04). No Aeon, Kaspersky or Google logos. The notice is a mock card, not a real screenshot.
- **Pacing 4/10**: ¥220 holds from 0–9 s. The terminal card barely changes from 0:43–0:49. 1:04 is an empty frame. 80 s is too long for one feature-bug story.
- **Clarity 5/10**: Sources are shown, which is good. But Device Admin, 'new SDK', wipeData and the 'main user' would lose a typical viewer. ₹130 is approximate and the yen ticks ¥211→¥220.
- **Polish 5/10**: The FEATURE BROKEN stamp covers the ₹130 line (0:07) and ANTI-THEFT covers the rupee subline (1:10). Source text is unreadably small. Captions are clean and stay in safe zones.

Works: Real, sourced proof chain: Aeon's notice, Android developer docs and Kaspersky's help page each named on screen · The 'Before you renew' checklist (1:13–1:19) gives an Indian Android user a concrete action plus the free Find Hub alternative

Top fixes:
1. **S01 / 0:00–0:03**: The first frame is blank, and the hook is a Japanese price with no Indian stake or question. Viewers will scroll. → Open on the S11 stake: 'Paying ₹ for phone anti-theft? On Android 14 the wipe may not work.' Show the Kaspersky/Aeon 'wipe fails' card fully drawn at frame 1 and rescore the hook to 8+. Re-voice in Hinglish (hm_omega).
2. **S06–S07 / 0:37–0:52**: Jargon (Device Admin, SDK, wipeData, main user) in a mostly empty frame. The terminal mockup is small and static for about 9 s. → Cut to one plain line: 'Google locked the old wipe button that these apps used'. Show it as a full-frame BeforeAfter (Android 13 wipes ✓ / Android 14 locks ✗) with Android version logos. Trim about 8 s.
3. **S03, S08, S10 / 0:16, 0:55, 1:07–1:10**: No real artefacts or logos, and the stamps overlap the text at 0:07 and 1:10. → Add logo-fetch logos for Aeon, Kaspersky and Google Find Hub, and replace the mock notice with a real screenshot of the Aeon notice and the Kaspersky help page. Move the FEATURE BROKEN and ANTI-THEFT stamps so they don't cover the sublines. Fill 1:04 with the 'keep or drop' decision card.
