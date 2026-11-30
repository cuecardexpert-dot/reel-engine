# reel-004 — Project Notes

**Topic:** Reliance's ₹43,000 crore underground coal-to-gas project (Andhra Pradesh, draft MoU, Nov 12, 2026). Most of it is conditional. Energy security ≠ decarbonisation.
**Compositions:** `Reel004` = **Hinglish (main)** · `Reel004En` = English. Both in [Reel.tsx](Reel.tsx), theme `midnight` only.
**Words:** [lines.json](lines.json) (Hinglish) and [lines-en.json](lines-en.json) (English) are the single source for voice + captions.

## Status
- 2026-11-13: Facts verified (Reuters via multiple outlets + Aug 2026 ET reports), English script, scene plan, local neural voiceover, **v1-midnight** (English, ≈85.4 s).
- 2026-11-13: You asked for Hinglish for an Indian audience → **v2-midnight-hinglish** (≈90.9 s): Hindi voice, Roman-Hinglish captions.

## Decisions
- **Hinglish voice:** now male `hm_omega` at 1.25× (v2 used `hf_alpha`, which you found boring). Others to audition: `hm_psi`, `hf_beta`, `hf_alpha`. Switch with `node scripts/voiceover.mjs reel-004 hm_omega`, then re-render.
- The voice reads **Devanagari** (`say`), so Hindi words *and* English loanwords ("कंट्रोल्ड रिएक्शन") get an Indian pronunciation. Captions stay in **Roman Hinglish** (`line`), the usual style for Indian reels.
- Kokoro-js only ships an English phonemizer, so I wrote `scripts/hindi-g2p.mjs` (Devanagari → IPA with schwa deletion, nasals, nukta, conjuncts) using only symbols in Kokoro's vocabulary.
- The Hindi voice is slower: the first Hinglish pass ran 110 s, so I tightened the lines → 90.9 s.
- English version: Kokoro `af_heart` at 1.1×. Kept and reproducible (`--lines=lines-en.json`).
- The ₹2.7 lakh crore "lifetime potential" from the draft is **not** in the voice, to avoid confusing ₹43k vs ₹2.7L.
- TTS is a guide/faceless voice. Your recording replaces it when available.
- On camera ≈42% (A-roll + splits) + face bubble on S03, S05.

## Production improvements introduced here
- **Voice-driven timing:** scene length = real voiceover length + 0.45 s.
- **`wordAt()`:** animation beats land on the exact spoken word (per-language cue words in Reel.tsx).
- **Music ducking** under the voice (0.3 between lines → ~0.1 under speech).
- **Hindi/Hinglish TTS** (`hindi-g2p.mjs`) + multi-language versions of one reel (`voDir`, `--lines=`).
- **Captions:** chunks now also break at ~22 characters, so long Hinglish/English word groups never overflow (all reels).
- New templates: `UndergroundGas`, `BreakdownBar`; `Checklist` pending "?" state.

## Revision history
| Version | Date | Notes |
|---------|------|-------|
| v1-midnight | 2026-11-13 | English TTS voice (af_heart), ducked music, SFX. A-roll placeholders. |
| v2-midnight-hinglish | 2026-11-13 | Hinglish rewrite, Hindi voice (hf_alpha), Roman-Hinglish captions, caption length fix. Same visuals and beats. |
| v3-midnight-hinglish-male | 2026-11-13 | You found v2's voice boring → male `hm_omega` at 1.25×, Hindi word stress added to the phonemizer, performance punctuation (… pauses, !), "Comment karo" CTA. 91.4 s. Voice auditions in `renders/voice-samples/`. |
