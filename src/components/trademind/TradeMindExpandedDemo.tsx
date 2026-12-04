import Image from "next/image";
import { useContext, useEffect, useEffectEvent, useRef } from "react";
import type { MouseEvent, RefObject } from "react";
import { createPortal } from "react-dom";
import { TradeMindPhone } from "./TradeMindPhone";
import { TradeMindViewContext } from "./TradeMindViewContext";
import { applyScrollAnchor, scrollAnchor, scrollAnchorTop } from "./tradeMindScrollAnchor";
import styles from "./TradeMindDemo.module.css";
import phoneStyles from "./TradeMindPhone.module.css";

const mobileViewport = "(max-width: 759px)";
const expansionDuration = 510;
const movement = { duration: expansionDuration, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" } as const;
const fade = { duration: expansionDuration, fill: "both" } as const;

type ExpandedDemoProps = {
  inlinePhone: RefObject<HTMLDivElement | null>;
  inlineVisual: HTMLDivElement;
};

export default function TradeMindExpandedDemo({ inlinePhone, inlineVisual }: ExpandedDemoProps) {
  const { positionReturn } = useContext(TradeMindViewContext);
  const dialog = useRef<HTMLDialogElement>(null);
  const shell = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const handoffLayer = useRef<HTMLDivElement>(null);
  const animations = useRef<Animation[]>([]);
  const scrollFrame = useRef(0);
  const session = useRef<{
    trigger: HTMLButtonElement;
    x: number;
    y: number;
    inlineTop: number;
    enlargedTop: number;
    screen: string | undefined;
    phoneBounds: DOMRect;
    triggerBounds: DOMRect;
    viewportWidth: number;
    viewportHeight: number;
  } | null>(null);

  function hasOriginalViewport() {
    return session.current?.viewportWidth === window.innerWidth && session.current.viewportHeight === window.innerHeight;
  }

  function clearHandoff() {
    window.cancelAnimationFrame(scrollFrame.current);
    const active = animations.current;
    animations.current = [];
    active.forEach((animation) => animation.cancel());
    handoffLayer.current?.replaceChildren();
    if (dialog.current) delete dialog.current.dataset.transition;
    if (shell.current) shell.current.inert = false;
    if (closeButton.current) closeButton.current.inert = false;
  }

  function runHandoff(from: DOMRect, to: DOMRect, returning: boolean, anchor?: ReturnType<typeof scrollAnchor>) {
    const layer = handoffLayer.current;
    const largeShell = shell.current;
    const control = closeButton.current;
    const inlineButton = session.current?.trigger;
    const compactPhone = inlinePhone.current;
    if (!layer || !largeShell || !control || !inlineButton || !compactPhone) return;
    const buttonBounds = hasOriginalViewport() && session.current
      ? session.current.triggerBounds
      : inlineButton.getBoundingClientRect();
    const buttonCopy = inlineButton.cloneNode(true) as HTMLButtonElement;
    buttonCopy.removeAttribute("title");
    layer.replaceChildren(buttonCopy);
    const layerBounds = layer.getBoundingClientRect();
    buttonCopy.style.inset = `${buttonBounds.top - layerBounds.top}px auto auto ${buttonBounds.left - layerBounds.left}px`;

    const layout = largeShell.getBoundingClientRect();
    if (!layout.width || !layout.height) {
      layer.replaceChildren();
      return;
    }

    const face = (root: HTMLElement) => root.querySelector<HTMLElement>(`.${phoneStyles.face}`);
    const compactFace = face(compactPhone);
    const expandedFace = face(largeShell);
    const padding = compactFace && expandedFace
      ? [getComputedStyle(compactFace).padding, getComputedStyle(expandedFace).padding]
      : null;

    // Keep one live dashboard and let it reflow as the handset changes size.
    const motion = largeShell.animate([from, to].map((rect) => ({
      width: `${rect.width}px`,
      height: `${rect.height}px`,
      transform: `translate(${rect.x - layout.x}px, ${rect.y - layout.y}px)`,
    })), movement);
    const disappear = [{ opacity: 1 }, { opacity: 0, offset: 0.24 }, { opacity: 0 }];
    const appear = [{ opacity: 0 }, { opacity: 0, offset: 0.72 }, { opacity: 1 }];
    animations.current = [
      motion,
      largeShell.animate(returning
        ? [{ opacity: 1 }, { opacity: 1, offset: 0.55 }, { opacity: 0.96 }]
        : [{ opacity: 0.96 }, { opacity: 1, offset: 0.45 }, { opacity: 1 }], fade),
      buttonCopy.animate(returning ? appear : disappear, fade),
      control.animate(returning ? disappear : appear, fade),
    ];

    if (padding && expandedFace) {
      if (returning) padding.reverse();
      animations.current.push(expandedFace.animate(padding.map((value) => ({ padding: value })), movement));
    }

    const viewport = largeShell.querySelector<HTMLElement>("[data-dashboard-scroll]");
    if (anchor && viewport) {
      const followScroll = () => {
        applyScrollAnchor(viewport, anchor);
        if (animations.current.includes(motion)) scrollFrame.current = window.requestAnimationFrame(followScroll);
      };
      followScroll();
    }
    return motion;
  }

  function openExpanded(event: MouseEvent<HTMLButtonElement>) {
    const modal = dialog.current;
    const phone = inlinePhone.current;
    const enlarged = shell.current;
    if (!modal || modal.open || session.current || !phone || !enlarged) return;

    const from = phone.getBoundingClientRect();
    const triggerBounds = event.currentTarget.getBoundingClientRect();
    const source = phone.querySelector<HTMLElement>("[data-dashboard-scroll]");
    const target = enlarged.querySelector<HTMLElement>("[data-dashboard-scroll]");
    const anchor = source ? scrollAnchor(source) : undefined;
    const x = window.scrollX;
    const y = window.scrollY;
    const animate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (animate) {
      modal.dataset.transition = "opening";
      enlarged.inert = true;
      if (closeButton.current) closeButton.current.inert = true;
    }
    modal.showModal();

    if (anchor && target) applyScrollAnchor(target, anchor);
    session.current = {
      trigger: event.currentTarget,
      x,
      y,
      inlineTop: source?.scrollTop ?? 0,
      enlargedTop: target?.scrollTop ?? 0,
      screen: source?.dataset.screen,
      phoneBounds: from,
      triggerBounds,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
    };
    const motion = animate ? runHandoff(from, enlarged.getBoundingClientRect(), false, anchor) : undefined;
    function finishOpening() {
      clearHandoff();
      if (anchor && target) applyScrollAnchor(target, anchor);
      if (session.current && target) session.current.enlargedTop = target.scrollTop;
      closeButton.current?.focus({ preventScroll: true });
    }
    if (motion) {
      void motion.finished.then(finishOpening, () => {});
    } else {
      finishOpening();
    }
  }

  function returnToInline(immediate = false) {
    const modal = dialog.current;
    if (!modal?.open) return;
    if (immediate && modal.dataset.closing) {
      clearHandoff();
      modal.close();
      return;
    }
    if (!immediate && modal.dataset.transition) return;
    clearHandoff();

    const source = shell.current?.querySelector<HTMLElement>("[data-dashboard-scroll]");
    const target = inlinePhone.current?.querySelector<HTMLElement>("[data-dashboard-scroll]");
    const anchor = source ? scrollAnchor(source) : undefined;
    if (source && target && session.current) {
      if (positionReturn && target.clientWidth === positionReturn.width &&
          Math.abs(source.scrollTop - scrollAnchorTop(source, positionReturn.anchor)) <= 1) {
        target.scrollTop = positionReturn.top;
      } else if (source.dataset.screen === session.current.screen && Math.abs(source.scrollTop - session.current.enlargedTop) <= 1) {
        target.scrollTop = session.current.inlineTop;
      } else if (anchor) {
        applyScrollAnchor(target, anchor);
      }
    }

    modal.dataset.closing = "true";
    const destination = hasOriginalViewport() && session.current
      ? session.current.phoneBounds
      : inlinePhone.current?.getBoundingClientRect();
    const from = shell.current?.getBoundingClientRect();
    const animate = !immediate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (animate) {
      modal.dataset.transition = "closing";
      if (shell.current) shell.current.inert = true;
      if (closeButton.current) closeButton.current.inert = true;
      modal.focus({ preventScroll: true });
    }
    const motion = animate && from && destination ? runHandoff(from, destination, true, anchor) : undefined;
    if (motion) {
      void motion.finished.then(() => modal.close(), () => {});
    } else {
      modal.close();
    }
  }

  function restorePage() {
    clearHandoff();
    if (dialog.current) delete dialog.current.dataset.closing;
    const position = session.current;
    session.current = null;
    if (!position) return;

    const focusTarget = window.matchMedia(mobileViewport).matches ? inlineVisual : position.trigger;
    focusTarget?.focus({ preventScroll: true });
    window.scrollTo({ left: position.x, top: position.y, behavior: "instant" });
  }

  const handleViewport = useEffectEvent((event: MediaQueryListEvent) => {
    if (event.matches) returnToInline(true);
  });

  const handleMotion = useEffectEvent((event: MediaQueryListEvent) => {
    if (!event.matches) return;
    if (dialog.current?.dataset.closing) returnToInline(true);
    else if (dialog.current?.dataset.transition === "opening") {
      animations.current[0]?.finish();
    }
  });

  useEffect(() => {
    const viewport = window.matchMedia(mobileViewport);
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    viewport.addEventListener("change", handleViewport);
    motionPreference.addEventListener("change", handleMotion);
    return () => {
      viewport.removeEventListener("change", handleViewport);
      motionPreference.removeEventListener("change", handleMotion);
    };
  }, []);

  return (
    <>
      {createPortal(
        <button
          className={`${styles.cornerControl} ${styles.inlineExpand}`}
          type="button"
          aria-label="Agrandir la démo"
          aria-haspopup="dialog"
          aria-controls="trademind-demo-expanded"
          title="Agrandir la démo"
          onClick={openExpanded}
        >
          <Image src="/images/thelab/expand.svg" alt="" width={20} height={20} />
        </button>,
        inlineVisual,
      )}
      <dialog
        ref={dialog}
        className={styles.expandedDialog}
        id="trademind-demo-expanded"
        aria-label="Démo TradeMind agrandie"
        onKeyDown={(event) => {
          if (event.key === "Escape" && !event.defaultPrevented) {
            event.preventDefault();
            returnToInline();
          }
        }}
        onCancel={(event) => {
          event.preventDefault();
          returnToInline();
        }}
        onClose={restorePage}
      >
        <div ref={handoffLayer} className={styles.handoffLayer} inert aria-hidden="true" />
        <div className={styles.expandedFrame}>
          <button
            ref={closeButton}
            className={`${styles.cornerControl} ${styles.expandedReturn}`}
            type="button"
            aria-label="Réduire la démo"
            onClick={() => returnToInline()}
          >
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 3l5 5m-4 0h4V4m9 13-5-5m0 4v-4h4" />
            </svg>
            <span className={styles.cornerTooltip} aria-hidden="true">Réduire la démo</span>
          </button>
          <div ref={shell} className={styles.expandedShell}>
            <TradeMindPhone started dashboardReady enlarged />
          </div>
        </div>
      </dialog>
    </>
  );
}
