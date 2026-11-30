# Template catalog (generated — node scripts/make-catalog.mjs)

Import from `../../templates/<File>`. Props marked `?` are optional. Types like Tone/Sfx live in theme.ts / ReelBuilder.tsx.
Templates are read-only while building a reel (see CLAUDE.md); if one truly lacks a needed prop, say so in notes.md.

## Reel basics (ReelBuilder / reelKit / theme)
- Scene = {id: string; kind: Kind; dur?: number; line: string; render: (d: number) => React.ReactNode; pip?: BubbleCorner; transition?: Transition; sfx?: {at: number; name: Sfx; volume?: number}[]}
- Kind = 'A' | 'V' | 'S' (A = on camera, V = full graphic, S = split) · Transition = 'cut' | 'whip' | 'zoom' | 'flash'
- Sfx = 'whoosh' | 'whoosh-soft' | 'pop' | 'tick' | 'impact' | 'stamp' | 'riser' | 'ding' | 'error' | 'beep' | 'heartbeat'
- ReelOptions = {theme?: ThemeName; music?: {src: string; volume?: number}; voice?: {dir: string; manifest: Record<string, unknown>; pad?: number}; timing?: Timing; fit?: Record<string, FitT | null | undefined>; lead?: number}
- Tone = 'accent' | 'good' | 'bad' | 'blue' | 'muted' | 'text'
- reelKit: `const {L, F, at, s, pad} = voiceKit(lines, manifest)` · L(id) caption · F(id) scene frames · at(id, word, offset) frame where word is spoken · s(frames) seconds · `<Fine text top? />` small print

## ARoll
- `<ARoll />` {dur: number; framing?: string; punch?: number; src?: string; trimBefore?: number; host?: 'full' | 'split'; children?: React.ReactNode}

## AppScreen
Phone mockup showing a generic app screen with a result card that pops in like a notification.
- `<AppScreen />` {app: string; section: string; device?: string; result: {label: string; title: string; detail: string; tone?: Tone | string; at: number}; cta?: string; note?: string; chart?: {label: string; bars?: number[]; focus?: number}}

## ArchitectureDiagram
Boxes-and-arrows system diagram: nodes pop in, edges draw, packets flow, and a failure can break an edge or take a node down. "How UPI works", "How the outage happened", AI agent pipelines.
- `<ArchitectureDiagram />` {title?: string; nodes: ArchNode[]; edges: ArchEdge[]; height?: number; delay?: number} · ArchNode = {id: string; label: string; sub?: string; x: number; y: number; icon?: 'user' | 'phone' | 'server' | 'db' | 'cloud' | 'bank' | 'lock' | 'globe' | 'cpu' | 'queue'; logo?: string; color?: Tone | string; at?: number; failAt?: number} · ArchEdge = {from: string; to: string; label?: string; at?: number; flowAt?: number; breakAt?: number; color?: Tone | string}

## Background
Theme-aware backdrop behind every graphic scene. `tint` colours the glow/blobs. Always full frame, even when the scene's content is auto-fitted (see fit.tsx).
- `<Background />` {tint?: Tone | string}

## BarCompare
Side-by-side vertical bars with an optional multiplier badge between them.
- `<BarCompare />` {title: string; bars: Bar[]; max: number; badge?: string; delay?: number; barArea?: number; top?: number} · Bar = {label: string; value: number; display: string; color: Tone | string}

## BeforeAfter
Two stacked cards: what it was → what it's becoming, with an arrow between.
- `<BeforeAfter />` {before: Side; after: Side; switchAt: number} · Side = {label: string; title: string; items: string[]}

## BigNumber
- `<BigNumber />` {to: number; from?: number; prefix?: string; suffix?: string; kicker?: string; sub?: string; color?: Tone | string; locale?: string; decimals?: number; delay?: number; countFrames?: number; size?: number}

## BreakdownBar
One total split into proportional parts (committed vs conditional, revenue mix...).
- `<BreakdownBar />` {title?: string; total: string; segments: Segment[]; stamp?: string} · Segment = {label: string; value: number; display: string; sub?: string; color?: Tone | string; at: number; conditionalAt?: number}

## BreathWave
Live breathing monitor: the signal draws in real time up to a playhead, flattens during pauses (red bands), and a counter ticks up per pause.
- `<BreathWave />` {title?: string; pauses: [number, number][]; period?: number; counterLabel?: string}

