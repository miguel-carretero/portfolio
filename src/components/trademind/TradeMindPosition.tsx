import Image from "next/image";
import { useContext } from "react";
import TradeMindPriceChart from "./TradeMindPriceChart";
import { appleChartSeries, appleDailyChange } from "./tradeMindAppleChartData";
import { microsoftPrices, nvidiaPrices, teslaPrices } from "./tradeMindPositionChartData";
import { TradeMindViewContext, type PositionSymbol } from "./TradeMindViewContext";
import { appleValueCents, appleWeight, formatEuro, microsoftValueCents, microsoftWeight, nvidiaValueCents, nvidiaWeight } from "./tradeMindPortfolioData";
import styles from "./TradeMindDashboard.module.css";
import position from "./TradeMindPosition.module.css";

const assets = "/images/trademind/dashboard";
const formatDollarPrice = (value: number) => `$${value.toFixed(2)}`;
const formatEuroPrice = (value: number) => formatEuro(Math.round(value * 100));

const positionCharts = {
  AAPL: { name: "Apple share price", unit: "USD", formatValue: formatDollarPrice, series: appleChartSeries },
  NVDA: { name: "NVIDIA share price", unit: "USD", formatValue: formatDollarPrice, series: nvidiaPrices.series },
  MSFT: { name: "Microsoft share price", unit: "USD", formatValue: formatDollarPrice, series: microsoftPrices.series },
  TSLA: { name: "Tesla share price", unit: "EUR", formatValue: formatEuroPrice, series: teslaPrices.series },
};

type PositionDetails = {
  symbol: Exclude<PositionSymbol, "TSLA">;
  name: string;
  logo: string;
  valueEur: string;
  valueUsd: string;
  dailyChange: string;
  bar: number;
  weight: string;
  holdingPeriod: string;
  averageBuyPrice: string;
  performance: string;
  behavior: { score?: string; trait?: string; title?: string; description: string };
  perspective: { title: string; description: string };
  article: { title: string; source: string; image: string };
};

export const tesla = {
  symbol: "TSLA" as const,
  name: "Tesla, Inc.",
  logo: "tesla",
  price: formatEuroPrice(teslaPrices.close),
  dailyChange: teslaPrices.dailyChange,
  bar: 24,
};

export const apple: PositionDetails = {
  symbol: "AAPL",
  name: "Apple Inc.",
  logo: "apple",
  valueEur: formatEuro(appleValueCents),
  valueUsd: "$388.28",
  dailyChange: appleDailyChange,
  bar: 81,
  weight: appleWeight,
  holdingPeriod: "2y 4m",
  averageBuyPrice: "$203.75",
  performance: "+$22.19 (6.1%)",
  behavior: {
    score: "+4",
    trait: "Disciplined",
    description: "You maintained your Apple position through two market pullbacks, demonstrating strong investment discipline.",
  },
  perspective: {
    title: "Strong Fundamentals",
    description: "Apple continues to benefit from AI adoption and ecosystem growth, supporting its long-term outlook.",
  },
  article: {
    title: "Apple unveils new AI features across its ecosystem",
    source: "30 Oct · Demo article",
    image: "apple-in-focus.webp",
  },
};

export const nvidia: PositionDetails = {
  symbol: "NVDA",
  name: "NVIDIA Corp.",
  logo: "nvidia",
  valueEur: formatEuro(nvidiaValueCents),
  valueUsd: "$180.00",
  dailyChange: nvidiaPrices.dailyChange,
  bar: 54,
  weight: nvidiaWeight,
  holdingPeriod: "8 months",
  averageBuyPrice: "$80.00",
  performance: "+$20.00 (12.5%)",
  behavior: {
    description: "You sold one of three shares after a decline and kept the rest of your position.",
  },
  perspective: {
    title: "Technology exposure",
    description: "NVIDIA contributes to your portfolio’s exposure to the technology sector. Consider how your positions may respond to similar market trends.",
  },
  article: {
    title: "AI infrastructure and chips",
    source: "30 Oct · Demo article",
    image: "nvidia-in-focus.webp",
  },
};

export const microsoft: PositionDetails = {
  symbol: "MSFT",
  name: "Microsoft",
  logo: "microsoft",
  valueEur: formatEuro(microsoftValueCents),
  valueUsd: "$134.86",
  dailyChange: microsoftPrices.dailyChange,
  bar: 37,
  weight: microsoftWeight,
  holdingPeriod: "6 months",
  averageBuyPrice: "$320.00",
  performance: "+$6.86 (5.4%)",
  behavior: { title: "Consistent holding", description: "Your Microsoft position has remained unchanged for six months." },
  perspective: { title: "Shared market drivers", description: "Microsoft is part of your technology exposure. Its performance may be influenced by trends affecting your other technology positions." },
  article: { title: "Cloud and productivity technology", source: "30 Oct · Demo article", image: "microsoft-in-focus.webp" },
};

