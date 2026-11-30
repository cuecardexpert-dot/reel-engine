# Reel rating rubric

Used by `scripts/rate-reel.mjs` after every render. The critic is a separate Claude run that did **not** build the reel.
It judges the finished video (frames from the final MP4, with captions) as a viewer scrolling Instagram would.

## Be honest, not kind
- Score against **the best Indian business reels on Instagram** (top creators in the niche), not against our own earlier reels.
- **10** = best-in-niche, nothing to fix. **8** = strong, would hold most viewers, 1–2 small fixes. **7** = solid but forgettable.
  **6** = watchable, clear problems; fix before posting. **5 or less** = don't post as is.
- Most reels should land 5–7. A 9+ needs a specific reason you can point to in a frame. Never round up.
- Every score below 8 names **what** is wrong and **where** (scene id or timestamp). No vague praise, no "overall great".
- If unsure between two scores, take the lower one.
- Do not repeat what the auto-check already enforces unless it still shows on screen.

## Dimensions (weight)
1. **Hook (25%)**: the first 2 s. Does frame 1 already show something worth stopping for? Does it open a gap the viewer needs closed (a contradiction, a mystery, an unexpected decision, a business war, a hidden model, or a shock number), specific (a name, number or place) and about the Indian viewer, on screen *and* in the voice? A number is one technique, not a requirement. Would you stop scrolling?
2. **Story (25%)**: one clear question that pulls you through; real developments every 10–15 s (the viewer learns something new that changes the question; a repeated fact or a bigger number is not one); an open loop paid off late; a reveal that goes beyond the answer a viewer would guess from the hook (generic economics is not a twist); claims and causes the evidence supports; an ending earned by the reveal, not a summary. Is there a reason to watch to the end?
3. **Visuals (20%)**: judge fill only between the top safe zone and the captions: the bottom ~20% under the captions and the right edge stay clear on purpose because Instagram's username, caption and buttons cover them on the phone. Space *above* the captions that sits empty does count against the reel. Does each graphic carry information (number, name, comparison, proof) rather than decorate? Fills the frame? Real artefacts (headlines, filings, screens)? Variety of devices, premium look, not generic or AI-looking?
4. **Pacing (15%)**: a visual change every 2–5 s, rhythm varied (fast hook, a pause before the reveal), no dead stretches, length earned (no padding).
5. **Clarity & trust (10%)**: would a viewer with no background follow it on first watch? Numbers said once and shown clearly? Sources visible? Any claim that looks shaky?
6. **Polish (5%)**: captions readable and inside safe zones, emphasis used sparingly, nothing cut off or overlapping, consistent style.

## Face and voice: full marks (creator's decision, 2026-11-23)
The creator will record their own face and voice later. Until then on-camera moments show **Kabir**, a cartoon anchor lip-synced to the voice (full frame, split with a graphic, or a corner bubble; older reels show a grey silhouette), and the voice is an AI voice. **Score these as perfect**: never lower any dimension for the host's look, the silhouette, the AI voice, lip-sync, or how long a host shot holds (a creator talking to camera for up to ~6 s is normal). Treat every host moment as the creator saying that line well to camera. Never ask to remove, shorten or restyle the host or change the voice.
What still counts: whether the line itself belongs on camera (a question, reaction or turn, not a list of numbers that needed a graphic), whether overlays on host shots are readable, and three or more host scenes in a row with no graphic between them (variety).

## What a 9–10 looks like (point to it in a frame)
- **Hook 9–10**: frame 0 already shows the shock number + the name + the viewer's stake, complete and uncropped, with the question on screen; the picture changes by 2 s.
- **Story 9–10**: 3+ real developments, each changing the question; human relevance (who feels it; a real person or place when there is one); one question carried to a late payoff; a reveal the viewer would not have guessed that also explains *why*; an ending earned by the reveal (what it means for the viewer, what it reveals, or what to watch). A named person or a date is not required; never cap a strong reel for lacking one.
- **Visuals 9–10**: every graphic fills the band above the captions; real artefacts (headline, filing, photo of the actual place or product); no device repeated; each scene shows a number, name, comparison or proof.
- **Pacing 9–10**: something a viewer notices changes every 2–4 s; rhythm varies (fast hook, a beat of stillness before the reveal); 45–60 s with no filler.
- **Clarity 9–10**: every number said once, shown at that word, with its scope; no jargon left unexplained; sources readable.
- **Polish 9–10**: nothing overlapping, cut off, touching an edge or too small; highlights sit exactly on their words; one consistent style.

## Overall
The script computes the overall as the weighted average, then caps it at **hook + 2** (a weak hook sinks the reel no matter what follows).

**Story-weighted (reels made since 2026-11-23, `meta.engine` 2):** hook 20% · story 40% (escalation + payoff) · clarity & evidence 15% · visuals 15% · pacing 5% · polish 5%. Older reels keep the weights above.

**Blockers** cap the overall at 5.9 whatever the scores: an unsupported central claim (check `evidence.json`), a misleading photo label, contradictory key figures, a twist that doesn't exist or is misrepresented, the explanation the hook promised never delivered.

**Every fix names its owner** (research · spine · script · visual · audio · render) and severity, so auto-fix repairs the cause: a weak middle or a predictable reveal is a spine/research problem, never fixed with motion or a bigger number.
Verdict: **post** (overall ≥ 7.5 and no dimension under 6) · **fix first** (≥ 6) · **don't post** (< 6).

## Output
Top 3 fixes, most impactful first: each with the scene/timestamp, the problem and a concrete fix the builder can apply as a revision.