## BrowserScripts
Hero: a generic browser window. The page looks normal (logo, padlock); x-ray reveals the third-party <script> tags it loads, and any of them can turn malicious. Web security, supply chain, tracking stories.
- `<BrowserScripts />` {url: string; logo?: string; kicker?: string; lock?: boolean; lockNoteAt?: number; lockNote?: string; xrayAt?: number; scripts?: PageScript[]; chip?: {text: string; at: number; color?: Tone | string}; stamp?: {text: string; at: number; color?: Tone | string}} · PageScript = {label: string; src: string; at: number; badAt?: number; firstParty?: boolean}

## CapexGap
Hero: "costs arrive before revenue". Each period shows the full cost as an outlined column (lands at once, every period) and revenue as a fill that grows slowly inside it; the uncovered part is hatched as the gap (the lo
- `<CapexGap />` {kicker?: string; title: string; logo?: string; periods: {label: string; cost: number; revenue: number}[]; at?: number; stagger?: number; gap?: {text: string; at: number}; asset?: {text: string; at: number}; end?: {text: string; at: number; tone?: Tone | string}; costLabel?: string; revenueLabel?: string; note?: string}

## Captions
Estimates word timings across a scene. `*phrase*` marks emphasis. Replace with transcript timings once real audio exists.
- `<Captions />` {words: CapWord[]} · CapWord = {text: string; start: number; end: number; emph: boolean}
- helpers: `timeWords`, `wordAt`

## Checklist
`pending` rows show an amber "?" (an open condition, e.g. approvals not yet granted). Rows that tick (✓), fail (✗) or stay open (?) one by one. A failing row gets extra weight.
- `<Checklist />` {title?: string; items: {label: string; ok: boolean; at: number; pending?: boolean}[]}

## CompanyVersus
Two companies head to head: logos + VS badge, then rows of bars racing outward from the centre. Each row's winner gets its side's colour and a ▲ marker. Zepto vs Blinkit, Jio vs Airtel, TCS vs Infosys.
- `<CompanyVersus />` {title?: string; left: VersusSide; right: VersusSide; rows: VersusRow[]; verdict?: string; showNames?: boolean; delay?: number; stagger?: number} · VersusSide = {name: string; logo?: string; color?: Tone | string} · VersusRow = {label: string; left: number; right: number; leftDisplay?: string; rightDisplay?: string; prefix?: string; suffix?: string; better?: 'high' | 'low' | 'none'}

## CostWaterfall
Hero: cost escalation as a waterfall. The first estimate is one bar; every add-on (taxes, land, inflation…) lands as a floating bar that starts where the last one ended, a running counter ticks up in the header,
- `<CostWaterfall />` {kicker?: string; title: string; base: {label: string; value: number; display?: string; at?: number}; steps: WaterfallStep[]; total?: {label: string; value?: number; display?: string; at: number; stamp?: string}; format?: (v: number) => string; counterLabel?: string; note?: string} · WaterfallStep = {label: string; value: number; display?: string; sub?: string; at: number; tone?: Tone | string; unknown?: boolean}

## DataRoute
Hero: one data source, two routes to the same app. Packets (metrics, files, fields) travel each lane; on a route with a middle hop (`via`), the `blocked` packets stop there, turn red and drop.
- `<DataRoute />` {title?: string; source: Node; dest: Node; packets: string[]; routes: [Route, Route]} · Node = {label: string; logo?: string; sub?: string} · Route = {label: string; via?: Node; blocked?: string[]; at: number; verdict?: {text: string; tone?: Tone | string}}

## DayCurve
One value per hour, 0..24 (25 points). Any units; both curves share one scale. Hero: a 24-hour day. Demand line vs a solar hump; zones mark midday surplus (curtailed) and the evening gap.
- `<DayCurve />` {kicker?: string; title: string; demand: Curve; solar: Curve; at?: number; drawFrames?: number; sun?: {from: number; to: number; at: number; len?: number}; zones?: Zone[]; demandLabel?: string; solarLabel?: string; stamp?: {text: string; at: number; tone?: Tone | string}; note?: string} · Curve = number[] · Zone = {from: number; to: number; text: string; sub?: string; at: number; tone?: Tone | string; kind?: 'surplus' | 'gap'}

## DayStrip
A row of days/nights where a few qualify (e.g. "2 valid nights within 10 days").
- `<DayStrip />` {title?: string; days?: number; unit?: string; valid: {index: number; at: number}[]; big: string; sub: string; icon?: 'moon' | 'sun'}

## DealDiagram
Edge point of a box (centre c, half sizes) in the direction of another point. Ownership and money-flow diagram: who owns whom (stake arrows with % pills) and where the money goes
- `<DealDiagram />` {title?: string; headline?: string; nodes: DealNode[]; links: DealLink[]; stamp?: {text: string; at: number; color?: Tone | string}; note?: string; delay?: number} · DealNode = {id: string; label: string; sub?: string; logo?: string; x: number; y: number; at?: number; color?: Tone | string; focus?: boolean} · DealLink = {from: string; to: string; kind?: 'owns' | 'money'; label?: string; at?: number; color?: Tone | string; cutAt?: number}

## DeviceTeardown
Hero: a generic laptop being taken apart (repairability, teardowns, right-to-repair, hardware design). Four views of the same device, so one reel can walk through a teardown scene by scene:
- `<DeviceTeardown />` {mode: 'lid' | 'layers' | 'ports' | 'logo'; title?: string; screws?: number; screwsAt?: number; bracketsAt?: number; liftAt?: number; layers?: string[]; separateAt?: number; crackAt?: number; module?: {label: string; at: number; note?: string}; blocked?: {label: string; at: number; note?: string}; soldered?: Chip[]; logo?: string; ledAt?: number; panelAt?: number; stamp?: Beat; notes?: Beat[]} · Chip = {label: string; at: number} · Beat = {text: string; at: number; tone?: Tone | string}

## DotGrid
"X out of 100" unit chart. Cells ripple in, then the highlighted ones light up.
- `<DotGrid />` {kicker: string; value: string; label: string; lit: number[]; total?: number; cols?: number; litAt?: number}

## EarbudMode
Hero: a generic (unbranded) wireless earbud with a mode toggle. Before the switch, music notes drift out; after it, incoming speech waves hit the bud and leave as bigger, brighter waves (amplification).
- `<EarbudMode />` {kicker?: string; logo?: string; from?: string; to?: string; switchAt: number; chips?: {text: string; at: number; color?: Tone | string}[]; stamp?: {text: string; at: number; color?: Tone | string}; settled?: boolean}

## EarningsCard
Results card: company + period, metrics land row by row with YoY chips, the `focus` row pops, and a verdict bar names the tension. Values are strings so filings' exact units stay intact.
- `<EarningsCard />` {company: string; logo?: string; period: string; kicker?: string; headline?: string; metrics: EarningsMetric[]; focus?: number; verdict?: string; verdictColor?: Tone | string; source: string; delay?: number} · EarningsMetric = {label: string; value: string; prev?: string; change?: string; color?: Tone | string}

## FaceBubble
Small circular talking-head shown over full-graphic scenes so the viewer keeps a face. Without `src` the stand-in cartoon host (Presenter) speaks in the bubble.
- `<FaceBubble />` {corner: BubbleCorner; src?: string; trimBefore?: number} · BubbleCorner = 'tl' | 'tr' | 'bl' | 'br'

## FeatureLocks
Hero: a generic in-car screen whose built-in features sit behind monthly fees (feature subscriptions, paywalled hardware, software unlocks, "pay again for what you own").
- `<FeatureLocks />` {title?: string; vehicle?: string; logo?: string; features: Feature[]; notes?: Beat[]; stamp?: Beat} · Feature = {label: string; icon: FeatureIcon; at: number; price?: string; lockAt?: number; unlockAt?: number; value?: {from: number; to: number; unit: string}; free?: boolean; freeText?: string; sub?: string} · Beat = {text: string; at: number; tone?: Tone | string}

## FlowChain
Big vertical chain of 2–4 cards joined by labelled arrows (money flows, value chains, "where the loss goes"). Fills ~1000 px of the 9:16 frame; cards land in 8 frames so nothing reads empty after a cut.
- `<FlowChain />` {kicker?: string; title?: string; nodes: FlowNode[]; links: FlowLink[]; stamp?: {text: string; at: number; color?: Tone | string}; nodeH?: number; gap?: number} · FlowNode = {label: string; value?: string; sub?: string; logo?: string; items?: {text: string; at: number}[]; at?: number; color?: Tone | string; focus?: boolean; strikeAt?: number} · FlowLink = {label: string; at?: number; color?: Tone | string; kind?: 'money' | 'plain'; token?: string}

## FuelPump
Hero: a generic, unbranded fuel pump whose price display is locked while the litres / loss rows tick up (frozen fuel prices, under-recoveries, "same price, rising cost"). The display is a device, so it looks
- `<FuelPump />` {kicker?: string; title?: string; price: string; priceLabel?: string; lockAt?: number; lockText?: string; rows?: Row[]; flow?: [number, number]; chips?: Beat[]; stamp?: Beat; note?: string} · Row = {label: string; value?: string; counter?: Counter; at: number; tone?: Tone | string} · Beat = {text: string; at: number; tone?: Tone | string}

## FundingRound
One card for a funding/IPO round: logo, round pill, amount slamming in, valuation row and investor chips. Investors use the logo library when available, text chips otherwise.
- `<FundingRound />` {company: string; logo?: string; round: string; amount: string; valuation?: string; valuationNote?: string; investors?: string[]; leads?: string[]; date?: string; use?: string; color?: Tone | string; delay?: number}

## Gauge
Semicircular meter (inflation vs target band, utilisation, scores…). The needle moves through `steps`.
- `<Gauge />` {title?: string; min: number; max: number; bands: Band[]; marks?: {value: number; label: string}[]; steps: Step[]; suffix?: string; decimals?: number} · Band = {from: number; to: number; color: Tone | string; label?: string} · Step = {value: number; label: string; at: number}

## Globe
3D-looking globe (orthographic projection) for long-distance stories in 9:16: it starts on the first pin and turns to follow each route as it draws ("Indian company enters the US", export routes, undersea cables).
- `<Globe />` {title?: string; headline?: string; highlight?: GlobeHighlight[]; pins?: GlobePin[]; arcs?: GlobeArc[]; center?: [number, number]; spin?: number; size?: number; top?: number; delay?: number} · GlobeHighlight = {country: string; color?: Tone | string; at?: number; label?: string} · GlobePin = {name: string; lat: number; lon: number; at?: number; color?: Tone | string; label?: string} · GlobeArc = {from: string; to: string; at?: number; color?: Tone | string; frames?: number}

## HeadlineCard
Per-word stagger (plain function, safe inside map).
- `<HeadlineCard />` {kicker: string; headline: string; highlight?: string; meta?: string; source?: string; logo?: string}

## HeadlineZoom
Proof, full frame: a real headline typeset huge on a newspaper/web sheet that fills the width, the camera slowly pushing in, and a marker sweeping across the phrase that matters at `at`. Only real, verified wording with 
- `<HeadlineZoom />` {outlet: string; date: string; headline: string; highlight?: string; dek?: string; section?: string; at?: number}

## HeroNumber
Full-frame hero number: one figure as big as the frame allows, slammed in with a shake, a faint giant echo of it drifting behind, a kicker above and one line of context under it. Fills the band between the top safe zone 
- `<HeroNumber />` {value: string; kicker?: string; context?: string; color?: Tone | string; logo?: string; count?: {to: number; from?: number; decimals?: number; frames?: number}; stamp?: {text: string; at: number; color?: Tone | string}; at?: number}

## IncidentTimeline
Outage story: a status-page style health strip sweeps left → right (green → amber → red → green), the header status flips with it, and timeline events land as the playhead passes them.
- `<IncidentTimeline />` {title?: string; service: string; health: number[]; events: IncidentEvent[]; stat?: {value: string; label: string}; start?: string; end?: string; delay?: number; sweepFrames?: number} · IncidentEvent = {time: string; label: string; kind?: 'ok' | 'warn' | 'down' | 'fix' | 'info'; pos?: number}

## IndiaMap
Official Indian boundaries (Natural Earth, India point of view; built by scripts/build-maps.mjs). J&K includes PoK; Ladakh is drawn as the official outline minus every other state inside the Kashmir box,
- `<IndiaMap />` {title?: string; headline?: string; highlight?: MapHighlight[]; pins?: MapPin[]; arcs?: MapArc[]; focus?: string | string[]; width?: number; top?: number; delay?: number; labels?: boolean} · MapHighlight = {state: string; color?: Tone | string; at?: number; label?: string; value?: string} · MapPin = {name: string; lat: number; lon: number; at?: number; color?: Tone | string; label?: string; big?: boolean} · MapArc = {from: string; to: string; at?: number; color?: Tone | string}
- helpers: `stateCode`, `projectIndia`

## KineticLine
Big kinetic typography in the middle of the frame: each word (or short phrase) pops in on the frame it's spoken (pass `at` from reelKit's at()), stacked in lines that fill the band above the captions. Emphasised words ar
- `<KineticLine />` {words: Word[]; align?: 'center' | 'left'} · Word = {text: string; at: number; emph?: boolean; color?: Tone | string; br?: boolean}

