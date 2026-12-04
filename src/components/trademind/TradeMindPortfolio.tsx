import Image from "next/image";
import TradeMindPositionLogo from "./TradeMindPositionLogo";
import TradeMindPositionEntry from "./TradeMindPositionEntry";
import { useContext } from "react";
import { TradeMindViewContext } from "./TradeMindViewContext";
import { formatEuro, nvidiaValueCents, portfolioValue } from "./tradeMindPortfolioData";
import TradeMindPriceChart from "./TradeMindPriceChart";
import { nvidiaPrices, nvidiaReplaySeries, nvidiaReplayStartPrice, nvidiaSalePrice } from "./tradeMindPositionChartData";
import styles from "./TradeMindDashboard.module.css";
import portfolio from "./TradeMindPortfolio.module.css";

const assets = "/images/trademind/dashboard";
const positions = [
  { name: "Apple Inc.", logo: "apple", status: "Position maintained", detail: "Held through two market pullbacks." },
  { name: "NVIDIA Corp.", logo: "nvidia", status: "Partial sale", detail: "Sold 1 of 3 shares after a decline." },
  { name: "Microsoft", logo: "microsoft", status: "Consistent holding", detail: "Position unchanged for six months." },
];

export default function TradeMindPortfolio() {
  const { setView, portfolioCounter } = useContext(TradeMindViewContext);
  return (
    <>
      <section className={styles.card}>
        <h3>Portfolio Overview</h3>
        <p className={portfolio.label}>Total Value</p>
        <p className={portfolio.value} aria-label={portfolioValue}><span aria-hidden="true">{formatEuro(portfolioCounter)}</span></p>
        <p className={portfolio.summary}><strong>3</strong> positions · <strong>1</strong> sector</p>
      </section>
      <section className={styles.card}>
        <h3>Positions &amp; behavior</h3>
        <ul className={portfolio.positions}>
          {positions.map((position) => (
            <li key={position.logo} className={`${portfolio.position} ${styles.positionEntryRow}`}>
              <TradeMindPositionLogo logo={position.logo} />
              <span><strong data-position-transition-title>{position.name}</strong> <span className={portfolio.accent}>{position.status}</span>
                <small>{position.detail}</small></span>
              <Image className={portfolio.positionArrow} src={`${assets}/position-arrow.svg`} alt="" width={8} height={14} />
              <TradeMindPositionEntry symbol={position.logo === "apple" ? "AAPL" : position.logo === "nvidia" ? "NVDA" : "MSFT"} name={position.name} entry={`portfolio-${position.logo}`} />
            </li>
          ))}
        </ul>
      </section>
      <section className={styles.card}>
        <h3>Behavior Replay</h3>
        <div className={portfolio.asset}>
          <TradeMindPositionLogo logo="nvidia" />
          <span><strong>NVIDIA Corp.</strong><small>NVDA · Technology</small></span>
          <span className={portfolio.assetValue}><strong>{formatEuro(nvidiaValueCents)}</strong><small>Value on 30 Oct</small></span>
        </div>
        <p className={portfolio.tag}>Partial sale</p>
        <p className={portfolio.copy}><strong className={portfolio.replayDate}>2 Oct 2026</strong><br />You sold 1 of your 3 shares at ${nvidiaSalePrice}, after a fall from ${nvidiaReplayStartPrice} in one week.</p>
        <div className={portfolio.replayChart}>
        <TradeMindPriceChart
          name="NVIDIA Behavior Replay"
          unit="USD"
          formatValue={(value) => `$${value.toFixed(2)}`}
          description={`Simulated share prices in US dollars. One share sold on 2 October at $${nvidiaSalePrice}`}
          series={nvidiaReplaySeries}
          period="Replay"
        />
        </div>
        <div className={portfolio.comparison}><p>Sold on 2 Oct<strong>${nvidiaSalePrice}</strong></p><p>If held to 30 Oct<strong>${nvidiaPrices.close}</strong></p></div>
        <div className={portfolio.difference}>
          <span className={portfolio.performanceIcon}><Image src={`${assets}/performance.png`} alt="" width={24} height={24} /></span>
          <p><strong>Hypothetical difference:</strong><br />+${nvidiaPrices.close - nvidiaSalePrice} on 1 share</p>
        </div>
        <p className={portfolio.copy}>Simulation excludes fees, taxes and reinvestment.</p>
        <p className={`${portfolio.copy} ${portfolio.accent}`}><strong>What led you to reduce this position?</strong></p>
      </section>
      <section className={styles.card}>
        <div className={portfolio.insightsHeading}><h3>Portfolio insights</h3><button data-insights-entry className={styles.textAction} type="button" onClick={() => setView("Insights")}><span>Insights</span><svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M4 12h16m-7-7 7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></button></div>
        <div className={portfolio.concentration}>
          <span className={portfolio.layersIcon} aria-hidden="true">
            <Image src={`${assets}/layers-ring.svg`} alt="" width={96} height={96} />
            <Image src={`${assets}/layers.png`} alt="" width={38} height={38} />
          </span>
          <div>
            <p className={portfolio.accent}><strong>Technology concentration</strong></p>
            <p>All 3 positions are in technology. This means much of your portfolio may respond to similar sector trends.</p>
          </div>
        </div>
      </section>
    </>
  );
}
