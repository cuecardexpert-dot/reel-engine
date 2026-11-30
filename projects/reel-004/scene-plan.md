# reel-004 — Scene Plan

**Story:** Reliance plans a ₹43,000 crore underground coal-to-gas project in Andhra Pradesh. Most of it is conditional. Energy security vs. decarbonisation.
**Theme:** `midnight` (only) · **Voice:** English, local neural TTS (Kokoro `af_heart`, 1.1×) · **Music:** `night-pulse`, ducked under the voice
**Format:** 1080×1920 · 30 fps · **≈85.4 s** (scene lengths = real voice length + 0.45 s) · 17 scenes
**On camera:** A-roll 19.7 s + splits 16.2 s = **≈42%**, plus a face bubble on 4 graphic scenes
**Words:** single source in [lines.json](lines.json) (captions + voice). Re-generate the voice with `node scripts/voiceover.mjs reel-004`.

Legend: **A** = A-roll · **V** = full graphic · **S** = split. ★ = new reusable template

| # | Voice (s) | Type | Line | Visual / animation | SFX |
|---|-----------|------|------|--------------------|-----|
| 1 | 4.2 | **V** | Reliance wants to turn coal into gas, without ever digging it up. | ★ **UndergroundGas** hero, fast run: wells drill, reaction glows, gas rises, pipe to factory | riser → impact |
| 2 | 4.25 | **S** | And it's planning a ₹43,000 crore project to try it. | **BigNumber** ₹43,000 Cr counts up | tick |
| 3 | 4.1 | **S** | Reuters reports a draft deal with the Andhra Pradesh government. | **HeadlineCard** "Reliance plans ₹43,000-crore coal-to-gas project in Andhra Pradesh" · Reuters, Nov 12 | whoosh-soft |
| 4 | 1.6 | **A** | But here's the twist. | Punch-in + "THE TWIST" | pop |
| 5 | 7.1 | **V** | Normally, coal is mined and burned. Reliance wants to turn it into gas, deep underground… | **BeforeAfter**: "The usual way: mine → transport → burn" → "Reliance's plan: gasify underground, pipe the gas" | whoosh-soft |
| 6 | 7.9 | **V** | Wells reach the coal seam. Oxygen and steam go in, a controlled reaction turns the coal into gas that flows back up. | ★ **UndergroundGas** slow, step by step, labels synced to the voice | ticks |
| 7 | 3.4 | **A** | Now, look closely at that ₹43,000 crore. | MCU | — |
| 8 | 4.9 | **V** | Only about ₹3,000 crore is phase one: exploration and pilots. | ★ **BreakdownBar**: ₹43,000 Cr bar splits; Phase 1 (7%) lights up | pop |
| 9 | 5.45 | **V** | The other ₹40,000 crore comes only if the trials work and regulators approve. | **BreakdownBar** continues: Phase 2 turns hatched "CONDITIONAL" | stamp |
| 10 | 2.5 | **S** | So most of this money is still a big if. | **Checklist** with new *pending* state: Pilot trials succeed ? · Regulatory approvals ? | tick ×2 |
| 11 | 2.05 | **A** | So why bet on coal at all? | Punch-in + "KYUN COAL?" | pop |
| 12 | 7.95 | **V** | India imports a lot of gas and feedstock for fertiliser and chemicals… | **ProcessFlow**: Domestic coal → Gas, made underground → Fertiliser & chemicals → Fewer imports | ticks |
| 13 | 2.5 | **A** | That's the energy security argument. | Kinetic "ENERGY SECURITY" | stamp |
| 14 | 5.35 | **S** | But there are hard questions: carbon emissions, groundwater, economics. | **TagStack** (red): Carbon emissions · Groundwater risk · Unproven economics | pops |
| 15 | 4.35 | **V** | Energy security and decarbonisation aren't always the same goal. | **NotEqual** Energy security ≠ Decarbonisation | impact |
| 16 | 6.8 | **A** | So the real question isn't the technology… sustainable? | Kinetic "SUSTAINABLE?" | riser (soft) |
| 17 | 3.3 | **A** | What do you think? Follow for more business breakdowns. | CTA pill | ding |

## Facts: status (verified 2026-11-13)
| Claim | Status |
|-------|--------|
| ~₹43,000 Cr (≈ $4.6 bn) two-phase project, Andhra Pradesh, per a draft MoU dated Nov 12 (Reuters) | ✅ Multiple outlets citing Reuters |
| Phase 1 ≈ ₹3,000 Cr: exploration, geological studies, pilots | ✅ |
| Phase 2 ≈ ₹40,000 Cr initial, only after successful trials + regulatory approvals | ✅ |
| Draft is not committed spend; total could reach ≈ ₹2.7 lakh Cr over project life | ✅ Kept out of the voice to avoid confusion (in notes) |
| Blocks: Chintalpudi + Recherla (won in coal-mine auctions) | ✅ Not used on screen |
| India imports significant gas and industrial feedstock | ⚠️ From the brief. No specific number used on screen |
| UCG process (oxygen/steam injected, gas produced) | ✅ Standard UCG description, kept generic |
| Risks: emissions, groundwater, economics | ✅ Reported (groundwater contamination, gas leakage, subsidence) |

## Assets needed
| Asset | Scene | Status |
|-------|-------|--------|
| Talking-head recording | 4, 7, 11, 13, 16, 17 + splits | Not recorded. Placeholder (TTS voice covers the audio) |
| Reliance logo | 3 | Placeholder box |
