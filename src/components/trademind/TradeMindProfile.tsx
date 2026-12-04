import Image from "next/image";
import { useContext } from "react";
import type { CSSProperties } from "react";
import { TradeMindViewContext } from "./TradeMindViewContext";
import styles from "./TradeMindDashboard.module.css";
import profile from "./TradeMindProfile.module.css";

const assets = "/images/trademind/dashboard";
const traits = [
  { label: "Patient", icon: "hourglass", description: "Apple was held through two market pullbacks." },
  { label: "Consistent", icon: "goal", description: "The Microsoft position remained unchanged for six months." },
  { label: "Disciplined", icon: "shield", description: "Purchases followed a regular pattern, with similar amounts." },
];

export default function TradeMindProfile() {
  const { setView, profileCounter, profileComplete } = useContext(TradeMindViewContext);
  return <>
    <section className={`${styles.card} ${profile.card}`}>
      <h3>Investor profile</h3>
      <div className={profile.identity}><Image src={`${assets}/profile-avatar.png`} alt="" width={64} height={64} /><p><strong>Camille Morgan</strong><span>Demo investor</span></p></div>
      <p className={profile.title}>Conviction Investor</p>
      <p className={profile.copy}>Tends to stay committed to investment decisions through short-term volatility.</p>
      <ul className={profile.traits}>{traits.map(({ label, icon, description }) => <li key={label}><span className={profile.trait}><Image src={`${assets}/${icon}.png`} alt="" width={30} height={30} /><strong>{label}</strong></span><p>{description}</p></li>)}</ul>
    </section>
    <section className={`${styles.card} ${profile.card}`}>
      <div className={profile.heading}><h3>Behaviour Score</h3><button data-insights-entry className={styles.textAction} type="button" onClick={() => setView("Insights")}><span>Explore insights</span><svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M4 12h16m-7-7 7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></button></div>
      <div className={profile.summary}><div className={profile.gauge} aria-label="Behaviour score 78 out of 100" style={{ "--gauge-progress": profileCounter / 78 } as CSSProperties}><Image className={profile.gaugeBase} src={`${assets}/profile-gauge.svg`} alt="" width={326} height={326} /><Image className={profile.gaugeProgress} src={`${assets}/profile-gauge.svg`} alt="" width={326} height={326} /><strong aria-hidden="true">{Math.round(profileCounter)}</strong></div>
        <div className={profile.summaryText}><strong>Out of 100</strong><strong className={profile.good}>Good</strong><p className={`${styles.badge} ${profile.weekly}`} data-complete={profileComplete}><Image className={styles.trendArrow} src={`${assets}/trend-up.svg`} alt="" width={16} height={15} /><strong>+ 7pt</strong><span>vs last week</span></p></div></div>
      <p className={profile.message}><strong>You’re building good investing habits. Keep it up—there’s still room to grow.</strong></p>
      <p className={profile.copy}>Your score reflects how long you hold positions and how your activity changes over time.</p>
    </section>
  </>;
}
