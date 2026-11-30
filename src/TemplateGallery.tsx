import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {ArchitectureDiagram} from '../templates/ArchitectureDiagram';
import {Background} from '../templates/Background';
import {CompanyVersus} from '../templates/CompanyVersus';
import {DealDiagram} from '../templates/DealDiagram';
import {EarningsCard} from '../templates/EarningsCard';
import {FundingRound} from '../templates/FundingRound';
import {Globe} from '../templates/Globe';
import {IncidentTimeline} from '../templates/IncidentTimeline';
import {IndiaMap} from '../templates/IndiaMap';
import {Leaderboard} from '../templates/Leaderboard';
import {LineChart} from '../templates/LineChart';
import {MarketShare} from '../templates/MarketShare';
import {MoneyCounter} from '../templates/MoneyCounter';
import {NewsCard} from '../templates/NewsCard';
import {QuoteCard} from '../templates/QuoteCard';
import {RegulatorOrder} from '../templates/RegulatorOrder';
import {RevenueBreakdown} from '../templates/RevenueBreakdown';
import {StockChart} from '../templates/StockChart';
import {TerminalCode} from '../templates/TerminalCode';
import {ThemeProvider, type ThemeName} from '../templates/theme';
import {UserCounter} from '../templates/UserCounter';
import {WorldMap} from '../templates/WorldMap';
import {HeroNumber} from '../templates/HeroNumber';
import {PhotoStage} from '../templates/PhotoStage';
import {HeadlineZoom} from '../templates/HeadlineZoom';
import {VersusSplit} from '../templates/VersusSplit';
import {KineticLine} from '../templates/KineticLine';
import {Presenter} from '../templates/Presenter';

// QA gallery for the data templates, with PLACEHOLDER sample data (not facts — never reuse these numbers in a reel).
// Each template gets GALLERY_STEP frames; review the settled state with stills at i * GALLERY_STEP + 140:
// node scripts/stills.mjs TemplateGallery <outDir> --themes=midnight,paper,cloud 140 290 440 ...
export const GALLERY_STEP = 150;

