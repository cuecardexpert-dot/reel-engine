# reel-006 — Wahoo × Oura: direct link keeps HRV

**Requested from the app** (job `j20261113-200733-b7a5`, via Reel Radar) · Hinglish · theme `cloud` (consumer health tech / wearables) · voice `hm_omega` 1.25× · 75.2 s · 14 scenes

## Story
Wahoo's new My Readiness score is live with Oura. It reads Oura's overnight HRV, resting heart rate and sleep and scores recovery from −100 to +100 against your training. Twist: there are two routes in. The direct Oura link carries everything (plus up to 90 days of history). The Apple Health route can't carry HRV, because Oura doesn't write HRV (or resting HR) to Apple Health. So connect Oura directly.

## Fact-check (2026-11-13)
| Claim | Status |
|-------|--------|
| Wahoo My Readiness + Oura integration live (article Nov 12, 2026) | ✅ TechTimes |
| Pulls overnight HRV, resting HR and sleep from Oura | ✅ TechTimes (sleep = time asleep, per DC Rainmaker) |
| Recovery Response score −100 to +100, 0 = on track | ✅ TechTimes |
| Oura does not write HRV or resting HR to Apple Health | ✅ Oura support page list (updated Oct 14), cited by TechTimes; also confirmed by independent guides (sensai.fit, Sonar) |
| Up to 90 days of history via the direct link | ✅ TechTimes |
| Requires an active Oura membership; works with every Oura ring generation | ✅ TechTimes |
| Wahoo's Apple Health route | ⚠️ **Not live yet**, scheduled for Tue Nov 17, 2026. The brief implied it already drops HRV; the reel says the route "is coming on 17 Nov" and that HRV *won't reach* Wahoo through it |
| Wahoo subscription tier needed | ❓ Not stated in sources, so left out |

## Decisions
- Theme `cloud`, per the wearables row of the style notes (last cloud reel was reel-003).
- **New template `DataRoute`**: one source, two routes to one app. Packets travel each lane, get blocked at a middle hop and drop, and each destination card ticks or strikes them. Reused across S07→S08 (negative `at` keeps the direct route complete). Added to `templates/README.md`.
- Brief's shot plan (missing-HRV phone screen, split routes, metrics list, recovery score) mapped onto AppScreen → DataRoute → Checklist → Gauge. The "cyclist on watch" shot was dropped (it would need stock or AI footage); the Gauge carries the recovery-score beat instead.
- S01 phone is a generic, labelled "Illustrative screen", not Wahoo's real UI.
- Logos: Apple Health icon from Commons (public domain, low-res, shown small). Wahoo and Oura were not found in Wikidata, Commons or Simple Icons, so they use text labels (no redrawing).
- Fixes from the still check: S05 gauge no longer sweeps back mid-caption, and its face bubble was removed because it covered the label. The S08 packet timing was moved earlier so the "HRV MISSING" stamp lands inside the scene. The fine print now uses ✓ rows, since "?" read as "unknown".
- Music `night-pulse-90` at 0.3, ducked under the voice (same as reel-005).

## Revision history
| Version | Date | Notes |
|---------|------|-------|
| v1-cloud | 2026-11-13 | First build from the app request. Faceless draft (A-roll placeholders), Hindi AI voice, music, SFX. |
| (re-queue) | 2026-11-13 | The job was re-queued 5× although v1 was built and rendered. Cause: a race in `scripts/autobuild.mjs`, where the worker flipped `built` → `rendering` before the auto-builder re-read the job, so it was treated as "not built" and sent back to the inbox. Fixed by treating `rendering`/`ready` as success (applies after the next `npm run reels` restart). No reel changes; typecheck passes; set `built` again so the worker renders and Reel Radar gets the upload. |
