import { useContext, useRef } from "react";
import type { PointerEvent, ReactNode } from "react";
import { TradeMindViewContext } from "./TradeMindViewContext";
import styles from "./TradeMindDashboard.module.css";

const dragThreshold = 7;
const protectedTargets = "a, button, input, textarea, select, label, summary, figure, img, [contenteditable], [tabindex], [data-no-scroll-drag], [role='button'], [role='link'], [role='slider']";

export default function TradeMindDashboardScroll({ children, inert = false }: { children: ReactNode; inert?: boolean }) {
  const { view, position } = useContext(TradeMindViewContext);
  const drag = useRef<{ pointer: number; x: number; y: number; scrollTop: number; active: boolean } | null>(null);
  const suppressClick = useRef(false);

  function start(event: PointerEvent<HTMLDivElement>) {
    suppressClick.current = false;
    drag.current = null;
    if (event.pointerType !== "mouse" || event.button !== 0 || event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) return;

    const area = event.currentTarget;
    const target = event.target;
    if (!(target instanceof Element) || event.clientX >= area.getBoundingClientRect().left + area.clientWidth) return;
    const protectedElement = target.closest(protectedTargets);
    if (protectedElement && protectedElement !== area) return;
    if (Array.from(target.childNodes).some((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim())) return;

    drag.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY, scrollTop: area.scrollTop, active: false };
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.pointer !== event.pointerId || !(event.buttons & 1)) return;

    const area = event.currentTarget;
    const deltaY = event.clientY - gesture.y;
    if (!gesture.active) {
      const deltaX = Math.abs(event.clientX - gesture.x);
      if (deltaX >= dragThreshold && deltaX > Math.abs(deltaY)) {
        drag.current = null;
        return;
      }
      if (Math.abs(deltaY) < dragThreshold || area.scrollHeight <= area.clientHeight) return;

      gesture.active = true;
      suppressClick.current = true;
      area.setPointerCapture(event.pointerId);
      area.dataset.dragging = "true";
    }

    event.preventDefault();
    area.scrollTop = gesture.scrollTop - deltaY;
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointer !== event.pointerId) return;
    drag.current = null;
    delete event.currentTarget.dataset.dragging;
  }

  return (
    <div
      className={styles.content}
      inert={inert}
      tabIndex={0}
      role="region"
      aria-label={position ?? view}
      data-screen={position ?? view}
      data-dashboard-scroll
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={finish}
      onPointerCancel={finish}
      onLostPointerCapture={finish}
      onPointerLeave={(event) => {
        if (!drag.current?.active) finish(event);
      }}
      onClickCapture={(event) => {
        if (!suppressClick.current || event.detail === 0) return;
        suppressClick.current = false;
        event.preventDefault();
        event.stopPropagation();
      }}
    >
      {children}
    </div>
  );
}
