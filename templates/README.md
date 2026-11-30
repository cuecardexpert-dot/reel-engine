# Template library

Reusable Remotion components. Import from a project's `Reel.tsx` as `../../templates/<Name>`.
## Themes
Every template reads its look from `theme.ts` via `useTheme()`, so any reel renders in any theme:

| Theme | Look | Good for |
|-------|------|----------|
| `midnight` | Dark navy, amber accent, Sora + Inter, glow | Default business stories |
| `paper` | Light cream editorial, Fraunces serif, black-outlined cards with hard shadows, highlighter captions | Explainers, policy, "news-y" stories |
| `cloud` | Light clean SaaS, white cards, soft shadows, indigo, Plus Jakarta Sans, boxed captions | Startups, consumer tech, AI products |
| `terminal` | Black + neon green, Space Grotesk + JetBrains Mono, scanlines | IT / SRE / engineering |
| `neon` | Deep purple synthwave, cyan + magenta glow, perspective grid floor, Syne | AI, future tech, hype cycles |
| `newsprint` | White tabloid, black + breaking red, Anton condensed headlines, halftone, skewed bar captions | Breaking news, scandals, "just happened" |
| `luxe` | Black + gold, Playfair Display serif, thin double frame, light sweep | Billionaires, luxury, wealth, IPOs |
| `pop` | Bright yellow, chunky black outlines, floating stickers, Bricolage Grotesque | Consumer brands, D2C, food / quick-commerce |
| `bharat` | Warm cream, saffron + India green, tricolour rule, rangoli motif, Poppins | Indian economy, policy, Make in India |

Theme tokens that change component behaviour: `hard` (offset shadows + thick outlines), `displayWidth` (auto-fits big words and scales headings), `caption` (`shadow | box | marker | bar`), `backdrop`.
Pass colours as tones (`'accent' | 'good' | 'bad' | 'blue' | 'muted'`), never hex, so they follow the theme.
Render a theme: `npx remotion render src/index.ts Reel002 out.mp4 --props='{"theme":"paper"}'`.
Add a theme: copy one in `theme.ts`, change tokens, add it to `THEMES`.

