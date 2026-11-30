# Consumer Tech — archived 2026-11-20

The Reel Engine now makes **Indian Business reels only**. Consumer Tech was parked, not deleted.

## What is here
- `jobs/` — the 11 Consumer Tech reel requests (status, versions, Telegram/autobuild history).
- `ideas/` — the 56 Consumer Tech ideas from its sheet.
- `niche/` — the account's `profile.md` (angle, hooks, theme/music pools) and `style-notes.md` (taste log).

## What stayed in place
- The reels themselves: `projects/reel-003`, `-006` … `-014`, `-019` (code, scene plans, notes) and their videos in
  `projects/<reel>/renders/`. They stay registered in `src/reels.ts` so Studio can still open and re-render them.
- `api/accounts.json` keeps the account's settings (sheet link, defaults) with auto-build switched off.

| Reel | Title |
|---|---|
| reel-003 | Galaxy Ring sleep apnea |
| reel-006 | Wahoo x Oura: direct link keeps HRV |
| reel-007 | Touchscreen MacBook Pro teardown |
| reel-008 | Car subscriptions on top of record payments |
| reel-009 | Console prices up, sales at 13-year low |
| reel-010 | Console prices rise instead of falling with age |
| reel-011 | Galaxy Buds cleared as OTC hearing aid |
| reel-012 | Right to Repair bills in all 50 US states |
| reel-013 | Google smart glasses privacy rules |
| reel-014 | Optimizely hack: trusted sites, poisoned script |
| reel-019 | ¥220 security app: Android 14 remote wipe fails |

## How it is switched off
`scripts/reel-options.json` → the `consumer-tech` niche has `"archived": true` (and `defaultNiche` is `indian-business`).
That hides it in the app (`/consumer-tech` redirects to Indian Business), refuses new reels for it (app + intake API),
skips its sheet sync and Telegram digest, and fails any queued job for it.

## To bring it back
1. Remove `"archived": true` from `consumer-tech` in `scripts/reel-options.json`, and in `web/src/lib/niches.ts`.
2. Move `niche/` back to `niches/consumer-tech/`, and `jobs/*.json` / `ideas/*.json` back to `jobs/` / `ideas/`.
3. Turn auto-build on for it in Settings, restore the two-niche rules in CLAUDE.md, then `npm run engine:stop` / `engine:start`.