## Leaderboard
Ranked list (top 5 unicorns, richest Indians, biggest IPOs) with proportional bars. Countdown mode builds suspense: #5 → #1, and #1 gets a crown.
- `<Leaderboard />` {title?: string; headline?: string; items: RankItem[]; highlight?: number; reveal?: 'top-down' | 'countdown'; logos?: boolean; delay?: number; stagger?: number} · RankItem = {name: string; value: number; display: string; logo?: string; sub?: string; color?: Tone | string}

## LineChart
Line chart that draws itself left → right with a live value tag riding the tip, soft area fill, optional reference line and a callout that lands when the line reaches it.
- `<LineChart />` {title?: string; headline?: string; points?: LinePoint[]; series?: LineSeries[]; color?: Tone | string; prefix?: string; suffix?: string; decimals?: number; ticks?: 'indian' | 'short' | 'plain'; yMin?: number; yMax?: number; callout?: {index: number; label: string; color?: Tone | string}; reference?: {value: number; label: string}; delay?: number; drawFrames?: number; labelEvery?: number} · LinePoint = {x: string; y: number} · LineSeries = {name?: string; points: LinePoint[]; color?: Tone | string}

## Logo
Theme-aware company logo from the local library (assets/logos, filled by scripts/logo-fetch.mjs). Logos are never recoloured or redrawn: on dark themes they sit on a white badge so any
- `<Logo />` {name: string; height?: number; badge?: 'auto' | 'always' | 'never'; maxWidth?: number}
- helpers: `logoId`

