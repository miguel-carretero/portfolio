import Image from "next/image";
import { useContext, useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { useReducedMotionPreference } from "@/components/ui/useReducedMotionPreference";
import TradeMindDashboardScroll from "./TradeMindDashboardScroll";
import TradeMindDashboardNavigation from "./TradeMindDashboardNavigation";
import { TradeMindViewContext } from "./TradeMindViewContext";
import TradeMindPortfolio from "./TradeMindPortfolio";
import TradeMindInsights from "./TradeMindInsights";
import TradeMindWatchlist from "./TradeMindWatchlist";
import TradeMindProfile from "./TradeMindProfile";
import TradeMindPositionLogo from "./TradeMindPositionLogo";
import TradeMindPositionEntry from "./TradeMindPositionEntry";
import TradeMindPosition, { PositionHeader, TradeMindTesla, apple, nvidia, microsoft, tesla } from "./TradeMindPosition";
import TradeMindPriceChart from "./TradeMindPriceChart";
import { formatEuro, portfolioMonthGainCents, portfolioMonthGainPercent, portfolioOctoberSeries, portfolioValue } from "./tradeMindPortfolioData";
import { applyScrollAnchor } from "./tradeMindScrollAnchor";
import { NotificationBell, NotificationPanel } from "./TradeMindNotifications";
import { useTradeMindScreenTransition } from "./useTradeMindScreenTransition";
import styles from "./TradeMindDashboard.module.css";

const assetPath = "/images/trademind/dashboard";

const indicators = [
  { label: "Avg. Holding Time", icon: "holding-time", value: "2d 14h", status: "Good" },
  { label: "Risk consistency", icon: "risk", value: "82%", status: "Good" },
  { label: "Emotional state", icon: "emotion", value: "74%", status: "Fair" },
];

const positions = [
  { name: apple.name, symbol: apple.symbol, logo: apple.logo, value: apple.valueEur, change: apple.dailyChange, bar: apple.bar },
  { name: nvidia.name, symbol: nvidia.symbol, logo: nvidia.logo, value: nvidia.valueEur, change: nvidia.dailyChange, bar: nvidia.bar },
  { name: microsoft.name, symbol: microsoft.symbol, logo: microsoft.logo, value: microsoft.valueEur, change: microsoft.dailyChange, bar: microsoft.bar },
];

const menuWaveDuration = 3050;
const menuWave = [
  { rest: 1, amplitude: .19, phase: .7, pacing: .16 },
  { rest: .65, amplitude: .17, phase: -1.95, pacing: -.2 },
  { rest: 1, amplitude: .15, phase: -.3, pacing: -.24 },
].map(({ rest, amplitude, phase, pacing }) => {
  const steps = 48;
  // Sample a full wave so the speed matches on either side of the loop seam.
  return Array.from({ length: steps + 1 }, (_, step) => {
    const offset = step / steps;
    const angle = 2 * Math.PI * offset;
    const waveAngle = angle + phase + pacing * Math.sin(angle);
    const scale = rest + amplitude * (Math.cos(waveAngle) - Math.cos(phase));
    return { offset, transform: `scaleX(${scale})` };
  });
});

function DashboardHeader({ open, toggle, buttonRef, children }: { open: boolean; toggle: () => void; buttonRef: React.RefObject<HTMLButtonElement | null>; children: ReactNode }) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const reducedMotion = useReducedMotionPreference();
  const icon = useRef<HTMLSpanElement>(null);
  const waving = !open && (hovered || focused);

  useLayoutEffect(() => {
    icon.current?.querySelectorAll<HTMLElement>("[data-menu-bar]").forEach((bar, index) => {
      const animations = bar.getAnimations();
      const previous = getComputedStyle(bar).transform;
      animations.forEach((animation) => animation.cancel());
      if (reducedMotion) return;
      if (waving) {
        bar.animate(menuWave[index], { duration: menuWaveDuration, iterations: Infinity });
      } else if (animations.length) {
        bar.animate([{ transform: previous }, { offset: 1 }], { duration: open ? 180 : 500, easing: "ease" });
      }
    });
  }, [open, reducedMotion, waving]);

  return (
    <header className={styles.header}>
      <button ref={buttonRef} data-menu-trigger className={styles.menuButton} type="button"
        aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}
        onPointerEnter={(event) => { if (!open && event.pointerType === "mouse") setHovered(true); }}
        onPointerLeave={() => setHovered(false)}
        onFocus={(event) => setFocused(!open && event.currentTarget.matches(":focus-visible"))}
        onBlur={() => setFocused(false)}
        onClick={() => { setHovered(false); setFocused(false); toggle(); }}>
        <span ref={icon} className={styles.menuIcon} aria-hidden="true">
          <span><span data-menu-bar /></span>
          <span><span data-menu-bar /></span>
          <span><span data-menu-bar /></span>
        </span>
      </button>
      <span className={styles.wordmark}>Trade<span>Mind</span></span>
      {children}
    </header>
  );
}

