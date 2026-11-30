# reel-014 notes

## Job
Chat request (2026-11-18): "make 10/10 video" from a pasted Reel Radar-style brief about the Optimizely supply-chain attack. Tracked as job `j20261118-094605-c0de` (source `chat`) so it shows in the app. Built by hand. Status was set to `building`, not `inbox`, so the auto-builder never picked it up.

## Fact-check (2026-11-18)
| Claim | Status |
|---|---|
| Malicious JS in Optimizely scripts: 188 infected files out of 1,611 checked, 178 organisations (Scott Helme) | ✅ BleepingComputer (16 Nov), Help Net Security, The Register |
| Entry point: a vulnerability in Optimizely's Experimentation signup flow, used to inject code into customer projects | ✅ BleepingComputer (Optimizely statement) |
| Sites that loaded or tried to load the code include Zoom, BBC, CNN, Salesforce, Fox News, KLM | ✅ BleepingComputer (urlscan). Reuters names Zoom, HSBC, Equifax, CNN, Salesforce, IKEA |
| A crypto clipper swaps wallet addresses; a card skimmer captures number, expiry and CVV and tries to send them out | ✅ BleepingComputer, StepSecurity |
| iOS exploit kits (Coruna, DarkSword) were loaded for iPhones and iPads | ✅ BleepingComputer, Reuters |
| Apple told Reuters the flaws were fixed in 2025 and up-to-date users were protected | ✅ Reuters (via GMA News, 18 Nov). The brief's "patched in earlier updates" is right; the year is 2025 |
| Optimizely blocked the vulnerable path and fixed it, removed the injected code, reset access and notified customers | ✅ BleepingComputer (quoted) |
| How many visitors were hit is not established | ✅ Reuters could not determine it; shown on screen in S11 |
| India: most online card payments need an OTP (RBI's additional factor of authentication for domestic card-not-present payments) | ✅ Long-standing RBI rule. Phrased "zyaadatar" because foreign merchants may not ask for an OTP |
| What users should do: update iOS, check crypto transfers made on 16 Nov, watch card statements | ✅ BleepingComputer recommendations |
| No Indian organisations are named in any source | ℹ️ So the India beat is "Indians use these sites too" plus the OTP layer, with no invented Indian victims |

Left off screen:
- the ~$7,000 wallet total (sources differ, and some wallets pre-date the attack)
- exact iOS versions (secondary sources disagree)
- HSBC (it says the script was not live on its sites)
- attacker domains

## Editorial safeguards (from the brief)
The reel never says that all visitors were hacked, that all 178 companies were breached, or that the iPhone exploits succeeded. S11 says this outright, and S09 pairs the exploit line with Apple's fix.

## Decisions (V1)
- **Format:** breaking. Order: what happened → how → what the code did → Optimizely's response → caveat → India → what to do → lesson.
- **Length:** the first voice pass ran ~124 s; every line was tightened to reach ~89 s.
- **Theme:** `terminal`. It fits security/infra stories and differs from the last 4 reels (midnight, midnight, paper, cloud).
- **Music:** `serious`, which none of the last 4 reels used.
- **Voice:** hm_omega at 1.25× (Hinglish default).
- **Demo values only on screen:** test card 4111…, made-up "demo" BTC addresses, generic vendor hosts. No real attacker domains.
- **NewsCards use verbatim headlines:** BleepingComputer, "Optimizely hack infected CNN, Fox News, BBC, Salesforce sites with malware"; Reuters, "Popular websites compromised in bid to steal crypto, target iPhone users".
- **Logos:** Zoom, BBC, CNN and Salesforce fetched from Wikidata/Commons. None found for Optimizely, so it is shown as text.

## Engine improvements
- New template **BrowserScripts**: a browser window with a padlock. An x-ray view reveals the page's `<script>` tags (first- or third-party), and any of them can turn MALICIOUS. Supports a chip and a stamp.
- New template **SupplyChainFan**: one shared supplier feeding up to 6 site windows. Poison pulses travel down the links and infect each site. Ends with a "+N more" pill.
- New template **PaymentHijack**: crypto mode (a wallet address scrambles into the attacker's) and card mode (typed details are copied out to an attacker box).
- Job writes now retry when Windows locks the file (fixed earlier today), so a progress update can no longer kill a render.

## Stills
`storyboard/` has one frame near the end of each scene. Fixed after the first pass:
- emphasis text overlapping the NewsCards (S02, S09)
- first-party code tagged "third-party" (S14)
- payment forms too small and a skull icon rendering black (S07/S08)
- the page showing faintly behind the x-ray view

## Revisions
| Version | Date | Notes |
|---|---|---|
| v1-terminal | 2026-11-18 | First build (Hinglish, hm_omega). |
| v2-terminal | 2026-11-18 | Revision "change this to English audio and better voice over": English script rewritten for delivery (short punchy beats, questions, pauses), Kokoro af_heart 1.12× (its top-rated voice), all on-screen text in English, beats re-synced. v1 Hinglish files kept (lines.json, assets/vo/reel-014). |

## v2 notes
- English lines in lines.en.json, voice in assets/vo/reel-014-en (voDir). Reel.tsx now reads these; the Hinglish source is untouched.
- First English pass ran ~96 s; trimmed S02/S04/S05/S06/S12 to ~91 s instead of speeding the voice past ~1.1×.
- Numbers spelled out in say ("a hundred and seventy-eight", "twenty twenty-five", "O.T.P.") so Kokoro reads them cleanly.
- PaymentHijack: new swapNote prop (default English), replacing the hard-coded Hinglish note.

## Rating v2 · 5.1/10 · Don't post (2026-11-20)

> Smart explainer with real receipts, but it opens on a dead browser mockup and only remembers India at the 73-second mark.

- **Hook 4/10**: Frame 1 is a faded, generic Zoom browser mockup. There is no number, no Indian stake and no question. The '178 organisations' shock only lands at 0:13.
- **Story 5/10**: The supply-chain mechanism is clear, but there is no Indian stake until 1:13. The 'Apple fixed it in 2025' and 'not every visitor hacked' beats deflate the tension instead of escalating it.
- **Visuals 6/10**: Real BleepingComputer and Reuters headlines plus the poisoned-supplier diagram carry real information. But most frames fill only the top 40%, and 0:25 and 1:16 are almost empty.
- **Pacing 5/10**: The same headline card holds from 0:07 to 0:14, Reuters from 0:49 to 0:57, and the ≠ card from 1:04 to 1:09. At 91 s it runs over length with no A-roll or punch-ins to break it up.
- **Clarity 6/10**: A non-technical viewer can follow 'third-party script'. 'Ek supplier poison... delivery truck' is a garbled metaphor. Sources are shown, though the Scott Helme scan credit is tiny.
- **Polish 5/10**: At 0:13, '178 ORGS' collides with 'SCOTT HELME'S SCAN'. Captions are choppy fragments ('the sites of', 'So how did'). The 'FIXED IN' text is half-drawn at 0:52.

Works: Real BleepingComputer/Reuters headlines with the key words highlighted act as proof · The Optimizely → Zoom/BBC/CNN/Fox/KLM '+172 more' diagram (0:34) makes the supply-chain idea instantly visible

Top fixes:
1. **S01 / 0:00–0:03**: The hook is a faded browser with Zoom/BBC. There is no number, no Indian stake and no question, so nobody stops scrolling. → Open on the 178-site wall plus your own checkout page: '178 sites infected — your card typed on BBC/Zoom went where?' Have the voice say 178 in the first 2 s, with the visual already moving at frame 1.
2. **S09–S12 / 0:49–1:16**: The Indian stake (OTP) only arrives at 1:13. The Apple-fixed and not-everyone-hacked beats kill momentum in the back half. → Move the Indian angle (Indians use these sites, card/crypto, OTP as the wall, crypto has no OTP) into the first 15 s as the open loop. Compress S09 and S11 into one 4 s caveat and cut to ~70 s.
3. **S02 0:07–0:14, S09 0:49–0:57, S11 1:04–1:09, 0:25, 1:16**: Cards hold 5–8 s with the bottom half of the frame empty, and two near-blank frames between scenes. → Scale the cards to fill 70% of the frame. Add a punch-in or a second beat every 3 s (zoom into a highlighted word, then the 178 counter). Make sure no transition shows an empty frame. Fix the 178 ORGS/Scott Helme overlap at 0:13.