## MarketShare
Who owns the market: an animated donut (or stacked bar) filling slice by slice, plus a legend with logos and counting percentages. UPI apps, smartphone brands, cloud providers, quick commerce.
- `<MarketShare />` {title?: string; items: ShareItem[]; mode?: 'donut' | 'bar'; center?: string; centerSub?: string; focus?: number; othersLabel?: string; delay?: number; source?: string} · ShareItem = {name: string; share: number; color?: Tone | string; logo?: string}

## MoneyCounter
Money counting up with Indian units (₹4,200 crore) or short scale ($1.5 billion), a stack of notes rising behind it and a flash when it lands. Funding, deals, fines, revenue.
- `<MoneyCounter />` {amount: number; currency?: '₹' | '$' | '€' | '£'; unit?: InrUnit | ShortUnit; decimals?: number; kicker?: string; sub?: string; compare?: string; color?: Tone | string; delay?: number; countFrames?: number}

## NewsCard
Shows what someone else published, always with its source on screen. Generic frames only: never copy a site's or app's exact UI, and never invent a quote or post — use real, verified text.
- `<NewsCard />` HeadlineVariant | PostVariant | ScreenshotVariant · HeadlineVariant = Common & {variant?: 'headline' · PostVariant = Common & {variant: 'post' · ScreenshotVariant = Common & {variant: 'screenshot'

## NotEqual
"A ≠ B" clarifier: two terms stacked, a big ≠ slams between them.
- `<NotEqual />` {left: string; right: string; at: number; leftTone?: Tone | string; rightTone?: Tone | string; note?: string}

## Overlays
Big kinetic word that pops over A-roll ("30 CRORE+", "KYUN?"). Dark themes: glowing text. Light themes: text on a solid tilted block for contrast over footage.
- `<Emphasis />` {text: string; kicker?: string; color?: Tone | string; delay?: number; top?: number; size?: number}
- `<LowerThird />` {title: string; sub?: string; delay?: number; top?: number; logo?: string}
- `<CtaPill />` {text: string; delay?: number; top?: number}
- `<SceneTag />` {id: string; kind: string}

## PackShrink
Hero: a generic, unbranded snack pack with a fixed price tag. The window shows the biscuits inside; at `shrinkAt` they drop out one by one and the pack narrows while the price stays put (shrinkflation,
- `<PackShrink />` {kicker?: string; title?: string; price: string; from: PackState; to?: PackState; shrinkAt?: number; step?: number; priceAt?: number; focusAt?: number; chips?: Beat[]; stamp?: Beat; note?: string} · PackState = {count: number; label: string} · Beat = {text: string; at: number; tone?: Tone | string}

## PaymentHijack
Obviously fake demo values only (test card number, made-up addresses). Never show a real victim's or attacker's data. Hero: a generic payment form being hijacked by an injected script.
- `<PaymentHijack />` (Crypto | Card) & {kicker?: string · Crypto = {mode: 'crypto'; coin?: string; from: string; to: string; swapAt: number} · Card = {mode: 'card'; typeAt: number; leakAt: number; number?: string; expiry?: string; cvv?: string}

## PhotoStage
Full-bleed real photo (the place, the product, the plant, the person) with a slow Ken Burns push toward `focus`, a readable gradient and an optional title / number block sitting just above the captions. The credit line i
- `<PhotoStage />` {src: string; credit: string; kicker?: string; title?: string; number?: string; color?: Tone | string; focus?: [number, number]; zoom?: number; dim?: number; at?: number}

## Pillars
Takeaway stack: a struck-out misconception followed by numbered pillars.
- `<Pillars />` {lead: string; struck: string; strikeAt?: number; items: {title: string; icon: Icon; at: number}[]} · Icon = 'shield' | 'market' | 'export'

## Presenter
Stand-in host: an original cartoon anchor ("Kabir") who speaks the voiceover until the creator records their own face. The mouth follows the loudness of the scene's voice clip (ReelBuilder passes it through VoiceContext)
- `<Presenter />` {mode?: 'full' | 'split' | 'bubble'; punch?: number}

## PriceClimb
Hero: a price tag climbing a staircase of price hikes, against a dashed "expected: cheaper with age" line that gets struck out. Console / phone / subscription price hikes, inflation on one product, "pay more for old tech
- `<PriceClimb />` {kicker?: string; product: string; logo?: string; steps: PriceStep[]; prefix?: string; expected?: {label: string; at: number; strikeAt?: number}; badge?: {text: string; at: number; tone?: Tone | string}; source?: string; yMin?: number; yMax?: number} · PriceStep = {label: string; price: number; display?: string; at: number; tone?: Tone | string}

## ProcessFlow
Vertical step-by-step logic chain. Last step is styled as the payoff.
- `<ProcessFlow />` {steps: string[]; title?: string; at: number[]; strike?: {index: number; at: number}}

## ProductionLine
Hero visual: products moving on a conveyor that grinds to a halt, then a stamp slams down.
- `<ProductionLine />` {kicker?: string; stopAt: number; decel?: number; stamp?: string; stampAt?: number; item?: 'dropper' | 'box'}

## QuoteCard
Big pull-quote: oversized quote mark, words landing one by one, highlighted phrase, speaker strip with photo or initials and company logo. CEO statements, founder interviews.
- `<QuoteCard />` {quote: string; name: string; role?: string; photo?: string; logo?: string; highlight?: string; source?: string; delay?: number}

## RechargePlan
Hero: a prepaid recharge plan "ticket" (perforated card): operator header, big price, validity pill, benefit rows landing one by one, optional price flip (old struck → new + delta chip) and a stamp.
- `<RechargePlan />` {kicker?: string; title?: string; logo?: string; operator: string; tag?: string; price: string; to?: string; flipAt?: number; delta?: string; at?: number; validity?: string; benefits: PlanBenefit[]; stamp?: {text: string; at: number; tone?: Tone | string}; note?: string; tone?: Tone | string} · PlanBenefit = {label: string; sub?: string; icon?: PlanIcon; at: number; tone?: Tone | string}

## RegulatorOrder
A document looks like paper in every theme. Fraunces is loaded by theme.ts for every reel; Georgia is only a fallback.
- `<RegulatorOrder />` {regulator: string; short?: string; kind?: string; refNo?: string; date: string; matter?: string; excerpt: string[]; highlight?: string; stamp?: {text: string; at?: number; color?: Tone | string}; response?: {who: string; text: string}; source: string; delay?: number}

## RevenueBreakdown
Where the money comes from: total on top, a tall stacked column that fills segment by segment, and a row per segment with share, growth arrow and an optional note. Reliance, Tata, Adani, Big Tech.
- `<RevenueBreakdown />` {title?: string; company?: string; total: string; totalLabel?: string; segments: Segment[]; focus?: number; delay?: number} · Segment = {name: string; value: number; display: string; color?: Tone | string; growth?: string; note?: string; logo?: string}

## RingHero
Deterministic star field. Hero: a finger wearing a smart ring at night, sensor pulses radiating out,
- `<RingHero />` {chips?: {text: string; at: number}[]; badge?: {text: string; at: number}}

## RouteMap
Abstract supply-chain map: nodes + arcs on a dot field, no country borders. Nodes are placed roughly geographically; tweak `nodes` per story.
- `<RouteMap />` {nodes: MapNode[]; links: MapLink[]; state: Record<string, NodeState>; chips?: MapChip[]; title?: string; banner?: {text: string; at: number; color: Color}} · MapNode = {id: string; x: number; y: number; label: string; sub?: string} · MapLink = {from: string; to: string; color: Color; drawAt: number; drawLen?: number; dashed?: boolean; broken?: number} · NodeState = {r: number; color: Color; at: number; pulse?: boolean; flicker?: {at: number; color: Color}; ghost?: boolean; ring?: {at: number; r: number; label: string}} · MapChip = {text: string; x: number; y: number; at: number; color: Color} · Color = Tone | string

## ShelfPrices
Generic console/device box (no real product art): a box with a device silhouette. Hero: products on a store shelf with hanging price tags that flip from the old price to the new one,
- `<ShelfPrices />` {kicker?: string; title?: string; items: ShelfItem[]; source?: string; note?: string} · ShelfItem = {name: string; logo?: string; sub?: string; from: string; to?: string; delta?: string; at: number; flipAt?: number; tone?: Tone | string}

## SmartGlasses
Hero: generic, unbranded smart glasses seen from the front (what a bystander sees). A camera sits in one corner, the outward recording LED in the other. The LED can switch on (with light rays),
- `<SmartGlasses />` {kicker?: string; ledAt?: number; ledOffAt?: number; rec?: boolean; coverAt?: number; question?: {text: string; at: number}; labels?: {camera?: {text: string; at: number}; led?: {text: string; at: number}}; chips?: {text: string; at: number; color?: Tone | string}[]; stamp?: {text: string; at: number; color?: Tone | string}; cy?: number}

## Split
Graphic on top, talking head on the bottom half. Counts as on-camera time.
- `<Split />` {dur: number; top: React.ReactNode; framing?: string; src?: string; trimBefore?: number}

## StatPair
Two contrasting numbers stacked (e.g. GDP 7% ↑ vs inflation 6.09% ↑) with an optional "BUT…" divider.
- `<StatPair />` {top: Stat; bottom: Stat; divider?: {text: string; at: number}} · Stat = {kicker: string; value: string; sub?: string; color?: Tone | string; trend?: 'up' | 'down'; at: number}

## StatementCard
- `<StatementCard />` {speaker: string; context?: string; statement: string; expected?: string; initials?: string; note?: string; color?: Tone | string}

## StockChart
Chart area inside the card padding. Share-price card for business stories: ticker header, price that counts along as the line draws,
- `<StockChart />` {company: string; logo?: string; exchange?: string; ticker: string; points: StockPoint[]; currency?: string; period?: string; asOf: string; source?: string; events?: StockEvent[]; color?: Tone | string; reference?: {value: number; label: string}; disclaimer?: string | false; decimals?: number; delay?: number; drawFrames?: number; labelEvery?: number} · StockPoint = {x: string; y: number} · StockEvent = {index: number; label: string; color?: Tone | string}

## SupplyChainFan
Hero: one shared supplier feeding code into many unrelated websites. Poison it once and every site that loads it turns red. Software supply chain, third-party scripts, SDK / CDN / vendor incidents.
- `<SupplyChainFan />` {kicker?: string; supplier: {label: string; sub?: string; tag?: string}; sites: Site[]; linkAt?: number; poisonAt?: number; more?: {text: string; at: number}; stamp?: {text: string; at: number}} · Site = {name: string; logo?: string}

## TagStack
Sticker-like tags that pop in one by one (symptoms, features, reasons...).
- `<TagStack />` {title?: string; tags: {text: string; at: number}[]; color?: Tone | string; top?: number}

## TerminalCode
Colours keywords, strings, numbers and comments in a code line. Deliberately simple. Terminal / code window: commands type out after a prompt, output lines print, errors flash red,
- `<TerminalCode />` {title?: string; lines: TermLine[]; prompt?: string; speed?: number; focus?: number; delay?: number; height?: number; fontSize?: number} · TermLine = {text: string; kind?: 'cmd' | 'out' | 'err' | 'ok' | 'warn' | 'comment' | 'code' | 'blank'; at?: number}

## Timeline
Vertical escalation timeline. Items appear at `at` (negative = already shown, so a follow-up scene can continue the same timeline). Latest item is highlighted.
- `<Timeline />` {title?: string; items: TimelineItem[]} · TimelineItem = {date: string; title: string; sub?: string; at: number; color?: Tone | string}

## TugOfWar
Hero: two sides pulling one rope (regulator vs owner, founder vs investor, "X says yes, Y says no"). Each side's card + demand word lands at its `at`; the centre flag slides through `steps`; chips stack under each side.
- `<TugOfWar />` {kicker?: string; title?: string; left: Side; right: Side; steps?: Step[]; chips?: Chip[]; stamp?: {text: string; at: number; tone?: Tone | string}; note?: string} · Side = {name: string; sub?: string; logo?: string; demand?: string; tone?: Tone | string; at?: number} · Step = {at: number; pos: number} · Chip = {text: string; at: number; side: 'left' | 'right'; tone?: Tone | string}

## USTileMap
US tile-grid map (one equal square per state, 11×8 grid). Not a geographic outline, so every state is equally visible in 9:16 and nothing is redrawn. Codes are USPS (CA, TX, WI…).
- `<USTileMap />` {kicker?: string; layers: TileLayer[]; hold?: string[]; counter?: {layer: number | number[]; label: string; total?: number}; pulse?: {state: string; at: number; color?: Tone | string}[]; stamp?: {text: string; at: number; color?: Tone | string}; legend?: {text: string; color?: Tone | string; at: number}[]; top?: number} · TileLayer = {states: string[] | 'all'; at: number; stagger?: number; color?: Tone | string; dimAt?: number}

## UndergroundGas
Frames (scene-local) at which each stage starts. Hero: cross-section of the earth showing underground coal gasification —
- `<UndergroundGas />` {steps: Steps; labels?: {inject?: string; react?: string; gas?: string; factory?: string; seam?: string}} · Steps = {drill: number; inject: number; react: number; gas: number; pipe: number}

## UserCounter
Count of users/transactions ticking up to a milestone: big counter, a field of icons filling in, and a rail of milestones that light up as the count passes them. UPI, Jio, ChatGPT, app downloads.
- `<UserCounter />` {to: number; from?: number; label: string; units?: 'indian' | 'short' | 'none'; decimals?: number; milestones?: {value: number; label: string}[]; logo?: string; sub?: string; icon?: 'user' | 'phone' | 'card'; color?: Tone | string; delay?: number; countFrames?: number}

## VersusSplit
Full-frame face-off: the screen splits into two coloured halves (left / right), each with a logo or name, one big value and a short label; a VS badge slams into the seam and, at `winnerAt`, the winning side glows and the
- `<VersusSplit />` {left: Side; right: Side; kicker?: string; winner?: 'left' | 'right'; winnerAt?: number; vsAt?: number} · Side = {name: string; logo?: string; value: string; label?: string; color?: Tone | string; at?: number}

## WorldMap
World map (Natural Earth, India point of view — India's official borders; built by scripts/build-maps.mjs). Equal Earth projection. Countries by ISO-3 code ("IND", "USA", "ARE") or name.
- `<WorldMap />` {title?: string; headline?: string; highlight?: WorldHighlight[]; pins?: WorldPin[]; arcs?: WorldArc[]; region?: [number, number, number, number]; preset?: 'world' | 'asia' | 'india-middle-east' | 'india-us' | 'europe' | 'americas'; width?: number; top?: number; delay?: number} · WorldHighlight = {country: string; color?: Tone | string; at?: number; label?: string; value?: string} · WorldPin = {name: string; lat: number; lon: number; at?: number; color?: Tone | string; label?: string} · WorldArc = {from: string; to: string; at?: number; color?: Tone | string; label?: string}
- helpers: `projectWorld`, `countryCode`

## fit
Auto-fit for graphic scenes: reel:build measures each scene's content and writes projects/<reel>/fit.json ({sceneId: {s, tx, ty}}); buildReel scales + centres that scene's content to fill the frame between the top safe
- `<Fit />` {fit?: FitT | null; children: React.ReactNode} · FitT = {s: number; tx: number; ty: number}
- `<Unfit />` {children: React.ReactNode}

## voiceContext
The voice clip playing under the current scene (set by ReelBuilder), so the stand-in host can lip-sync to it. `offset` = frames from the scene's start to the first sample of the clip.
- helpers: `useSceneVoice`
