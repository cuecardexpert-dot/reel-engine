# reel-011 notes

## Job
Reel Radar job `j20261114-114457-20bb` · "Galaxy Buds cleared as OTC hearing aid by FDA" · Hinglish · theme `midnight` · breaking · 30 s · AI female · music hype · face none. Unattended build (autobuilder). No fallbacks.

## Decisions (V1)
- **Fact-check:** Samsung Mobile Press release (Aug 11, 2026) confirms every claim in the brief. Added two facts the brief lacked: the exact models (Buds3 Pro, Buds4 Pro) and the Q4 2026 US + select markets launch. The brief's "directly from the supported announcement" and "US mein check karo" lines were rewritten into a clear fine-print beat and an India CTA.
- **Wording care (health story rule):** "hearing aid feature cleared", not "Buds approved"; "perceived mild to moderate"; severe loss row points to a hearing professional; phone screen labelled illustrative.
- **One UI version left out:** press release says One UI 9, some outlets say One UI 8.
- **Length:** first take ran 36 s; tightened lines (S01, S02, S04–S07) and speed 1.2 → 1.25 to land at 30.6 s voice / 33 s total.
- **Voice:** `ai-female` + Hinglish → `hf_beta` at 1.25×. (Style notes once rejected `hf_alpha` as flat; `hf_beta` not yet reviewed by you.)
- **Theme:** `midnight` as sent by the job (style table would suggest `cloud` for consumer health tech; followed the job).
- **Music:** `hype` (job choice; also differs from reel-010's `news`).
- **Breaking format:** verbatim Samsung Newsroom headline as the first frame (NewsCard), then what it means, who it's for, fine print, CTA.

## Engine improvements
- New template `EarbudMode` (generic earbud, Music → Hearing Aid toggle, notes → amplified speech waves, chips, stamp; `settled` to continue across scenes).
- `AppScreen` gets an optional `chart` prop (label, bars, focus); the old "Last 7 nights" stays the default so reel-003 is unchanged.
- Found: `Emphasis` with `kicker` + a long word lays out side by side and overflows. Avoided here (no kicker); fix in the template later.

## Stills
`storyboard/` frames 83, 160, 238, 265, 380, 513, 639, 840, 975 checked: text inside safe zones, no caption overlap after fixes (removed 5th fine-print row, moved chips down, dropped the Emphasis kicker).

## Revisions
_(none yet)_