export function PositionHeader({ details }: { details: { name: string; symbol: PositionSymbol } }) {
  const { closePosition, appleWatched, toggleAppleWatched, nvidiaWatched, toggleNvidiaWatched, microsoftWatched, toggleMicrosoftWatched, teslaWatched, toggleTeslaWatched } = useContext(TradeMindViewContext);
  const watchStates = { AAPL: appleWatched, NVDA: nvidiaWatched, MSFT: microsoftWatched, TSLA: teslaWatched };
  const watchActions = { AAPL: toggleAppleWatched, NVDA: toggleNvidiaWatched, MSFT: toggleMicrosoftWatched, TSLA: toggleTeslaWatched };
  const watched = watchStates[details.symbol];
  const toggleWatched = watchActions[details.symbol];
  return (
    <header className={`${styles.header} ${position.header}`}>
      <button className={position.iconButton} data-position-back type="button" aria-label="Back to previous view" onClick={closePosition}>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 12H4m8-8-8 8 8 8" />
        </svg>
      </button>
      <div>
        <h3><span data-position-transition-title>{details.name}</span></h3>
        <p>{details.symbol}</p>
      </div>
      <button className={position.iconButton} type="button" aria-label={`Follow ${details.name} in Watchlist`} aria-pressed={watched} onClick={toggleWatched}>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill={watched ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          <path d="m12 2.8 2.9 5.85 6.46.94-4.68 4.55 1.1 6.43L12 17.54l-5.78 3.03 1.1-6.43-4.68-4.55 6.46-.94L12 2.8Z" />
        </svg>
      </button>
    </header>
  );
}

export function TradeMindTesla() {
  return <>
    <section className={styles.card}>
      <h3>Stock price</h3>
      <p className={position.value}>{tesla.price}</p>
      <p className={`${position.change} ${position.negativeChange}`}>{tesla.dailyChange} · simulated session</p>
      <p className={position.assetNote}>Not in your portfolio</p>
      <PositionChart symbol={tesla.symbol} />
    </section>
    <PerspectiveCard heading="Behavioral perspective" icon="compass" title="Taking time to observe" description="Following an asset before making a decision can give you space to consider how it fits your portfolio." />
    <PerspectiveCard heading="Portfolio context" icon="layers" title="Diversification to consider" description="Your current portfolio is concentrated in technology. Consider how a new asset could affect your overall exposure." />
    <InFocusCard article={{ title: "Understanding Tesla’s business", source: "30 Oct · Demo article", image: "tesla-in-focus-facade.webp" }} />
  </>;
}

function PerspectiveCard({ heading, icon, title, description }: { heading: string; icon: string; title: string; description: string }) {
  return (
    <section className={styles.card}>
      <h3>{heading}</h3>
      <div className={`${position.insight} ${position.perspective}`}>
        <span className={styles.insightIcon} aria-hidden="true">
          <Image src={`${assets}/insight-ring.svg`} alt="" width={80} height={80} />
          <Image src={`${assets}/${icon}.png`} alt="" width={26} height={26} />
        </span>
        <p><strong className={position.perspectiveTitle}>{title}</strong>{description}</p>
      </div>
    </section>
  );
}

function InFocusCard({ article }: { article: PositionDetails["article"] }) {
  return (
    <section className={styles.card}>
      <div className={position.articleHeader}>
        <h3>In Focus</h3>
        <button type="button" disabled title="Unavailable in this demo">View all <span aria-hidden="true">›</span></button>
      </div>
      <article className={position.insight}>
        <Image className={position.articleImage} src={`${assets}/${article.image}`} alt="" width={400} height={250} />
        <div><h4>{article.title}</h4><p>{article.source}</p></div>
      </article>
    </section>
  );
}

function PositionChart({ symbol }: { symbol: PositionSymbol }) {
  const { chartPeriods, setChartPeriod } = useContext(TradeMindViewContext);
  return (
    <TradeMindPriceChart
      key={symbol}
      {...positionCharts[symbol]}
      period={chartPeriods[symbol] ?? "1D"}
      onPeriodChange={(period) => setChartPeriod(symbol, period)}
    />
  );
}

export default function TradeMindPosition({ details }: { details: PositionDetails }) {
  const metrics = [
    { label: "Holding Period", value: details.holdingPeriod, icon: "holding-time" },
    { label: "Performance", value: details.performance, icon: "performance", positive: true },
    { label: "Avg. Buy Price", value: details.averageBuyPrice, icon: "position-average-price" },
    { label: "Portfolio Weight", value: details.weight, icon: "position-portfolio-weight" },
  ];

  return (
    <>
      <section className={styles.card}>
        <h3>Position Value</h3>
        <p className={position.value}>{details.valueUsd}</p>
        <p className={position.change}><strong>{details.dailyChange}</strong> Today · vs previous close</p>
        <PositionChart symbol={details.symbol} />
      </section>
      <section className={styles.card}>
        <h3>Position Summary</h3>
        <dl className={position.metrics}>
          {metrics.map((metric) => (
            <div key={metric.label}>
              <dt><span className={position.metricIcon} aria-hidden="true"><Image src={`${assets}/${metric.icon}.png`} alt="" width={28} height={28} /></span>{metric.label}</dt>
              <dd className={metric.positive ? position.positive : undefined}>{metric.value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className={styles.card}>
        <h3>Behavior Insight</h3>
        <div className={position.insight}>
          {details.behavior.score && <p className={position.score}><strong>{details.behavior.score}</strong><span>{details.behavior.trait}</span></p>}
          <p>{details.behavior.title && <strong className={position.perspectiveTitle}>{details.behavior.title}</strong>}{details.behavior.description}</p>
        </div>
      </section>
      <PerspectiveCard heading="AI Perspective" icon="brain" {...details.perspective} />
      <InFocusCard article={details.article} />
    </>
  );
}
