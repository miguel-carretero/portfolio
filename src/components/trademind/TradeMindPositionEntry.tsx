import { useContext } from "react";
import type { MouseEvent } from "react";
import { TradeMindViewContext, type PositionSymbol } from "./TradeMindViewContext";
import { scrollAnchor } from "./tradeMindScrollAnchor";
import styles from "./TradeMindDashboard.module.css";

export default function TradeMindPositionEntry({ symbol, name, entry }: { symbol: PositionSymbol; name: string; entry: string }) {
  const { openPosition } = useContext(TradeMindViewContext);

  function open(event: MouseEvent<HTMLButtonElement>) {
    const scroll = event.currentTarget.closest<HTMLElement>("[data-dashboard-scroll]");
    if (scroll) {
      openPosition(symbol, { entry, anchor: scrollAnchor(scroll), top: scroll.scrollTop, width: scroll.clientWidth });
    }
  }

  return <button className={styles.positionEntry} type="button" aria-label={`Open ${name} ${symbol === "TSLA" ? "asset" : "position"} details`} data-position-entry={entry} data-position-symbol={symbol} onClick={open} />;
}
