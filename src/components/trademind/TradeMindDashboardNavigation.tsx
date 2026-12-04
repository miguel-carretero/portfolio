import Image from "next/image";
import { useContext, useLayoutEffect, useRef } from "react";
import { useReducedMotionPreference } from "@/components/ui/useReducedMotionPreference";
import { TradeMindViewContext } from "./TradeMindViewContext";
import styles from "./TradeMindDashboard.module.css";

const assets = "/images/trademind/dashboard";
const destinations = [
  { label: "Dashboard", inactive: "home-inactive.png", active: "home.png" },
  { label: "Portfolio", inactive: "portfolio.png", active: "portfolio-active.png" },
  { label: "Insights", inactive: "insights.png", active: "insights-active.png" },
  { label: "Watchlist", inactive: "watchlist.png", active: "watchlist-active.png" },
  { label: "Profile", inactive: "profile.png", active: "profile-active.svg" },
] as const;

const duration = 380;
const tabWidth = 100 / destinations.length;

export default function TradeMindDashboardNavigation({ inert }: { inert: boolean }) {
  const { view, setView } = useContext(TradeMindViewContext);
  const reducedMotion = useReducedMotionPreference();
  const marker = useRef<HTMLSpanElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const animations = useRef<Animation[]>([]);
  const destination = destinations.findIndex(({ label }) => label === view);
  const previous = useRef(destination);
  const target = destination * tabWidth;

  useLayoutEffect(() => {
    const indicator = marker.current;
    const container = track.current;
    const origin = previous.current;
    previous.current = destination;
    if (!indicator || !container) return;

    const moving = animations.current[0]?.playState === "running";
    const current = getComputedStyle(indicator);
    const start = moving && container.clientWidth ? parseFloat(current.left) / container.clientWidth * 100 : origin * tabWidth;
    const scale = moving ? new DOMMatrixReadOnly(current.transform).a : 1;
    const radius = moving ? current.borderRadius : "16px";
    animations.current.forEach((animation) => animation.cancel());
    animations.current = [];
    if (reducedMotion || origin === destination) return;

    const distance = Math.abs(target - start) / tabWidth;
    const stretch = 1 + Math.min(.9, .3 + distance * .2);
    animations.current.push(indicator.animate([
      { left: `${start}%`, transform: `scaleX(${scale})`, borderRadius: radius },
      { left: `${(start + target) / 2}%`, transform: `scaleX(${stretch})`, borderRadius: "22px", offset: .45 },
      { left: `${target}%`, transform: "scaleX(1)", borderRadius: "16px" },
    ], { duration, easing: "cubic-bezier(.22,.7,.25,1)" }));

    container.querySelectorAll<HTMLElement>("[data-nav-icon]").forEach((icon, index) => {
      const stop = index * tabWidth;
      if (index === destination) {
        animations.current.push(icon.animate([
          { offset: 0 },
          { transform: "translateY(-2px) scale(1.08) rotate(-4deg)", offset: .45 },
          { offset: 1 },
        ], { delay: 232, duration: 180, easing: "cubic-bezier(.2,.85,.25,1)" }));
      } else if (stop > Math.min(start, target) && stop < Math.max(start, target) && index !== origin) {
        const delay = duration * Math.abs(stop - start) / Math.abs(target - start);
        animations.current.push(icon.animate([
          { transform: "none" },
          { transform: "translateY(-2px) scale(1.07)", filter: "brightness(1.35)" },
          { transform: "none" },
        ], { delay, duration: 100, easing: "ease-out" }));
      }
    });
  }, [destination, reducedMotion, target]);

  return (
    <nav className={styles.navigation} aria-label="TradeMind navigation" inert={inert}>
      <div className={styles.navTrack} ref={track}>
        <span className={styles.navIndicator} ref={marker} style={{ left: `${target}%` }} aria-hidden="true" />
        <ul>
          {destinations.map(({ label, inactive, active }) => {
            const selected = label === view;
            return (
              <li key={label}>
                <button className={styles.navItem} type="button" data-dashboard-tab={label} aria-current={selected ? "page" : undefined} onClick={() => setView(label)}>
                  <span className={styles.navIcon} data-nav-icon>
                    <Image src={`${assets}/${selected ? active : inactive}`} alt="" width={28} height={28} />
                  </span>
                  <span>{label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