| Component | What it does | First used |
|-----------|--------------|------------|
| `ARoll` | Talking-head shot with slow push / punch-in. Without `src`, renders a labelled placeholder. | reel-001 |
| `Split` | Graphic top half + talking head bottom half | reel-001 |
| `Captions` / `timeWords` | Karaoke-style 1–3 word captions, `*emphasis*` in accent colour | reel-001 |
| `Background` | Dark drifting-glow backdrop for graphic scenes | reel-001 |
| `BigNumber` | Counting number (Indian digit grouping by default) | reel-001 |
| `DotGrid` | "X out of 100" unit chart | reel-001 |
| `HeadlineCard` | News-style card with marker-sweep highlight + logo slot | reel-001 |
| `ProcessFlow` | Vertical step chain, optional strike-through | reel-001 |
| `StatementCard` | Expectation struck out + statement card with speaker | reel-001 |
| `RouteMap` | Abstract supply-chain map: nodes, arcs, risk chips, banner | reel-001 |
| `BarCompare` | Side-by-side bars with multiplier badge | reel-001 |
| `Pillars` | Struck misconception + numbered takeaway cards | reel-001 |
| `Timeline` | Vertical escalation timeline; negative `at` continues it across scenes | reel-002 |
| `Checklist` | ✓ / ✗ / pending ? rows that land one by one | reel-002 |
| `ReelBuilder` | `buildReel(scenes, opts)`: scene assembly, captions, grain, auto transitions (whip/zoom/flash), camera drift, face bubble, SFX cues, music. Use for every new reel | reel-002 |
| `ProductionLine` | Hero: conveyor of products that grinds to a halt + stamp | reel-002 |
| `FaceBubble` | Circular talking-head over graphics (`pip` on a scene) | reel-002 |
| `Overlays` | `Emphasis` kinetic word, `LowerThird`, `CtaPill`, `SceneTag` | reel-001 |
| `RingHero` | Hero: finger + smart ring at night, sensor pulses, rising data, label chips, alert badge | reel-003 |
| `BreathWave` | Live signal monitor drawing to a playhead; flatline "PAUSE" bands + counter (any health/telemetry signal) | reel-003 |
| `TagStack` | Sticker tags popping in (symptoms, features, reasons) | reel-003 |
| `DayStrip` | Grid of days/nights where some qualify ("2 valid nights in 10 days") | reel-003 |
| `AppScreen` | Phone mockup with a generic app screen + result card pop (never copy a real app's UI) | reel-003 |
| `BeforeAfter` | "Until now" card dims → "Now" card arrives, with chips | reel-003 |
| `UndergroundGas` | Hero: earth cross-section, wells drill into a seam, reaction glows, gas rises, pipe to a plant (UCG, mining, drilling, CCS) | reel-004 |
| `BreakdownBar` | One total split into proportional parts; segments light up / turn hatched "CONDITIONAL" | reel-004 |
| `Logo` | Company logo from the local library (`assets/logos`), white badge on dark themes, text label if missing. Also via `logo=` on HeadlineCard and LowerThird | logo library |
| `DataRoute` | Hero: one source → two routes to one app; packets travel each lane, `blocked` ones stop at a middle hop (`via`) and drop; destination cards tick ✓ / strike "MISSING" + verdict stamp. Negative `at` = route already complete (continue across scenes). Integrations, data pipelines, API vs export, sync gaps | reel-006 |
| `DeviceTeardown` | Hero: generic laptop being taken apart, 4 views: `lid` (hinge screws spin, cable brackets glow, lid lifts off), `layers` (exploded glass/touch/OLED/shell separate, then crack), `ports` (module slides out clean, `blocked` ports flash red behind the board, `soldered` chips), `logo` (LED strip lights a diffuser behind a real `<Logo>`, hatched panel seals it). Shared `stamp` + `notes` pills. Teardowns, repairability, right-to-repair, hardware design | reel-007 |
| `FeatureLocks` | Hero: generic in-car screen (dark, any theme) with feature tiles (`remote`, `power`, `seat`, `location`, `wifi`, `camera` icons). Each tile appears, then can `lockAt` (padlock drops + `price` tag), `unlockAt` (shackle lifts, `value` counts up) or show `free` ("✓ Free" / custom `freeText`). Optional header `logo`, `notes` pills, `stamp`. 1 tile = full width, 2+ = 2-column grid. Feature subscriptions, paywalled hardware, software unlocks, "pay again for what you own" | reel-008 |
| `PriceClimb` | Hero: a price tag climbing a staircase of hikes against a dashed "expected: cheaper with age" line that gets struck out; `badge` (+40%) | reel-009 |
| `StatPair` | Two stacked big stats (kicker, value, ▲/▼ trend), optional divider | reel-009 |
| `ShelfPrices` | Hero: 1–4 generic product boxes (real `logo` badge) on a store shelf; hanging tags flip `from` → `to` at `flipAt` (old price struck, tag swings), `delta` chip pops above the box; `source`, `note`. Console / phone / grocery price hikes, "same product, new price" | reel-010 |
| `EarbudMode` | Hero: generic (unbranded) wireless earbud with a mode toggle (`from` → `to` at `switchAt`): music notes drift out before, speech waves come in and leave amplified after; optional real `logo`, `chips`, `stamp`; `settled` starts in the new mode (continue across scenes). AppScreen also takes an optional `chart` ({label, bars, focus}). Hearing features, audio launches, "your gadget can now do X" | reel-011 |
| `NotEqual` | "A ≠ B" clarifier with a slamming ≠ (myth vs fact, claim vs reality) | reel-003 |

Voice: `buildReel(scenes, {voice: {dir, manifest}})` plays `assets/vo/<reel>/<SceneId>.wav`, sets scene length from the clip, ducks music. `wordAt(line, dur, word)` (Captions) gives the frame a word is spoken. Generate with `node scripts/voiceover.mjs <reel> [voice] [--lines=file]` from `projects/<reel>/lines.json`. Hindi voices (hf_alpha, hf_beta, hm_omega, hm_psi) read Devanagari `say` text via `scripts/hindi-g2p.mjs`; `voDir` keeps language versions apart.

Caption timing: `buildReel(scenes, {timing: 'spoken'})` weights digits and $ £ € ₹ % by how long they take to say, so captions don't run ahead of the voice on number-heavy lines ("$787", "2024"). Pass the same mode to `wordAt(line, dur, word, offset, 'spoken')` so beats stay in sync. Default `'chars'` (earlier reels unchanged). Use `'spoken'` for new reels with numbers in English captions (first used: reel-008).

SFX library: whoosh, whoosh-soft, pop, tick, impact, stamp, riser, ding, error, beep, heartbeat.

## Data & story templates (template library v2)

Preview all of them in any theme: composition `TemplateGallery` (placeholder sample data, never reuse its numbers):
`node scripts/stills.mjs TemplateGallery <outDir> --themes=midnight,paper 140 290 440 …` (template *i* settles at frame `i*150+140`).
Number helpers in `format.ts`: `inrUnits` (₹ → crore/lakh), `shortUnits` (million/billion), `compact` (axis ticks).

| Component | What it does | Good for |
|-----------|--------------|----------|
| `CompanyVersus` | Two logos + VS badge, rows of bars racing out from the centre; each row's winner (`better: 'high' \| 'low'`) gets its colour + ▲; optional `verdict` | Zepto vs Blinkit, Jio vs Airtel, TCS vs Infosys |
| `LineChart` | Line draws left→right with a live value tag on the tip, area fill, round axis ticks (`ticks: 'indian' \| 'short' \| 'plain'`; `plain` = full Indian-grouped numbers for values already in crore), `reference` line, `callout` on a point; multi-`series` with legend | Stock price, inflation, user growth |
| `MoneyCounter` | Amount counts up in ₹ crore/lakh (or $ million/billion), note stack rises, lands with a flash; `compare` chip | Funding, deals, fines, revenue |
| `NewsCard` | `headline` (outlet + tag + marker highlight), `post` (generic social post) or `screenshot` (browser frame, slow scroll). Always shows SOURCE. Real, verified text only | "As reported by…", CEO posts, filings |
| `MarketShare` | Donut (or `mode: 'bar'`) filling slice by slice, auto "Others", legend with logos, `focus` slice pops out | UPI apps, phone brands, cloud |
| `FundingRound` | Logo, round pill, amount slam, valuation row with ▲/▼ note, investor chips (`leads` first) | Startup funding, IPOs |
| `Leaderboard` | Ranked rows with logo + name + proportional bar; `reveal: 'countdown'` (#5 → #1, crown on #1); `highlight` a row | Top unicorns, richest Indians |
| `RevenueBreakdown` | Total + stacked column + a row per segment (share %, growth ▲▼, note); `focus` the surprise segment | Reliance / Tata / Big Tech segments |
| `UserCounter` | Count ticks up in crore/million, a 12×5 icon field fills (`icon: user \| phone \| card`), milestone rail | UPI, Jio, ChatGPT users |
| `TerminalCode` | Terminal/code window: `cmd` lines type out, `err` flashes red, `ok`/`warn`/`comment`/`code` (light syntax colours); font shrinks to fit, window fits content; `focus` a line | SRE incidents, deploys, AI coding |
| `ArchitectureDiagram` | Nodes on a 0–100 grid with icons or logos, edges draw with labels, `flowAt` packets, `breakAt` (red dashed + ✕), node `failAt` (shakes, DOWN) | How UPI works, outage root cause, AI pipelines |
| `IncidentTimeline` | Status-page health strip swept by a playhead, header status flips (Operational → Major outage → Resolved), events land as it passes, final `stat` | CrowdStrike, AWS, UPI outages |
| `QuoteCard` | Big quote mark, words land one by one, `highlight` phrase, speaker strip (photo or initials + logo), source | CEO / founder statements (exact wording only) |
| `IndiaMap` | **Official Indian boundaries.** States light up (`highlight` by name/code), pins drop with pulse, `arcs` between pins, `focus` zooms to states, labels dodge pins | New plants, city rollouts, state data |
| `WorldMap` | Flat Equal Earth map (India point of view), countries light up, pins, routes with a travelling dot; zoom with `preset` (`asia`, `india-middle-east`, `europe`…) or `region` | Regional stories, export routes |
| `USTileMap` | US 50-state tile grid (equal squares, USPS codes): layered fills (`'all'` west→east wave or a list), `hold` a state back, `dimAt` tints older layers, live `counter` ("7 / 50"), `pulse`, `stamp`, `legend` | State-by-state laws, US rollouts, "all 50 states" (reel-012) |
| `SmartGlasses` | Generic unbranded smart glasses, front view (what a bystander sees): camera + outward recording LED with light rays and `rec` badge (`ledAt`/`ledOffAt`), tape over the LED → camera crossed out (`coverAt`), `question` bubble, leader `labels`, `chips`, `stamp` | Smart glasses, wearables privacy, camera / recording rules (reel-013) |
| `Globe` | 3D globe (orthographic) that starts on the first pin and turns to follow each route as it draws; atmosphere + graticule | Long-haul stories in 9:16: India → US, global expansion |

Maps: `assets/maps/{india,world,globe}.json`, built from Natural Earth (public domain, India point-of-view edition) by `node scripts/build-maps.mjs <folder with the geojson>`. J&K includes PoK; Ladakh includes Gilgit-Baltistan, Aksai Chin, Siachen and Shaksgam (drawn as official outline minus the other states). Never crop, edit or redraw the outline; QA with the `IndiaMapKashmir` gallery item.

## Music beds (original, synthesised)

`assets/music/<mood>.m4a`, 2 min each, made by `node scripts/make-music-moods.mjs [mood|all] [seconds]`:

| Mood | Feel | Use for |
|------|------|---------|
| `news` | Tense D minor pulse, 16th ticks, low boom every 2 bars | Breaking news, investigations, scandals |
| `hype` | 124 BPM F major pop, four-on-the-floor, bright arp | Launches, big wins, IPO pops |
| `serious` | Slow C minor piano + pad, no drums | Layoffs, crashes, health, policy |
| `uplift` | Hopeful G major piano arpeggio, soft kick + shaker | Make in India, comebacks, founders |
| `tech` | A minor glitchy square arp, tight drums | AI, SaaS, engineering, SRE |
| `luxe` | Lounge maj7 electric piano, swing, deep bass | Billionaires, luxury, wealth |
| `night-pulse` | Dark ambient pulse (`scripts/make-music.mjs`) | Default / mysterious |

Pick by the story's mood, not the theme; vary it across reels. `buildReel(scenes, {music: {src: 'music/news.m4a'}})`.

### Web security heroes (reel-014)
| Component | Use for | Key props |
|---|---|---|
| `BrowserScripts` | "The site was fine, a script on it wasn't": tracking, skimming, supply chain | `url`, `logo`, `xrayAt`, `scripts: [{label, src, at, badAt?, firstParty?}]`, `chip`, `stamp` |
| `SupplyChainFan` | One vendor, SDK or CDN feeding many sites or apps; poison spreads | `supplier: {label, sub, tag?}`, `sites: [{name, logo?}]` (≤6), `linkAt`, `poisonAt`, `more` |
| `PaymentHijack` | Crypto clippers and card skimmers (demo values only) | `mode: 'crypto'` (`from`, `to`, `swapAt`) or `'card'` (`typeAt`, `leakAt`), `attacker`, `attackerSub` |

### Indian Business templates (2026-11-18)
Built for the Indian Business account (`niches/indian-business/profile.md`), usable anywhere. Gallery items `StockChart`, `EarningsCard`, `DealDiagram`, `RegulatorOrder` (sample data only).

| Component | Use for | Key props |
|---|---|---|
| `StockChart` | What a share price did: results day, regulator order, IPO, block deal. Line goes green/red by the window's direction; price counts along as it draws; event flags pop as the line passes. Always shows "As of" + a "Not investment advice" line | `company`, `logo`, `exchange`, `ticker`, `points: [{x, y}]`, `asOf` (required), `period`, `source`, `events: [{index, label, color?}]`, `reference: {value, label}`, `disclaimer` |
| `EarningsCard` | Quarterly results with the tension in one card ("Sales up. Profit down."). Values are strings, so a filing's exact units stay intact; chips go green/red by sign, override with `color` for "up is bad" metrics | `company`, `period`, `headline`, `metrics: [{label, value, prev?, change?, color?}]`, `focus` (index), `verdict`, `source` |
| `DealDiagram` | Who owns whom and where the money flows: holding structures, promoter stakes, cross-holdings, royalties, deal structures. `owns` = solid arrow + stake pill, `money` = dashed lane with ₹ tokens moving; `cutAt` strikes a link (stake sold, deal off) | `nodes: [{id, label, sub?, logo?, x, y, focus?}]` (0–100 grid), `links: [{from, to, kind?, label?, at?, cutAt?}]`, `headline`, `stamp`, `note` |
| `CapexGap` | Hero (reel-015): "costs arrive before revenue". One column per period: cost = outlined column that lands at once, revenue = fill that grows slowly inside it, hatched uncovered part = the loss (`gap` chip above column 1). Optional `asset` chip with a pulsing tower (what triggers the cost) and an `end` badge ("Breakeven kab?"). Negative `at` = already drawn (continue across scenes). Label it illustrative unless the numbers are real. Telecom towers, factories, dark stores, EV plants, any capex-first business | `title`, `kicker`, `logo`, `periods: [{label, cost, revenue}]`, `at`, `stagger`, `gap: {text, at}`, `asset: {text, at}`, `end: {text, at, tone?}`, `costLabel`, `revenueLabel`, `note` |
| `DayCurve` | Hero (reel-016): "right power, wrong hour". A 24-hour day: demand line vs a solar hump (hourly arrays, 25 points), sun moves along an arc and sets into a moon after ~7 PM; `zones` hatch the midday `surplus` (top of the hump the grid can't take) or an evening `gap` (just under demand), each with a chip; `stamp` corner badge. Negative `at` = already drawn (continue across scenes). Label it illustrative unless the curves are real. Curtailment, peak shortages, batteries, time-of-day tariffs, EV charging | `title`, `kicker`, `demand`, `solar`, `at`, `drawFrames`, `sun: {from, to, at, len}`, `zones: [{from, to, text, sub?, at, kind?, tone?}]`, `stamp: {text, at, tone?}`, `note` |
| `RegulatorOrder` | An RBI / SEBI / CCI / TRAI / court order as a paper document: regulator name as **text only (never an emblem)**, verbatim excerpt, highlighter sweep on the key phrase, stamp, the company's response underneath, source line | `regulator`, `short`, `kind`, `refNo`, `date`, `matter`, `excerpt: string[]` (exact wording), `highlight`, `stamp: {text}`, `response: {who, text}`, `source` |

## Catalog and reelKit (2026-11-20)
- `CATALOG.md` (generated by `node scripts/make-catalog.mjs`) lists every component's props in one file. Re-run it after adding or changing a template.
- `reelKit.tsx`: `voiceKit(lines, manifest)` gives `L / F / at / s` (the helpers every reel used to copy by hand) plus `<Fine />` small print. New reels from `npm run reel:new` use it; older reels are untouched.
- Existing templates are locked during reel builds (see CLAUDE.md); add new templates freely.

## TugOfWar (2026-11-20, reel-017)
- Hero for any "X says yes, Y says no" standoff: regulator vs owner, founder vs investor, two shareholders. Two side cards (name, sub, logo, demand word stamped in), a rope whose centre flag slides through `steps` (pos −1..1), chips stacking under each side, optional stamp and note.

## PackShrink (2026-11-20, reel-018)
- Hero for shrinkflation / "same price, less product": a generic, unbranded snack pack with a fixed price tag (`price`). The window shows `from.count` biscuits; at `shrinkAt` they drop out one by one (every `step` frames) down to `to.count` and the pack narrows, while the tag stays put. The grams label swaps `from.label` → `to.label`; `focusAt` highlights and pulses it ("check the grams"). Optional `chips` (cost drivers), `stamp`, `note`. Label it illustrative unless the counts are real. FMCG price-pack architecture, ₹5/₹10 price points, grammage cuts, input-cost stories.

## CostWaterfall (2026-11-20, reel-020)
- Hero for cost escalation: the first estimate is one muted bar; each add-on (taxes, land, inflation…) lands as a floating bar that starts where the last ended, name left / amount right on each row; a running counter ticks up in the header; `unknown: true` hatches a remainder nobody itemised; the `total` bar lands last (optional `stamp`). Props: `title`, `kicker`, `base: {label, value, display?, at?}`, `steps: [{label, sub?, value, display?, at, tone?, unknown?}]`, `total: {label, value?, display?, at, stamp?}`, `format(v)` (default ₹ lakh crore), `counterLabel`, `note`. Infra overruns, project budgets, a bill's hidden charges, fare break-ups.

## RechargePlan (2026-11-20, reel-021)
- Hero for prepaid / subscription plans: a perforated plan ticket with an operator header band (`logo`, `operator`, `tag`; use `\n` for a line break), a big `price`, a `validity` pill and `benefits` rows (`label`, `sub`, `icon`: call · data · sms · network · calendar · gift, `at`, `tone`) landing one by one. Optional price flip (`to` + `flipAt`: old price struck, new one lands, `delta` chip), `stamp`, `note`. Reuse the same ticket across scenes as a motif (₹0 free offer → paid pack → hiked plan). Telecom tariffs, OTT plans, recharge-hike stories.

## FuelPump (2026-11-20, reel-022)
- Hero for frozen fuel prices / under-recoveries: a generic, unbranded diesel pump whose dark-glass display shows a fixed amber `price` (`priceLabel` above it; keep it short) and an optional red lock badge (`lockAt`, `lockText`, default FROZEN). `rows` land under the price: `{label, value?, counter?: {from?, to, at, frames?, prefix?, suffix?, decimals?}, at, tone?}`; counters tick up while fuel runs through the hose (dashes + drips; `flow: [start, end]` overrides). Optional `chips`, `stamp`, `note`; gentle camera push so it never sits still. Reuse it across scenes as a motif (frozen price + loss → litres up + daily loss). Fuel prices, LPG/CNG, any "price held, cost rising" story.

## FlowChain (2026-11-20, reel-022 v2)
- A big vertical chain of 2–4 cards (3 reads best) joined by arrows with money pills. `nodes` = {label, sub, value (big number), items (chips landing on words), color, focus (glow), strikeAt, at}; `links` = {label, at, color, kind 'money' (tokens flow) | 'plain', token}. Optional `kicker`, `title`, `stamp` (lands over the title, never over the cards), `nodeH` (240), `gap` (140). Cards land in 8 frames, so a hard cut never shows an empty frame. Use it instead of DealDiagram when the flow is a simple chain that must read on a phone (value chain, where the loss goes, who pays whom).
| `fit` (`Fit` / `Unfit`) | Auto-fit: reel:build measures each graphic scene and writes `fit.json`; `buildReel({fit, lead})` scales (1–1.3×) and centres content between the top safe zone and the captions. `Background` and `Fine` stay fixed. `lead: 6` starts visuals 0.2 s before each cut. New reels get both from reel:new | reel-021 |

## Full-frame visual grammar (2026-11-22, after the quality review)
Rated reels looked like a slideshow of small cards; these fill the frame and are the default building blocks now.
- **HeroNumber**: one giant number that slams in (optional count-up, logo, kicker, context line, `stamp`). The hook frame and big reveals.
- **PhotoStage**: a real photo full-bleed with a slow Ken Burns push, kicker / title / number above the captions, credit at the top. Photos from `node scripts/photo-fetch.mjs "<place or product>"` (Wikimedia Commons, free licences only, credit in `assets/photos/<slug>.json`). Label photos as what they are, never as the specific scene of the story.
- **HeadlineZoom**: proof. A real headline typeset big on a paper sheet, slow push-in, a marker sweeping the phrase that matters. Exact wording + outlet + date only.
- **VersusSplit**: two full-height halves (logo/name, big value, label), VS badge, the winner glows at `winnerAt`. Rivalries, before/after, you vs the company.
- **KineticLine**: 3–9 big words springing in on the spoken frame. The twist, the "so what".
- **Presenter** ("Kabir"): cartoon stand-in host used by `ARoll` / `Split` / `FaceBubble` when there's no recording (`mode` full / split / bubble), mouth driven by the scene's voice loudness via `voiceContext.ts` (ReelBuilder provides it). Replaced automatically once `raw/face/<scene>.mp4` exists.

## QA markers (for the auto-check in `src/QAProbe.tsx`)
- `data-qa="overlay-ok"`: an overlap the template intends (the VS badge across the seam of two cards in VersusSplit / CompanyVersus). The overlap check skips it. Use it only for designed overlaps, never to silence a misplaced stamp.
- `data-qa="presenter"`: the stand-in host (Presenter). Its lip-sync isn't counted as a visual beat by the hold check.
- Stamps, chips and labels in new templates sit in empty space beside what they label (24 px gap), never on top of text, a bar edge or a photo; the overlap check blocks a reel when they do.

## Themes follow the engine rules
Every theme (midnight, paper, cloud, terminal, neon, newsprint, luxe, pop, bharat, markets, mint, bazaar) and any new one changes colours, type and texture only. Templates read sizes from their own code, so a new theme can't shrink text; `muted` must stay readable (it carries source lines): aim for 4.5:1 contrast on `bg` and `panel`. New theme checklist: add it to `templates/theme.ts` (+ a backdrop in `Background.tsx` if it has its own texture), `web/src/lib/looks.ts`, `web/src/lib/ui.ts`, `scripts/reel-options.json` (themes + the niche pool), the niche profile's theme pool, then `node scripts/look-previews.mjs <theme>` (the auto-check applies to the next new reel).

