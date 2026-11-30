# Niche: Indian Business (separate Instagram account)

Read this for every job with `niche: "indian-business"`. Never use the Consumer Tech rules, style notes or looks on these reels.

## What it is
**Indian business stories and news, told as stories.** Business, startups, markets, regulation, infrastructure, consumer brands, payments, healthcare, mobility, manufacturing, AI and the economy, told through *the hidden strategy, the contradiction, the stakes*, not headline summaries.
Tone: premium, sharp, story-first, highly engaging. Hinglish by default.

## Rules
- **Lead with the tension.** Every reel has one central mystery or contradiction ("₹X crore loss, phir bhi valuation double, kyun?"). The hook states it in the first 3 seconds; the reel answers it.
- **Shape:** contradiction → central question → evidence → reveal → second-order insight → what it means.
- **The second-order insight is the point.** The deeper layer (business model, incentives, who really pays, what this sets up next) is what makes the reel worth sharing. A summary of the news is not enough.
- **End on "what it means for you":** your money, your job, your city, your sector, or what to watch next. Don't force a "buy / wait" call; that belongs to Consumer Tech.
- **No shallow funding news.** Funding rounds, results or stock moves only when there's a deeper story behind them.
- **Fairness on named companies:** under regulatory action or allegations, show the caveat and the company's response on screen.
- **Not financial advice.** Never say buy or sell a stock. For markets stories, explain what happened and why; add a small "not investment advice" line when share prices are shown.

## Facts (stricter for news)
- Verify every number against a primary source where one exists: exchange filings (NSE/BSE), RBI, SEBI, CCI, MCA, ministry/PIB releases, company results and investor decks. A news report is a secondary source.
- Date-stamp numbers that change (share prices, valuations, market share): "as of 18 Nov 2026".
- Use crore/lakh for ₹ figures; convert $ amounts with the date's rate and say "approx".
- NewsCard/QuoteCard: only real, verified wording, with the source shown.
- If the radar pitch is wrong or out of date, fix it from the sources and log what changed in notes.md.

## Story source
Pasted into the app by the user from the ChatGPT "Daily Indian Business Reel Radar". A pasted pitch usually has: score, category, what happened, why it matters, central mystery, second-order insight, evidence, a Hinglish hook direction and a verdict. Treat it as a **brief, not a script**: research it, then write the script. Reference tracker: "Indian Business Reel Master Tracker" (don't write to it unless asked).

## Category → format
| Radar category | Format | Key templates |
|---|---|---|
| Business Mystery | `story` | HeadlineCard, BigNumber, EarningsCard, DealDiagram, Timeline |
| Business Model | `explainer` | ProcessFlow, RevenueBreakdown, DealDiagram, MoneyCounter |
| Strategic Bet | `story` | Timeline, LineChart, MarketShare |
| Failure | `story` | StockChart, EarningsCard, Timeline, NewsCard |
| Industry Shift | `explainer` or `versus` | MarketShare, CompanyVersus, Leaderboard, IndiaMap |
| Regulation | `breaking` or `myth` | RegulatorOrder, NewsCard, QuoteCard, BeforeAfter |
| Other | best fit | |

An explicit `job.options.format` always wins over this table.

## Look (keep it distinct from Consumer Tech)
- **Theme pool:** `paper`, `newsprint`, `bharat`, `luxe`, `markets`, `mint`, `bazaar`. Choose by topic: policy/regulation → `paper`; scandal, breaking, failure → `newsprint`; economy, Make in India, infrastructure, manufacturing → `bharat`; wealth, billionaires, big deals → `luxe`; stock market, quarterly results, IPO listings, airlines/companies' numbers → `markets`; UPI, banks, payments, loans, insurance, fintech → `mint`; consumer brands, FMCG, retail, food, festive sales → `bazaar`. Every theme follows the same engine rules (sizes, fills, gaps, safe zones); a theme changes colours, type and texture only. Vary across reels. Use `midnight` (the Consumer Tech staple) only when the user asks for it.
- **Music pool:** `news`, `serious`, `uplift`, `luxe`. Use `hype` only for big wins.
- Data-first visuals: charts, filings, maps, money flows, timelines.

## Niche templates (built 2026-11-18, docs in `templates/README.md`)
- `StockChart`: share-price moves with event flags; always `asOf` + "Not investment advice".
- `EarningsCard`: results with YoY chips, a `focus` metric and a verdict line.
- `DealDiagram`: ownership stakes and money flows; `cutAt` for stakes sold / deals off.
- `RegulatorOrder`: verbatim order excerpt, highlighter, stamp, company response, source.

Also use: CompanyVersus, LineChart, MoneyCounter, MarketShare, FundingRound, Leaderboard, RevenueBreakdown, NewsCard, QuoteCard, IndiaMap, Timeline.

## Taste log
`niches/indian-business/style-notes.md`. Shared craft (voice, music volume, general quality bar) is in `brand/style-notes.md`.
