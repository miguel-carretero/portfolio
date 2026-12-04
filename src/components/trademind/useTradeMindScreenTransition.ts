import { useLayoutEffect, useRef } from "react";
import type { MouseEvent, RefObject } from "react";
import type { PositionSymbol, TradeMindView } from "./TradeMindViewContext";
import styles from "./TradeMindDashboard.module.css";

const ease = "cubic-bezier(.27,.58,.32,1)";
const scrollerSelector = "[data-dashboard-scroll]";
const titleSelector = "[data-position-transition-title]";
const entrySelector = "[data-position-entry]";

function titleInViewport(title: DOMRect, viewport: DOMRect) {
  return title.width > 0 && title.height > 0 && title.top >= viewport.top && title.bottom <= viewport.bottom;
}

export function useTradeMindScreenTransition(app: RefObject<HTMLDivElement | null>) {
  const overlay = useRef<HTMLDivElement>(null);
  const animations = useRef<Animation[]>([]);
  const pending = useRef<{ destination: string; betweenTabs?: boolean; title?: HTMLElement; titleBounds?: DOMRect; snapshotTitle?: HTMLElement | null } | null>(null);

  function clearAnimations() {
    animations.current.forEach((animation) => animation.cancel());
    animations.current = [];
    overlay.current?.replaceChildren();
  }

  useLayoutEffect(() => {
    const active = animations;
    return () => active.current.forEach((animation) => animation.cancel());
  }, []);

  function capture(event: MouseEvent<HTMLDivElement>, view: TradeMindView, position: PositionSymbol | null) {
    const target = event.target;
    const layer = overlay.current;
    const viewport = app.current?.querySelector<HTMLElement>(scrollerSelector);
    if (!(target instanceof Element) || !layer || !viewport) return;
    const entry = target.closest<HTMLElement>(entrySelector);
    const openingPosition = position === null ? entry?.dataset.positionSymbol : undefined;
    const back = position !== null && target.closest("[data-position-back]");
    const tab = target.closest<HTMLElement>("[data-dashboard-tab]")?.dataset.dashboardTab;
    const betweenTabs = position === null && !!tab && tab !== view;
    const destination = betweenTabs ? tab : back ? view : openingPosition;
    if (!destination || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    clearAnimations();
    const snapshot = viewport.cloneNode(true) as HTMLElement;
    snapshot.removeAttribute("data-dashboard-scroll");
    snapshot.removeAttribute("data-dragging");
    snapshot.classList.add(styles.positionSnapshot);
    Object.assign(snapshot.style, {
      top: `${viewport.offsetTop}px`, left: `${viewport.offsetLeft}px`,
      width: `${viewport.offsetWidth}px`, height: `${viewport.offsetHeight}px`,
    });
    layer.append(snapshot);
    snapshot.scrollTop = viewport.scrollTop;

    if (betweenTabs) {
      snapshot.querySelectorAll(entrySelector).forEach((button) => button.removeAttribute("data-position-entry"));
      pending.current = { destination, betweenTabs };
      return;
    }

    const entryKey = entry?.dataset.positionEntry;
    const snapshotTitle = entryKey
      ? Array.from(snapshot.querySelectorAll<HTMLElement>(entrySelector))
        .find((button) => button.dataset.positionEntry === entryKey)?.parentElement?.querySelector<HTMLElement>(titleSelector)
      : null;
    snapshot.querySelectorAll(entrySelector).forEach((button) => button.removeAttribute("data-position-entry"));
    const source = openingPosition
      ? entry?.parentElement?.querySelector<HTMLElement>(titleSelector)
      : app.current?.querySelector<HTMLElement>(titleSelector);
    const titleBounds = source?.getBoundingClientRect();
    const frame = viewport.getBoundingClientRect();
    if (!source || !titleBounds || (openingPosition && !titleInViewport(titleBounds, frame))) {
      pending.current = { destination };
      return;
    }

    const title = document.createElement("span");
    title.textContent = source.textContent;
    const typography = getComputedStyle(source);
    Object.assign(title.style, { position: "absolute", font: typography.font, color: typography.color, whiteSpace: "nowrap", transformOrigin: "top left" });
    pending.current = { destination, title, titleBounds, snapshotTitle };
  }

  function play(view: TradeMindView, position: PositionSymbol | null, restoredEntry?: string) {
    const transition = pending.current;
    pending.current = null;
    const layer = overlay.current;
    const viewport = app.current?.querySelector<HTMLElement>(scrollerSelector);
    const snapshot = layer?.firstElementChild;
    if (!transition || !viewport || !layer || !snapshot || transition.destination !== (position ?? view)) {
      clearAnimations();
      return;
    }

    const { betweenTabs, title, titleBounds, snapshotTitle } = transition;
    const opening = position !== null;
    const outgoing = snapshot.animate([
      { transform: "translateX(0) scale(1)", opacity: 1, easing: ease },
      { opacity: opening || betweenTabs ? .74 : .55, offset: .62 },
      { transform: betweenTabs ? "scale(.96)" : `translateX(${opening ? "-7%" : "10%"}) scale(.96)`, opacity: 0 },
    ], { duration: 260, fill: "both" });
    const incoming = viewport.animate([
      { transform: betweenTabs ? "scale(.97)" : `translateX(${opening ? "12%" : "-8%"}) scale(.96)`, opacity: 0 },
      { transform: "translateX(0) scale(1)", opacity: 1 },
    ], { duration: 300, easing: ease });
    animations.current = [outgoing, incoming];
    if (opening || betweenTabs) {
      Array.from(viewport.children).forEach((card, index) => {
        animations.current.push(card.animate([
          { transform: betweenTabs ? "translateY(8px)" : "translateY(16px)", opacity: 0 },
          { transform: "translateY(0)", opacity: 1 },
        ], { delay: betweenTabs ? 145 + index * 100 : 175 + index * 100, duration: 220, easing: ease, fill: "backwards" }));
      });
    }
    const destination = opening
      ? app.current?.querySelector<HTMLElement>(titleSelector)
      : Array.from(viewport.querySelectorAll<HTMLElement>(entrySelector))
        .find((button) => button.dataset.positionEntry === restoredEntry)?.parentElement?.querySelector<HTMLElement>(titleSelector);
    if (title && titleBounds && destination) {
      // Measure the destination at rest, before applying the title's own motion.
      const currentTime = incoming.currentTime;
      incoming.currentTime = 300;
      const end = destination.getBoundingClientRect();
      const frame = viewport.getBoundingClientRect();
      incoming.currentTime = currentTime;
      if (!opening && !titleInViewport(end, frame)) {
        void outgoing.finished.then(() => snapshot.remove(), () => {});
        return;
      }
      const bounds = layer.getBoundingClientRect();
      if (snapshotTitle) snapshotTitle.style.visibility = "hidden";
      title.style.left = `${titleBounds.left - bounds.left}px`;
      title.style.top = `${titleBounds.top - bounds.top}px`;
      layer.append(title);
      const titleMotion = title.animate([
        { transform: "translate(0, 0) scale(1)", opacity: 1 },
        { transform: `translate(${end.left - titleBounds.left}px, ${end.top - titleBounds.top}px) scale(${end.height / titleBounds.height})`, opacity: 1, offset: .86 },
        { transform: `translate(${end.left - titleBounds.left}px, ${end.top - titleBounds.top}px) scale(${end.height / titleBounds.height})`, opacity: 0 },
      ], { duration: 300, easing: ease, fill: "both" });
      animations.current.push(titleMotion, destination.animate([{ opacity: 0 }, { opacity: 0, offset: .86 }, { opacity: 1 }], { duration: 300 }));
      void titleMotion.finished.then(() => title.remove(), () => {});
    }
    void outgoing.finished.then(() => snapshot.remove(), () => {});
  }

  return { overlay, capture, play };
}
