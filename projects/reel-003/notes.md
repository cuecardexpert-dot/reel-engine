# reel-003 — Project Notes

**Topic:** Samsung Galaxy Ring gets sleep apnea risk detection (Nov 3, 2026). Wearables are moving from wellness to regulated screening.
**Composition:** `Reel003` in [Reel.tsx](Reel.tsx) · default theme `cloud`

## Status
- 2026-11-12: Facts verified against Samsung's release (see `brief.md`), then script, scene plan and **v1** in `cloud` + `midnight` (71.5 s, with SFX). No recording yet.

## Decisions
- Theme `cloud`: consumer health tech reads clean and clinical. `midnight` as an alt because the story happens at night.
- Hook opens on the hero visual (ring + pulses), not A-roll, so the first frame carries the curiosity.
- Language guard: always "risk / signs / flags", never "diagnose". The fine print (S15–S16) is non-negotiable.
- App screen is a generic "Health app" mockup, not Samsung Health's UI. The ring is an original illustration.
- S17 ends on an open question to drive comments.

## Production improvements introduced here
- Fact-check **before** scripting (WebFetch of the primary source). Added "moderate to severe", the approval months and the clinician caveat.
- 7 new reusable templates: RingHero, BreathWave, TagStack, DayStrip, AppScreen, BeforeAfter, NotEqual.
- New SFX: `beep`, `heartbeat`.
- Engine fixes that apply to every reel: punctuation after an emphasis no longer shows as a separate caption word, and consecutive emphasised words share one continuous highlight.

## Revision history
| Version | Date | Notes |
|---------|------|-------|
| v1-cloud / v1-midnight | 2026-11-12 | First build from verified brief. A-roll placeholders. |
| v2-midnight | 2026-11-12 | + original music bed `music/night-pulse.wav` (88 BPM dark ambient, synthesised) at 0.3 volume. Cloud unchanged. Lower to ~0.12 once voice is in. |
