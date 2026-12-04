"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { PositionChartPeriod } from "./tradeMindPositionChartData";
import PrimaryButton from "@/components/ui/PrimaryButton";
import SecondaryButton from "@/components/ui/SecondaryButton";
import TradeMindExpandedDemo from "./TradeMindExpandedDemo";
import { TradeMindDemoScreen, TradeMindPhone } from "./TradeMindPhone";
import { TradeMindViewContext, type PositionOrigin, type PositionSymbol, type TradeMindView } from "./TradeMindViewContext";
import { portfolioValueCents } from "./tradeMindPortfolioData";
import styles from "./TradeMindDemo.module.css";

const mobileViewport = "(max-width: 759px)";
const straightenDuration = 620;

export default function TradeMindDemo() {
  const [hasStarted, setHasStarted] = useState(false);
  const [view, setCurrentView] = useState<TradeMindView>("Dashboard");
  const [chartPeriods, setChartPeriods] = useState<Partial<Record<PositionSymbol, PositionChartPeriod>>>({});
  const [scorePeriod, setScorePeriod] = useState<PositionChartPeriod>("6M");
  const [portfolioCounter, setPortfolioCounter] = useState(0);
  const [profileCounter, setProfileCounter] = useState(0);
  const [profileComplete, setProfileComplete] = useState(false);
  const [dashboardCounter, setDashboardCounter] = useState(0);
  const [dashboardComplete, setDashboardComplete] = useState(false);
  const dashboardStarted = useRef(false);
  const countersStarted = useRef({ Portfolio: false, Profile: false });
  const counterFrames = useRef<number[]>([]);
  const [position, setPosition] = useState<{ symbol: PositionSymbol; origin: PositionOrigin } | null>(null);
  const [positionReturn, setPositionReturn] = useState<PositionOrigin | null>(null);
  const [appleWatched, setAppleWatched] = useState(false);
  const [nvidiaWatched, setNvidiaWatched] = useState(true);
  const [microsoftWatched, setMicrosoftWatched] = useState(true);
  const [teslaWatched, setTeslaWatched] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationsUnread, setNotificationsUnread] = useState(true);
  const [dashboardReady, setDashboardReady] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [experience, setExperience] = useState<HTMLDivElement | null>(null);
  const launchPosition = useRef<{ x: number; y: number } | null>(null);
  const phoneBody = useRef<HTMLDivElement>(null);
  const reopenButton = useRef<HTMLButtonElement>(null);
  const fullscreen = useRef<HTMLDialogElement>(null);
  const returnButton = useRef<HTMLButtonElement>(null);

  function launchDemo() {
    setHasStarted(true);

    if (!window.matchMedia(mobileViewport).matches) {
      experience?.focus();
      return;
    }

    launchPosition.current = { x: window.scrollX, y: window.scrollY };
    fullscreen.current?.showModal();
    returnButton.current?.focus({ preventScroll: true });
  }

  function restorePageFocus() {
    const position = launchPosition.current;
    launchPosition.current = null;
    if (!position) return;

    if (!window.matchMedia(mobileViewport).matches) {
      experience?.focus();
      return;
    }

    reopenButton.current?.focus({ preventScroll: true });
    window.scrollTo({ left: position.x, top: position.y, behavior: "instant" });
  }

  useEffect(() => {
    const viewport = window.matchMedia(mobileViewport);
    function updatePresentation() {
      setIsMobile(viewport.matches);
      if (!viewport.matches && fullscreen.current?.open) {
        fullscreen.current.close();
      }
    }

    updatePresentation();
    viewport.addEventListener("change", updatePresentation);
    return () => viewport.removeEventListener("change", updatePresentation);
  }, []);

  useEffect(() => {
    if (!hasStarted || dashboardReady) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const revealDashboard = () => setDashboardReady(true);
    let timeout: number;

    function revealAfterMotion() {
      if (phoneBody.current?.getAnimations().some((animation) => animation.pending || animation.playState === "running")) {
        timeout = window.setTimeout(revealAfterMotion, 80);
      } else {
        revealDashboard();
      }
    }

    timeout = window.setTimeout(
      reducedMotion.matches ? revealDashboard : revealAfterMotion,
      reducedMotion.matches ? 0 : straightenDuration + 32,
    );

    function updateMotionPreference(event: MediaQueryListEvent) {
      if (event.matches) revealDashboard();
    }

    reducedMotion.addEventListener("change", updateMotionPreference);
    return () => {
      window.clearTimeout(timeout);
      reducedMotion.removeEventListener("change", updateMotionPreference);
    };
  }, [hasStarted, dashboardReady]);

  function toggleNotifications(open: boolean) {
    setNotificationsOpen(open);
    if (open) setNotificationsUnread(false);
  }

  const startDashboardCounter = useCallback(() => {
    if (dashboardStarted.current) return;
    dashboardStarted.current = true;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) {
      setDashboardCounter(78);
      setDashboardComplete(true);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - start) / 1340, 1);
      setDashboardCounter(reducedMotion.matches ? 78 : 78 * (1 - (1 - progress) ** 3));
      if (progress === 1 || reducedMotion.matches) setDashboardComplete(true);
      else counterFrames.current.push(requestAnimationFrame(tick));
    };
    counterFrames.current.push(requestAnimationFrame(tick));
  }, []);

  function setView(nextView: TradeMindView) {
    if ((nextView === "Portfolio" || nextView === "Profile") && !countersStarted.current[nextView]) {
      countersStarted.current[nextView] = true;
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
      const start = performance.now();
      const tick = (now: number) => {
        const elapsed = now - start;
        if (nextView === "Portfolio") {
          let progress: number;
          if (elapsed < 320) {
            progress = 0.75 * (1 - (1 - elapsed / 320) ** 2);
          } else {
            progress = 1 - 0.25 * (1 - Math.min((elapsed - 320) / 1432, 1)) ** 4;
          }
          const value = elapsed < 1752 ? Math.min(portfolioValueCents - 4, Math.round(portfolioValueCents * progress))
            : elapsed < 1892 ? portfolioValueCents - 3
            : elapsed < 2112 ? portfolioValueCents - 2
            : elapsed < 2432 ? portfolioValueCents - 1 : portfolioValueCents;
          setPortfolioCounter(reducedMotion.matches ? portfolioValueCents : value);
          if (elapsed < 2432 && !reducedMotion.matches) counterFrames.current.push(requestAnimationFrame(tick));
        } else {
          const progress = Math.min(elapsed / 1340, 1);
          setProfileCounter(reducedMotion.matches ? 78 : 78 * (1 - (1 - progress) ** 3));
          if (progress === 1 || reducedMotion.matches) setProfileComplete(true);
          else counterFrames.current.push(requestAnimationFrame(tick));
        }
      };
      if (reducedMotion.matches) {
        if (nextView === "Portfolio") setPortfolioCounter(portfolioValueCents);
        else { setProfileCounter(78); setProfileComplete(true); }
      } else {
        counterFrames.current.push(requestAnimationFrame(tick));
      }
    }
    setPosition(null);
    setPositionReturn(null);
    setCurrentView(nextView);
  }

  useEffect(() => () => counterFrames.current.forEach(cancelAnimationFrame), []);

  function openPosition(symbol: PositionSymbol, origin: PositionOrigin) {
    setNotificationsOpen(false);
    setPositionReturn(null);
    setPosition({ symbol, origin });
  }

  function closePosition() {
    if (!position) return;
    setPositionReturn(position.origin);
    setPosition(null);
  }

  return (
    <TradeMindViewContext.Provider value={{
      chartPeriods, setChartPeriod: (symbol, period) => setChartPeriods((previous) => ({ ...previous, [symbol]: period })),
      scorePeriod, setScorePeriod,
      view, setView, portfolioCounter, profileCounter, profileComplete, dashboardCounter, dashboardComplete, startDashboardCounter, position: position?.symbol ?? null, positionReturn, openPosition, closePosition,
      appleWatched, toggleAppleWatched: () => setAppleWatched((watched) => !watched),
      nvidiaWatched, toggleNvidiaWatched: () => setNvidiaWatched((watched) => !watched),
      microsoftWatched, toggleMicrosoftWatched: () => setMicrosoftWatched((watched) => !watched),
      teslaWatched, toggleTeslaWatched: () => setTeslaWatched((watched) => !watched),
      menuOpen, setMenuOpen, notificationsOpen, notificationsUnread, setNotificationsOpen: toggleNotifications,
    }}>
    <section
      className={styles.section}
      aria-labelledby="trademind-demo-title"
      style={{ "--demo-straighten-duration": `${straightenDuration}ms` } as CSSProperties}
    >
      <div className={styles.inner}>
        <div className={styles.intro}>
          <p className={styles.eyebrow}>PROTOTYPE INTERACTIF · DONNÉES FICTIVES</p>
          <h2 id="trademind-demo-title" className={styles.title}>
            TradeMind en démo
          </h2>
        </div>

        <div
          ref={setExperience}
          className={styles.visual}
          id="trademind-demo-experience"
          role="group"
          aria-label="Téléphone de démonstration TradeMind"
          tabIndex={-1}
        >
          <TradeMindPhone
            bodyRef={phoneBody}
            started={hasStarted}
            dashboardReady={dashboardReady}
            previewOnly={isMobile}
            onLaunch={launchDemo}
            onStraightened={() => setDashboardReady(true)}
          />
          {hasStarted && (
            <button
              ref={reopenButton}
              className={`${styles.cornerControl} ${styles.mobileExpand}`}
              type="button"
              aria-label="Agrandir la démo"
              aria-haspopup="dialog"
              aria-controls="trademind-demo-dialog"
              onClick={launchDemo}
            >
              <Image src="/images/thelab/expand.svg" alt="" width={20} height={20} />
            </button>
          )}
        </div>

        <div className={styles.details}>
          <div className={styles.copy}>
            <p>
              <strong>Explorez TradeMind, du tableau de bord au profil investisseur.</strong>
            </p>
            <p>
              Conçu comme un compagnon comportemental, TradeMind pourrait aussi
              s’intégrer en marque blanche à l’espace client d’un courtier.
            </p>
          </div>

          <div className={styles.actions}>
            <SecondaryButton
              href="https://www.figma.com/design/1doqzh9yjhcr5kAPLTeKuJ/TradeMind"
              target="_blank"
              rel="noopener noreferrer"
            >
              TradeMind sur Figma
            </SecondaryButton>
            <span className={styles.launch} data-started={hasStarted} inert={hasStarted}>
              <PrimaryButton
                onClick={launchDemo}
                aria-controls="trademind-demo-experience trademind-demo-dialog"
              >
                Lancer la démo
              </PrimaryButton>
            </span>
            {dashboardReady && experience && <TradeMindExpandedDemo inlinePhone={phoneBody} inlineVisual={experience} />}
          </div>
        </div>
      </div>

      <dialog
        ref={fullscreen}
        id="trademind-demo-dialog"
        className={styles.dialog}
        aria-label="Démo TradeMind"
        onClose={restorePageFocus}
      >
        <div className={styles.returnBar}>
          <button
            ref={returnButton}
            className={styles.returnButton}
            type="button"
            aria-label="Retour au portfolio"
            title="Retour au portfolio"
            onClick={() => fullscreen.current?.close()}
          >
            <span className={styles.returnIcon} aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="m5 5 10 10M15 5 5 15" />
              </svg>
            </span>
          </button>
        </div>
        {hasStarted && <TradeMindDemoScreen started dashboardReady={dashboardReady} />}
      </dialog>
    </section>
    </TradeMindViewContext.Provider>
  );
}
