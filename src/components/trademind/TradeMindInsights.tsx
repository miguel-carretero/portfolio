import Image from "next/image";
import { useContext } from "react";
import TradeMindPriceChart from "./TradeMindPriceChart";
import { TradeMindViewContext } from "./TradeMindViewContext";
import { behaviorScore, behaviorScoreSeries } from "./tradeMindBehaviorScoreData";
import styles from "./TradeMindDashboard.module.css";
import insight from "./TradeMindInsights.module.css";

const assets = "/images/trademind/dashboard";
const patterns = [
  { icon: "chart-rise", title: "Long-Term Conviction", description: "You rarely reduce positions during market volatility." },
  { icon: "audio-wave", title: "Low Emotional Trading", description: "Your trading activity remains stable during market drawdowns." },
  { icon: "warning", title: "High Concentration Risk", description: "A large portion of your portfolio remains invested in a single sector.", warning: true },
];

export default function TradeMindInsights() {
  const { scorePeriod, setScorePeriod } = useContext(TradeMindViewContext);
  return <>
    <section className={styles.card}>
      <h3 className={insight.viewHeading} data-view-heading tabIndex={-1}>Behavioral Profile</h3>
      <div className={insight.profile}>
        <span className={insight.ring}><Image src={`${assets}/insight-ring.svg`} alt="" width={80} height={80} /><Image src={`${assets}/compass.png`} alt="" width={46} height={46} /></span>
        <p><strong>Conviction Investor</strong><br />You tend to stay committed to your investment decisions despite short-term market volatility</p>
      </div>
      <ul className={insight.tags}>{[["hourglass", "Patient"], ["goal", "Consistent"], ["shield", "Disciplined"]].map(([icon, label]) => <li key={label}><Image src={`${assets}/${icon}.png`} alt="" width={18} height={18} />{label}</li>)}</ul>
    </section>
    <section className={styles.card}>
      <h3>Behavioral Patterns</h3>
      <ul className={insight.patterns}>{patterns.map((item) => <li key={item.title}>
        <span className={insight.patternIcon}><Image src={`${assets}/${item.icon}.png`} alt="" width={36} height={36} /></span>
        <p><strong className={item.warning ? insight.warning : undefined}>{item.title}</strong><br />{item.description}</p>
      </li>)}</ul>
    </section>
    <section className={styles.card}>
      <h3>Behavior Score Trend</h3>
      <div className={insight.chart}>
        <TradeMindPriceChart
          name="Behavior score trend"
          label="Score"
          unit={`${behaviorScore}/100`}
          description="Simulated behavior score observations on a scale from 0 to 100"
          formatValue={(value) => `${value} pt`}
          formatDelta={(delta) => `${delta < 0 ? "−" : "+"}${Math.abs(delta)} pt`}
          series={behaviorScoreSeries}
          period={scorePeriod}
          onPeriodChange={setScorePeriod}
        />
      </div>
      <div className={insight.note}><span><Image src={`${assets}/performance.png`} alt="" width={27} height={27} /></span><p>Your investing behavior has become<br />more consistent over time.</p></div>
    </section>
    <section className={`${styles.card} ${styles.insight}`}>
      <span className={`${styles.insightIcon} ${insight.flower}`} aria-hidden="true"><Image src={`${assets}/insight-ring.svg`} alt="" width={80} height={80} /><Image src={`${assets}/natural-food.png`} alt="" width={30} height={30} /></span>
      <div><h3>Diversification Opportunity</h3><p>Your portfolio remains concentrated in technology companies.</p></div>
    </section>
  </>;
}
