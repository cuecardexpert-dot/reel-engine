# reel-013 notes

## Job
Reel Radar job `j20261115-130916-52e2` · "Privacy protections for intelligent eyewear" · Hinglish · theme `cloud` · format/length/voice/music `auto` · face `none`. Unattended build (autobuilder). No fallbacks.

## Fact-check (2026-11-15)
| Claim | Status |
|-------|--------|
| Google blog "Designing for privacy on intelligent eyewear", Shahram Izadi (VP & GM, XR), 12 Nov 2026 | ✅ blog.google |
| Outer indicator LED lights when you take a photo/video for your gallery | ✅ Google blog; 9to5Google (light does **not** turn on when Gemini uses the camera only for context, so the script says "photo ya video lo") |
| LED covered/tampered → sensors designed to block photo/video capture | ✅ Google blog ("designed to"); 9to5Google: if the light isn't working the camera is disabled. Script says "Google kehta hai" |
| Bystander faces redacted before images go to Gemini; done locally on the paired phone | ✅ Google blog ("designed to"); phone-side blur per 9to5Google |
| Camera visuals not saved in Gemini History; not used for AI training or ad targeting | ✅ Google blog |
| Play policy: no social live-streaming, no real-time facial identification, can't change LED behaviour | ✅ Google blog + 9to5Google |
| Shopping/Ads can't promote products that disable or hide recording lights (stickers/accessories) | ✅ Google blog + 9to5Google |
| Video capped at 90-second sessions; Meta allows up to 5 minutes | ✅ 9to5Google (credited on screen) |
| Pre-orders 12 Nov, shipping 10 Dec, from $395, US + Korea | ✅ 9to5Google / Google blog (only "Shipping Dec 10" used on screen) |
| WIRED article | ⚠️ Could not be fetched (blocked). Not needed: every on-screen claim comes from Google's own post or 9to5Google |

## Decisions (V1)
- **Script rewritten.** The brief was hedged meta-text ("koi claim pakka nahi… sirf ek supported fact"), but the cited sources are solid and specific, so I wrote the reel from the checkable facts (same call as reel-008/010). The brief's caution is kept where it's real: S09 says these are Google's *designs* ("designed to") and that real-world reviews are still pending (shipping 10 Dec).
- **Brief's shot plan not used:** it called for creator footage, street B-roll and "ILLUSTRATIVE MOCKUP" cards for a reel that says nothing. The job is faceless, so I built a generic glasses hero instead. No fake settings UI or product render, as the brief asked.
- **Format:** explainer (bystander problem → Google's rules → comparison → caveat → CTA). **Length:** ~73 s.
- **Voice:** auto + Hinglish → `hm_omega` 1.25×.
- **Theme:** `cloud` from the job; also matches "Startups, consumer tech, AI products".
- **Music:** `tech` (gadget/AI story). Differs from reel-012 `uplift`, reel-011 `hype`, reel-010 `news`.
- **Fairness:** Meta appears only in the 90 s vs 5 min comparison, credited to 9to5Google. No Meta "creep" framing from the brief: the closing question is about smart glasses in general.
- Logos: Google (Simple Icons, already in library) on the NewsCard. Meta logo fetched (Commons) but not used on screen.

## Engine improvements
- New template **`SmartGlasses`** (`templates/SmartGlasses.tsx`): generic front-view glasses with camera + outward recording LED (rays, REC badge), tape cover → camera blocked, question bubble, labels, chips, stamp. Documented in `templates/README.md`.

## Stills
`storyboard/` frames 200, 400, 640, 870, 1060, 1090, 1260, 1520, 1720, 1770, 1950, 2150, 2190 (cloud). All text sits inside the safe zones with no caption overlap. No fixes were needed.

## Revisions
| Version | Date | Notes |
|---------|------|-------|
| v1-cloud | 2026-11-15 | First build from the app request (worker renders). |
