import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import type { MouseEventHandler, RefObject } from "react";
import { useReducedMotionPreference } from "@/components/ui/useReducedMotionPreference";
import TradeMindDashboard from "./TradeMindDashboard";
import styles from "./TradeMindPhone.module.css";

function TradeMindSplash({ preview }: { preview: boolean }) {
  return (
    <div className={styles.splash}>
      <div className={styles.brand}>
        <Image
          className={styles.mark}
          src="/images/trademind/trademind-demo-mark.svg"
          alt=""
          width={80}
          height={82}
        />
        <p className={styles.name}>TradeMind</p>
        <p className={styles.tagline} lang="en">Trade with clarity</p>
      </div>
      {preview && <span className={styles.launchLabel}>Lancer la démo</span>}
    </div>
  );
}

type DemoScreenProps = {
  started: boolean;
  dashboardReady: boolean;
};

export function TradeMindDemoScreen({ started, dashboardReady }: DemoScreenProps) {
  return (
    <div className={styles.demoScreen} data-dashboard-ready={dashboardReady}>
      <div className={styles.splashLayer} aria-hidden="true">
        <TradeMindSplash preview={!started} />
      </div>
      {started && (
        <div className={styles.dashboardLayer} inert={!dashboardReady}>
          <TradeMindDashboard dashboardReady={dashboardReady} />
        </div>
      )}
    </div>
  );
}

type TradeMindPhoneProps = {
  bodyRef?: RefObject<HTMLDivElement | null>;
  onLaunch?: MouseEventHandler<HTMLButtonElement>;
  onStraightened?: () => void;
  enlarged?: boolean;
  previewOnly?: boolean;
} & DemoScreenProps;

export function TradeMindPhone({ started, dashboardReady, bodyRef, onLaunch, onStraightened, enlarged, previewOnly }: TradeMindPhoneProps) {
  const shadow = useRef<HTMLDivElement>(null);
  const restPose = useRef<{ translate: string; scale: string; opacity: string } | null>(null);
  const reducedMotion = useReducedMotionPreference();

  useLayoutEffect(() => {
    const phone = bodyRef?.current;
    const groundShadow = shadow.current;
    const pose = restPose.current;
    restPose.current = null;
    if (!phone || !groundShadow || enlarged || reducedMotion) return;

    if (started) {
      if (!pose) return;
      const duration = Number.parseFloat(getComputedStyle(phone).getPropertyValue("--demo-straighten-duration"));
      const timing = { duration, easing: "cubic-bezier(.22, 1, .36, 1)" };
      const settlePhone = phone.animate([{ translate: pose.translate }, { translate: "0 0" }], timing);
      const settleShadow = groundShadow.animate([
        { scale: pose.scale, opacity: pose.opacity },
        { scale: "1", opacity: "1" },
      ], timing);
      return () => { settlePhone.cancel(); settleShadow.cancel(); };
    }

    const timing = { duration: 2800, direction: "alternate", easing: "ease-in-out", iterations: Infinity } as const;
    const floatingPhone = phone.animate([{ translate: "0 0" }, { translate: "0 -4cqw" }], timing);
    const floatingShadow = groundShadow.animate([
      { scale: "1", opacity: 1 },
      { scale: "1.1 1.16", opacity: .76 },
    ], timing);
    return () => {
      const currentShadow = getComputedStyle(groundShadow);
      restPose.current = {
        translate: getComputedStyle(phone).translate,
        scale: currentShadow.scale,
        opacity: currentShadow.opacity,
      };
      floatingPhone.cancel();
      floatingShadow.cancel();
    };
  }, [bodyRef, enlarged, reducedMotion, started]);

  return (
    <div className={styles.scene} data-started={started} data-ready={dashboardReady} data-enlarged={enlarged}>
      <div ref={shadow} className={styles.shadow} aria-hidden="true" />
      <div
        ref={bodyRef}
        className={styles.phone}
        onTransitionEnd={(event) => {
          if (started && event.target === event.currentTarget && event.propertyName === "transform") {
            onStraightened?.();
          }
        }}
      >
        <div className={styles.rail} aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className={styles.bottom} aria-hidden="true" />
        <div className={styles.face}>
          <div className={styles.screen} aria-hidden={!started || previewOnly} inert={previewOnly}>
            <TradeMindDemoScreen started={started} dashboardReady={dashboardReady} />
            <span className={styles.camera} aria-hidden="true" />
          </div>
          {onLaunch && !started && (
            <button
              className={styles.phoneTrigger}
              type="button"
              aria-label="Lancer la démo depuis le téléphone"
              aria-controls="trademind-demo-experience trademind-demo-dialog"
              onClick={onLaunch}
            />
          )}
        </div>
      </div>
    </div>
  );
}