function BehaviourScore({ dashboardReady }: { dashboardReady: boolean }) {
  const { dashboardCounter, dashboardComplete, startDashboardCounter } = useContext(TradeMindViewContext);
  const gauge = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const target = gauge.current;
    if (!dashboardReady || !target || dashboardComplete) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && target.checkVisibility({ visibilityProperty: true }) && !target.closest("[inert]")) {
        startDashboardCounter();
      }
    }, { threshold: 0.1 });
    observer.observe(target);
    return () => observer.disconnect();
  }, [dashboardReady, dashboardComplete, startDashboardCounter]);
  return (
    <section className={`${styles.card} ${styles.behaviour}`}>
      <h3>Behaviour Score</h3>
      <p className={styles.subtitle}>Your trading discipline</p>

      <p className={`${styles.badge} ${styles.weeklyChange}`} data-complete={dashboardComplete}>
        <Image className={styles.trendArrow} src={`${assetPath}/trend-up.svg`} alt="" width={16} height={15} />
        <strong>+ 7pt</strong>
        <span>vs last week</span>
      </p>

      <div ref={gauge} className={styles.gauge} aria-label="Behaviour score 78 out of 100" style={{ "--dashboard-gauge-progress": dashboardCounter / 78 } as CSSProperties}>
        <Image className={`${styles.gaugeArc} ${styles.gaugeBase}`} src={`${assetPath}/score-gauge.svg`} alt="" width={326} height={326} />
        <Image className={`${styles.gaugeArc} ${styles.gaugeProgress}`} data-complete={dashboardComplete} src={`${assetPath}/score-gauge.svg`} alt="" width={326} height={326} />
        <p className={styles.gaugeValue} aria-hidden="true"><strong>{Math.round(dashboardCounter)}</strong><span>/100</span></p>
        <p className={`${styles.badge} ${styles.gaugeStatus}`}>
          <Image src={`${assetPath}/score-dot.svg`} alt="" width={7} height={7} />
          Good
        </p>
      </div>

      <p className={styles.scoreMessage}>Your investing habits improved this week.</p>
      <div className={styles.divider} aria-hidden="true" />

      <dl className={styles.indicators}>
        {indicators.map(({ label, icon, value, status }) => (
          <div key={label}>
            <dt>
              <Image src={`${assetPath}/${icon}.png`} alt="" width={20} height={20} />
              {label}
            </dt>
            <dd>
              <strong>{value}</strong>
              <span data-status={status}>{status}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function PortfolioOverview() {
  return (
    <section className={`${styles.card} ${styles.portfolio}`}>
      <h3>Portfolio Overview</h3>

      <div className={styles.balance}>
        <div>
          <p>Total Value</p>
          <p className={styles.balanceValue}>{portfolioValue}</p>
          <p className={styles.monthlyChange}>+ {formatEuro(portfolioMonthGainCents)} this month</p>
        </div>
        <p className={`${styles.badge} ${styles.positive}`}>
          <Image className={styles.trendArrow} src={`${assetPath}/trend-up.svg`} alt="" width={16} height={15} />
          <strong>+ {portfolioMonthGainPercent}%</strong>
        </p>
      </div>

      <div className={styles.chart}>
        <TradeMindPriceChart
          name="Total portfolio value"
          label="Portfolio value"
          unit="EUR"
          formatValue={formatEuro}
          formatTick={(cents) => `${cents / 100}`}
          description="Simulated total portfolio values in euros"
          series={portfolioOctoberSeries}
          period="October"
        />
      </div>

      <ul className={styles.positions} aria-label="Portfolio positions">
        {positions.map(({ name, symbol, logo, value, change, bar }) => (
          <li key={symbol} className={`${styles.position} ${styles.positionEntryRow}`}>
            <div className={styles.positionName}>
              <TradeMindPositionLogo logo={logo} />
              <span><strong data-position-transition-title>{name}</strong><small>{symbol}</small></span>
            </div>
            <span className={styles.weight} aria-hidden="true"><span style={{ width: `${bar}%` }} /></span>
            <span className={styles.positionValue}>{value}</span>
            <span className={styles.positive}>{change}</span>
            {(symbol === "AAPL" || symbol === "NVDA" || symbol === "MSFT") && <TradeMindPositionEntry symbol={symbol} name={name} entry={`dashboard-${symbol}`} />}
          </li>
        ))}
      </ul>
    </section>
  );
}

function setTouchPress(event: PointerEvent<HTMLDivElement>, pressed: boolean) {
  if (event.pointerType === "mouse" || !(event.target instanceof Element)) return;
  const button = event.target.closest(`.${styles.positionEntry}`);
  button?.toggleAttribute("data-touch-pressed", pressed);
}

function AiInsight() {
  const { setView } = useContext(TradeMindViewContext);
  return (
    <section className={`${styles.card} ${styles.insight} ${styles.pressable}`}>
      <span className={styles.insightIcon} aria-hidden="true">
        <Image src={`${assetPath}/insight-ring.svg`} alt="" width={80} height={80} />
        <Image src={`${assetPath}/brain.png`} alt="" width={26} height={26} />
      </span>
      <div>
        <h3>AI insight</h3>
        <p>Technology exposure increased significantly this month.</p>
      </div>
      <span className={styles.chevron}>
        <Image src={`${assetPath}/chevron.svg`} alt="" fill />
      </span>
      <button data-insights-entry className={styles.positionEntry} type="button" aria-label="AI insight" onClick={() => setView("Insights")} />
    </section>
  );
}

export default function TradeMindDashboard({ dashboardReady }: { dashboardReady: boolean }) {
  const { view, position, positionReturn, menuOpen, setMenuOpen, notificationsOpen, notificationsUnread, setNotificationsOpen } = useContext(TradeMindViewContext);
  const app = useRef<HTMLDivElement>(null);
  const focusInsightsOnArrival = useRef(false);
  const screenTransition = useTradeMindScreenTransition(app);
  const playScreenTransition = useEffectEvent(screenTransition.play);
  const menuButton = useRef<HTMLButtonElement>(null);
  const bellButton = useRef<HTMLButtonElement>(null);
  const notificationsId = useId();
  const menuItems = ["Account", "Settings", "Appearance", "Help & support", "Log out"];
  function toggleNotifications(open: boolean) {
    setNotificationsOpen(open);
    bellButton.current?.focus({ preventScroll: true });
  }
  function toggleMenu() {
    if (menuOpen) {
      closeMenu();
    } else {
      setNotificationsOpen(false);
      setMenuOpen(true);
    }
  }
  function closeMenu() {
    setMenuOpen(false);
    menuButton.current?.focus({ preventScroll: true });
  }
  useLayoutEffect(() => {
    const scroller = app.current?.querySelector<HTMLElement>("[data-dashboard-scroll]");
    if (!scroller) return;
    if (positionReturn && !position) {
      if (scroller.clientWidth === positionReturn.width) scroller.scrollTop = positionReturn.top;
      else applyScrollAnchor(scroller, positionReturn.anchor);
    } else {
      scroller.scrollTop = 0;
    }
    playScreenTransition(view, position, positionReturn?.entry);

    const modal = document.querySelector("dialog:modal");
    if (!scroller.checkVisibility({ visibilityProperty: true }) || (modal && !modal.contains(scroller))) return;
    if (position) {
      app.current?.querySelector<HTMLButtonElement>("[data-position-back]")?.focus({ preventScroll: true });
    } else if (positionReturn) {
      const entry = scroller.querySelector<HTMLButtonElement>(`[data-position-entry="${positionReturn.entry}"]`)
        ?? (positionReturn.entry === "watchlist-AAPL" ? scroller.querySelector<HTMLButtonElement>('[data-position-entry="watchlist-focus"]') : null);
      (entry ?? scroller).focus({ preventScroll: true });
    } else if (view === "Insights" && focusInsightsOnArrival.current) {
      focusInsightsOnArrival.current = false;
      scroller.querySelector<HTMLElement>("[data-view-heading]")?.focus({ preventScroll: true });
    }
  }, [view, position, positionReturn]);
  return (
    <div ref={app} className={styles.app} lang="en" data-menu-open={menuOpen}
      onPointerDown={(event) => setTouchPress(event, true)}
      onPointerUp={(event) => setTouchPress(event, false)}
      onPointerCancel={(event) => setTouchPress(event, false)}
      onLostPointerCapture={(event) => setTouchPress(event, false)}
      onClickCapture={(event) => {
        focusInsightsOnArrival.current = event.target instanceof Element && Boolean(event.target.closest("[data-insights-entry]"));
        screenTransition.capture(event, view, position);
      }}
      onKeyDown={(event) => {
      if (event.key === "Escape" && notificationsOpen && !menuOpen) {
        event.preventDefault();
        event.stopPropagation();
        toggleNotifications(false);
        return;
      }
      if (!menuOpen) return;
      if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); closeMenu(); }
      if (event.key === "Tab") {
        const controls = app.current?.querySelectorAll<HTMLButtonElement>("[data-menu-control], [data-menu-trigger]");
        if (!controls?.length) return;
        const first = controls[0]; const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    }}>
      {position ? <PositionHeader details={{ AAPL: apple, NVDA: nvidia, MSFT: microsoft, TSLA: tesla }[position]} /> : <DashboardHeader open={menuOpen} toggle={toggleMenu} buttonRef={menuButton}>
        <NotificationBell ref={bellButton} panelId={notificationsId} open={notificationsOpen} unread={notificationsUnread} hidden={menuOpen} onToggle={() => toggleNotifications(!notificationsOpen)} />
      </DashboardHeader>}
      <NotificationPanel id={notificationsId} open={notificationsOpen && !menuOpen} onClose={() => toggleNotifications(false)} />
      <TradeMindDashboardScroll inert={menuOpen}>
        {position === "TSLA" ? <TradeMindTesla /> : position ? <TradeMindPosition details={{ AAPL: apple, NVDA: nvidia, MSFT: microsoft }[position]} /> : view === "Dashboard" ? <>
        <BehaviourScore dashboardReady={dashboardReady} />
        <PortfolioOverview />
        <AiInsight />
        </> : view === "Portfolio" ? <TradeMindPortfolio /> : view === "Insights" ? <TradeMindInsights /> : view === "Watchlist" ? <TradeMindWatchlist /> : <TradeMindProfile />}
      </TradeMindDashboardScroll>
      <TradeMindDashboardNavigation inert={menuOpen} />
      <div ref={screenTransition.overlay} className={styles.positionTransitionOverlay} aria-hidden="true" inert />
      <div className={styles.menuOverlay} data-open={menuOpen} inert={!menuOpen} aria-hidden={!menuOpen}>
        <div className={styles.menuContent} aria-label="Menu">
          <div className={styles.menuGlow} />
          {menuItems.map((item, index) => <button key={item} type="button" data-menu-control aria-disabled="true" className={styles.menuItem} style={{ "--menu-index": index } as React.CSSProperties}>{item}</button>)}
        </div>
        <p className={styles.menuNote}>Menu options are unavailable in this demo</p>
      </div>
    </div>
  );
}
