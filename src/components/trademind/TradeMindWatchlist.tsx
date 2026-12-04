import Image from "next/image";
import { useContext } from "react";
import TradeMindPositionLogo from "./TradeMindPositionLogo";
import TradeMindPositionEntry from "./TradeMindPositionEntry";
import { apple, nvidia, microsoft, tesla } from "./TradeMindPosition";
import { TradeMindViewContext } from "./TradeMindViewContext";
import styles from "./TradeMindDashboard.module.css";
import portfolio from "./TradeMindPortfolio.module.css";
import watchlist from "./TradeMindWatchlist.module.css";

const assets = "/images/trademind/dashboard";
const items = [
  { name: nvidia.name, symbol: nvidia.symbol, logo: nvidia.logo, value: nvidia.valueEur, change: nvidia.dailyChange, bar: nvidia.bar },
  { name: microsoft.name, symbol: microsoft.symbol, logo: microsoft.logo, value: microsoft.valueEur, change: microsoft.dailyChange, bar: microsoft.bar },
  { name: tesla.name, symbol: tesla.symbol, logo: tesla.logo, value: tesla.price, change: tesla.dailyChange, bar: tesla.bar },
];

export default function TradeMindWatchlist() {
  const { appleWatched, nvidiaWatched, microsoftWatched, teslaWatched } = useContext(TradeMindViewContext);
  const activeItems = items.filter((item) => (item.symbol !== "NVDA" || nvidiaWatched) && (item.symbol !== "MSFT" || microsoftWatched) && (item.symbol !== "TSLA" || teslaWatched));
  const watched = appleWatched
    ? [{ name: apple.name, symbol: apple.symbol, logo: apple.logo, value: apple.valueEur, change: apple.dailyChange, bar: apple.bar }, ...activeItems]
    : activeItems;
  return <>
    <section className={styles.card}>
      <h3>Portfolio Focus</h3>
      <div className={watchlist.focusMeta}><span className={watchlist.tag}><Image src={`${assets}/shield.png`} alt="" width={18} height={18} />Strong Conviction</span><p>Portfolio Weight : <strong>{apple.weight}</strong></p></div>
      <div className={`${watchlist.focusPosition} ${styles.positionEntryRow}`}>
        <TradeMindPositionLogo logo="apple" className={watchlist.focusLogo} />
        <p><strong data-position-transition-title>Apple Inc.</strong><small>AAPL - Technology</small></p>
        <p className={watchlist.focusValue}>{apple.valueEur}<strong>{apple.dailyChange}</strong></p>
        <TradeMindPositionEntry symbol="AAPL" name={apple.name} entry="watchlist-focus" />
      </div>
      <div className={watchlist.focusInsight}><div><strong>+18</strong><span>Insight</span></div><p>Held through two market pullbacks without reducing your position, reflecting strong conviction and disciplined decision-making.</p></div>
    </section>
    <section className={styles.card}>
      <h3>Watchlist</h3>
      {watched.length > 0 ? <ul className={styles.positions} aria-label="Watched instruments">
        {watched.map(({ name, symbol, logo, value, change, bar }) => <li key={symbol} className={`${styles.position} ${styles.positionEntryRow}`}>
          <div className={styles.positionName}><TradeMindPositionLogo logo={logo} /><span><strong data-position-transition-title>{name}</strong><small>{symbol} · {symbol === "TSLA" ? "Price per share" : "Position value"}</small></span></div>
          <span className={styles.weight} aria-hidden="true"><span style={{ width: `${bar}%` }} /></span><span className={styles.positionValue}>{value}</span><span className={change.startsWith("-") ? watchlist.negative : styles.positive}>{change}</span>
          {(symbol === "AAPL" || symbol === "NVDA" || symbol === "MSFT" || symbol === "TSLA") && <TradeMindPositionEntry symbol={symbol} name={name} entry={`watchlist-${symbol}`} />}
        </li>)}
      </ul> : <p className={watchlist.empty}>Your watchlist is empty. Reload the page to reset the demo.</p>}
    </section>
    <section className={styles.card}>
      <h3>Diversification Opportunity</h3>
      <div className={portfolio.concentration}>
        <span className={portfolio.layersIcon} aria-hidden="true"><Image src={`${assets}/layers-ring.svg`} alt="" width={96} height={96} /><Image src={`${assets}/layers.png`} alt="" width={38} height={38} /></span>
        <div><p className={watchlist.accent}><strong>Shared Market Drivers</strong></p><p>Several of your highest-conviction positions share similar market drivers, increasing concentration risk.</p></div>
      </div>
    </section>
  </>;
}