const ITEMS: {name: string; el: React.ReactNode}[] = [
  // Full-frame family (2026-11-22): sample data only.
  {name: 'HeroNumber', el: <HeroNumber value="₹570 Cr" count={{to: 570}} kicker="Lost every day (sample)" context="…while selling more than ever" color="bad" logo="Indian Oil" stamp={{text: 'Frozen price', at: 40}} />},
  {name: 'PhotoStage', el: <PhotoStage src="photos/indian-oil-pump.jpg" credit="Photo: Manukrishnan80 / Wikimedia Commons, CC BY-SA 4.0" kicker="At the pump (sample)" number="₹95.20" title="Same price since May" focus={[0.5, 0.35]} />},
  {name: 'HeadlineZoom', el: <HeadlineZoom outlet="Sample Times" date="20 Nov 2026" section="MARKETS" headline="Sample company gains board control in 50:50 joint venture" highlight="board control" dek="Placeholder standfirst for layout review only." at={30} />},
  {name: 'VersusSplit', el: <VersusSplit kicker="Who wins? (sample)" left={{name: 'Jio', logo: 'Jio', value: '₹299', label: '28 days', color: 'blue'}} right={{name: 'Airtel', logo: 'Airtel', value: '₹349', label: '28 days', color: 'bad'}} winner="left" winnerAt={70} />},
  {name: 'KineticLine', el: <KineticLine words={[{text: 'Your', at: 4}, {text: 'pump', at: 10, br: true}, {text: 'price', at: 18}, {text: 'froze.', at: 26, emph: true, br: true}, {text: 'They', at: 40}, {text: 'paid.', at: 48, emph: true, color: 'bad'}]} />},
  {name: 'Presenter', el: <Presenter mode="full" />},
  {
    name: 'CompanyVersus',
    el: (
      <CompanyVersus
        title="Quick commerce · sample data"
        left={{name: 'Blinkit', color: 'accent'}}
        right={{name: 'Zepto', color: 'blue'}}
        rows={[
          {label: 'Dark stores', left: 1000, right: 700},
          {label: 'Avg delivery (min)', left: 13, right: 10, better: 'low', suffix: ' min'},
          {label: 'Orders / day', left: 12, right: 7, suffix: 'L'},
        ]}
        verdict="Scale vs speed"
      />
    ),
  },
  {
    name: 'LineChart',
    el: (
      <LineChart
        title="Sample index"
        headline="5x in 10 years"
        points={[2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026].map((y, i) => ({x: `'${String(y).slice(2)}`, y: [26, 34, 36, 41, 30, 58, 61, 72, 85, 79, 128][i] * 1000}))}
        callout={{index: 4, label: 'Covid crash'}}
        reference={{value: 60000, label: 'Average'}}
        ticks="short"
      />
    ),
  },
  {name: 'MoneyCounter', el: <MoneyCounter amount={42_000_000_000} kicker="Raised (sample)" sub="in one round" compare="≈ 3x last year" />},
  {name: 'NewsCard', el: <NewsCard source="Sample Times" date="13 Nov 2026" tag="Breaking" headline="Startup raises record round to expand to 50 cities" highlight="record round" deck="Placeholder deck line for layout review only." />},
  {
    name: 'MarketShare',
    el: <MarketShare title="UPI share · sample" items={[{name: 'PhonePe', share: 47, logo: 'PhonePe'}, {name: 'Google Pay', share: 36, logo: 'Google'}, {name: 'Paytm', share: 7, logo: 'Paytm'}]} focus={0} source="placeholder" />,
  },
  {
    name: 'FundingRound',
    el: <FundingRound company="Zepto" round="Series G" amount="$450M" valuation="$7B" valuationNote="2x in a year" leads={['Sample Capital']} investors={['Fund A', 'Fund B', 'Fund C']} date="Nov 2026" use="For 300 new dark stores" />,
  },
  {
    name: 'Leaderboard',
    el: (
      <Leaderboard
        title="Top 5 · sample"
        headline="Most valuable startups"
        items={[
          {name: 'Company One', value: 40, display: '$40B', logo: 'Flipkart'},
          {name: 'Company Two', value: 22, display: '$22B', logo: 'PhonePe'},
          {name: 'Company Three', value: 15, display: '$15B', logo: 'Razorpay'},
          {name: 'Company Four', value: 9, display: '$9B', logo: 'Zepto'},
          {name: 'Company Five', value: 6, display: '$6B', logo: 'Meesho'},
        ]}
      />
    ),
  },
  {
    name: 'RevenueBreakdown',
    el: (
      <RevenueBreakdown
        title="Sample conglomerate"
        company="Reliance Industries"
        total="₹10 lakh Cr"
        totalLabel="Revenue (sample)"
        segments={[
          {name: 'Energy', value: 55, display: '₹5.5L Cr', growth: '−3%'},
          {name: 'Retail', value: 30, display: '₹3L Cr', growth: '+12%'},
          {name: 'Digital', value: 15, display: '₹1.5L Cr', growth: '+18%', note: 'Margin 50%'},
        ]}
        focus={2}
      />
    ),
  },
  {name: 'UserCounter', el: <UserCounter to={500_000_000} label="Monthly users (sample)" units="indian" sub="1 in 3 Indians" milestones={[{value: 100_000_000, label: '10 Cr'}, {value: 300_000_000, label: '30 Cr'}, {value: 500_000_000, label: '50 Cr'}]} />},
  {
    name: 'TerminalCode',
    el: (
      <TerminalCode
        title="prod-api-01 — ssh"
        lines={[
          {text: 'kubectl get pods -n payments', kind: 'cmd'},
          {text: 'payments-7d9f   0/1   CrashLoopBackOff   12', kind: 'err'},
          {text: 'kubectl rollout undo deploy/payments', kind: 'cmd'},
          {text: 'deployment.apps/payments rolled back', kind: 'ok'},
          {text: '# root cause: config pushed without canary', kind: 'comment'},
        ]}
        focus={1}
        height={760}
      />
    ),
  },
  {
    name: 'ArchitectureDiagram',
    el: (
      <ArchitectureDiagram
        title="How a UPI payment flows (sample)"
        nodes={[
          {id: 'u', label: 'You', sub: 'UPI app', x: 0, y: 0, icon: 'phone'},
          {id: 'p', label: 'NPCI', sub: 'switch', x: 100, y: 25, icon: 'server'},
          {id: 'a', label: 'Your bank', sub: 'debit', x: 0, y: 60, icon: 'bank'},
          {id: 'b', label: 'Their bank', sub: 'credit', x: 100, y: 85, icon: 'bank', failAt: 110},
        ]}
        edges={[
          {from: 'u', to: 'p', label: 'request', flowAt: 50},
          {from: 'p', to: 'a', label: 'debit', flowAt: 60},
          {from: 'a', to: 'b', breakAt: 110},
        ]}
        height={950}
      />
    ),
  },
  {
    name: 'IncidentTimeline',
    el: (
      <IncidentTimeline
        title="Outage · sample"
        service="Payments API"
        health={Array.from({length: 60}, (_, i) => (i < 14 ? 1 : i < 18 ? 0.7 : i < 40 ? 0.15 : i < 46 ? 0.75 : 1))}
        events={[
          {time: '09:42', label: 'Bad config pushed', kind: 'warn', pos: 0.24},
          {time: '09:55', label: 'Payments failing nationwide', kind: 'down', pos: 0.32},
          {time: '11:20', label: 'Rollback started', kind: 'fix', pos: 0.68},
          {time: '11:48', label: 'Fully recovered', kind: 'ok', pos: 0.8},
        ]}
        stat={{value: '2h 06m', label: 'down'}}
        start="09:00"
        end="12:00"
        sweepFrames={100}
      />
    ),
  },
  {name: 'QuoteCard', el: <QuoteCard quote="This is placeholder text for checking the quote layout, not a real quote." highlight="not a real quote" name="Sample Person" role="CEO, Sample Co" logo="Zerodha" source="Layout review" />},
  {
    name: 'IndiaMap',
    el: (
      <IndiaMap
        title="Sample: new plants"
        highlight={[{state: 'Assam', label: 'Assam', value: 'New plant'}, {state: 'Ladakh', color: 'blue'}, {state: 'J&K', color: 'good'}, {state: 'Tamil Nadu', color: 'accent'}]}
        pins={[{name: 'Mumbai', lat: 19.07, lon: 72.88}, {name: 'Guwahati', lat: 26.14, lon: 91.74, big: true}, {name: 'Chennai', lat: 13.08, lon: 80.27}]}
        arcs={[{from: 'Mumbai', to: 'Guwahati'}]}
      />
    ),
  },
  {
    name: 'WorldMap',
    el: (
      <WorldMap
        title="Sample: India → US"
        preset="india-us"
        highlight={[{country: 'IND', label: 'India'}, {country: 'USA', color: 'blue', label: 'US'}]}
        pins={[{name: 'Bengaluru', lat: 12.97, lon: 77.59}, {name: 'New York', lat: 40.71, lon: -74.0}]}
        arcs={[{from: 'Bengaluru', to: 'New York'}]}
      />
    ),
  },
  {
    name: 'Globe',
    el: (
      <Globe
        title="Sample: India → US"
        highlight={[{country: 'IND', label: 'India'}, {country: 'USA', color: 'blue', label: 'USA'}]}
        pins={[{name: 'Bengaluru', lat: 12.97, lon: 77.59}, {name: 'New York', lat: 40.71, lon: -74.0}]}
        arcs={[{from: 'Bengaluru', to: 'New York', frames: 70}]}
      />
    ),
  },
  // Indian Business templates (Phase 3). Sample data only.
  {
    name: 'StockChart',
    el: (
      <StockChart
        company="Sample Industries"
        ticker="SAMPLE"
        period="1Y"
        asOf="18 Nov 2026, close (sample)"
        source="NSE"
        points={['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'].map((x, i) => ({x, y: [1420, 1480, 1390, 1310, 1350, 1505, 1580, 1540, 1210, 1180, 1260, 1295][i]}))}
        events={[{index: 6, label: 'Q1 results'}, {index: 8, label: 'Regulator order', color: 'bad'}]}
        reference={{value: 1400, label: 'IPO price'}}
      />
    ),
  },
  {
    name: 'EarningsCard',
    el: (
      <EarningsCard
        company="Sample Retail"
        period="Q2 FY27"
        headline="Sales up. Profit down."
        metrics={[
          {label: 'Revenue', value: '₹12,480 Cr', prev: '₹10,950 Cr', change: '+14% YoY'},
          {label: 'Net profit', value: '₹612 Cr', prev: '₹905 Cr', change: '−32% YoY'},
          {label: 'EBITDA margin', value: '8.1%', prev: '10.4%', change: '−230 bps'},
          {label: 'Stores', value: '1,940', change: '+210', color: 'blue'},
        ]}
        focus={1}
        verdict="Growth is costing margins"
        source="Company filing to NSE (sample)"
      />
    ),
  },
  {
    name: 'DealDiagram',
    el: (
      <DealDiagram
        title="Who owns what · sample"
        headline="One promoter, three companies"
        nodes={[
          {id: 'p', label: 'Promoter family', sub: 'Promoter', x: 50, y: 0},
          {id: 'h', label: 'Sample Holdings', sub: 'Holding co', x: 50, y: 42},
          {id: 'a', label: 'Sample Power', sub: 'Listed', x: 0, y: 100, focus: true},
          {id: 'b', label: 'Sample Ports', sub: 'Listed', x: 100, y: 100},
        ]}
        links={[
          {from: 'p', to: 'h', label: '100%'},
          {from: 'h', to: 'a', label: '74%'},
          {from: 'h', to: 'b', label: '61%', cutAt: 110},
          {from: 'a', to: 'b', kind: 'money', label: '₹2,000 Cr', at: 70},
        ]}
        note="Sample structure for layout review"
      />
    ),
  },
  {
    name: 'RegulatorOrder',
    el: (
      <RegulatorOrder
        regulator="Sample Regulatory Authority of India"
        short="SRA"
        kind="Final order"
        refNo="Order No. SAMPLE/2026/123"
        date="14 Nov 2026"
        matter="In the matter of Sample Fintech Ltd."
        excerpt={['Placeholder excerpt for layout review. The entity shall not onboard new customers until compliance is verified…', '…a penalty of ₹10 crore is imposed, payable within 45 days.']}
        highlight="shall not onboard new customers"
        stamp={{text: '₹10 Cr penalty'}}
        response={{who: 'Company response', text: 'Placeholder: the company says it will appeal the order.'}}
        source="sample.gov.in · order dated 14 Nov 2026 (sample)"
      />
    ),
  },
  {
    // Border QA: official J&K (with PoK) and Ladakh (with Gilgit-Baltistan, Aksai Chin).
    name: 'IndiaMapKashmir',
    el: <IndiaMap title="Border check" focus={['Ladakh', 'J&K']} highlight={[{state: 'Ladakh', color: 'blue'}, {state: 'J&K', color: 'good'}, {state: 'Himachal Pradesh', color: 'accent'}]} />,
  },
];

export const GALLERY_FRAMES = ITEMS.length * GALLERY_STEP;
export const GALLERY_NAMES = ITEMS.map((i) => i.name);

export const TemplateGallery: React.FC<{theme?: ThemeName}> = ({theme = 'midnight'}) => (
  <ThemeProvider name={theme}>
    {ITEMS.map((it, i) => (
      <Sequence key={it.name} from={i * GALLERY_STEP} durationInFrames={GALLERY_STEP} name={it.name}>
        <AbsoluteFill>
          <Background />
          {it.el}
        </AbsoluteFill>
      </Sequence>
    ))}
  </ThemeProvider>
);
