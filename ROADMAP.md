# Reel Engine — Roadmap

Goal: an **end-user app** (Next.js, runs on this PC): paste a script → get a finished reel. Your active time per reel ~10–25 minutes.

| Phase | What | Status |
|-------|------|--------|
| **1. Reel app (Next.js)** | `web/` — **New reel** (paste script/brief, language, theme) · **My videos** (live status, thumbnails, play, download) · **Video page** (player, download, facts/notes, *request changes*). Job queue in `jobs/`; a worker **renders automatically** once a reel is built. Until background Claude is set up, new scripts wait in an **inbox** and get built when you tell Claude "make the pending reels". | 🔨 In progress |
| **2. Full automation** | Background Claude (Claude Code CLI on this PC, or the Claude API) picks up inbox jobs by itself: fact-check → script → scene plan → voice → build → QA → render. Revisions ("make S07 faster") run the same way. **Built** (`scripts/autobuild.mjs`, Claude Code CLI installed); waiting on sign-in + first live run. | 🔨 In progress |
| **3. Robustness** | Exact word timing (Whisper); automatic QA checks (overflow, overlaps, safe zones, missing logos) before render. | Planned |
| **4. Production quality** | Audio mastering (−14 LUFS, voice EQ), motion polish, your brand theme. | Planned |
| **5. Targeted templates** | Company vs Company, Line chart, Market share, Screenshot frame, India map. | Planned |
| **6. Scale** | Reels as data. **Intake API for other apps** (`api/`: jobs in, signed webhooks + videos out) ✅ built 2026-11-13. Reel Radar connector: removed 2026-11-20 (replaced by the Ideas sheet). | In progress |

Internal tool (not part of your app): `studio/` (`npm run app`) — the editor-style workshop with live preview and storyboards, for my QA.

Parallel track: your recording / voice decision — still the biggest single quality jump.
