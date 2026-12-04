import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import position from "./TradeMindPosition.module.css";
import styles from "./TradeMindPriceChart.module.css";

type ChartPoint = { time: number; value: number };
export type ChartSeries<Period extends string> = {
  period: Period;
  rangeLabel: string;
  points: readonly ChartPoint[];
  yTicks?: readonly number[];
  xTicks?: readonly number[];
  decisionTime?: number;
  reference?: { value: number; label: string };
  formatAxis: (time: number) => string;
  formatPoint: (time: number) => string;
};

type ChartProps<Period extends string> = {
  name: string;
  label?: string;
  unit: string;
  formatValue: (value: number) => string;
  formatDelta?: (delta: number) => string;
  formatTick?: (value: number) => string;
  description?: string;
  series: readonly ChartSeries<Period>[];
  period: Period;
  onPeriodChange?: (period: Period) => void;
  showAxes?: boolean;
  showGrid?: boolean;
  showMarkers?: boolean;
};

const signedPercent = new Intl.NumberFormat("en-US", { style: "percent", signDisplay: "exceptZero", maximumFractionDigits: 2 });
const rangePercent = new Intl.NumberFormat("en-US", {
  style: "percent", signDisplay: "always", minimumFractionDigits: 2, maximumFractionDigits: 2,
});
const axisNumber = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const gestureThreshold = 8;

function getTicks(low: number, high: number) {
  const rawStep = (high - low || Math.abs(high) * .1 || 1) / 3;
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const step = ([1, 2, 2.5, 5, 10].find((factor) => factor * magnitude >= rawStep) ?? 10) * magnitude;
  const first = Math.floor(low / step) * step;
  return Array.from({ length: Math.max(2, Math.ceil((high - first) / step) + 1) }, (_, index) => first + step * index);
}

export default function TradeMindPriceChart<Period extends string>({
  name, label = "Price", unit, formatValue, formatDelta, formatTick = (value) => axisNumber.format(value), description, series, period, onPeriodChange,
  showAxes = true, showGrid = true, showMarkers = true,
}: ChartProps<Period>) {
  const gradient = useId();
  const figure = useRef<HTMLElement>(null);
  const tooltip = useRef<HTMLDivElement>(null);
  const touch = useRef<{ id: number; x: number; y: number; intent: "pending" | "horizontal" | "vertical" } | null>(null);
  const [selection, setSelection] = useState<{ period: Period; index: number; touch: boolean } | null>(null);
  const [pulse, setPulse] = useState<Period | null>(null);
  const current = series.find((item) => item.period === period);
  const touchActive = selection?.touch ?? false;

  useLayoutEffect(() => {
    const element = tooltip.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      element.parentElement?.style.setProperty("--chart-tooltip-width", `${element.offsetWidth}px`);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!touchActive) return;
    const region = figure.current?.closest("[data-dashboard-scroll]");
    function dismiss(event: Event) {
      if (event.type === "pointerdown" && event.target instanceof Node && figure.current?.contains(event.target)) return;
      setSelection(null);
    }
    document.addEventListener("pointerdown", dismiss, true);
    region?.addEventListener("scroll", dismiss, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", dismiss, true);
      region?.removeEventListener("scroll", dismiss);
    };
  }, [touchActive]);

  if (!current?.points.length) return null;
  const { points, formatAxis, formatPoint } = current;
  const first = points[0];
  const lastIndex = points.length - 1;
  const last = points[lastIndex];
  const active = selection?.period === period ? selection.index : null;
  const point = points[active ?? lastIndex];
  const low = Math.min(...points.map(({ value }) => value));
  const high = Math.max(...points.map(({ value }) => value));
  const ticks = current.yTicks ?? getTicks(low, high);
  const floor = Math.min(low, ...ticks);
  const ceiling = Math.max(high, ...ticks);
  const x = (time: number) => (time - first.time) / (last.time - first.time || 1) * 100;
  const y = (value: number) => 4 + (ceiling - value) / (ceiling - floor || 1) * 92;
  const line = points.map(({ time, value }, i) => `${i === 0 ? "M" : "L"} ${x(time)} ${y(value)}`).join(" ");
  const { value: baseline, label: referenceLabel } = current.reference ?? { value: first.value, label: "period start" };
  const periodChange = last.value - baseline;
  const rangeChange = first.value === 0 ? null : (last.value - first.value) / Math.abs(first.value);
  const pointChange = baseline === 0 ? null : (point.value - baseline) / Math.abs(baseline);
  const rangeChangeText = formatDelta?.(last.value - first.value)
    ?? (rangeChange === null ? null : rangePercent.format(rangeChange).replace("-", "−"));
  const pointChangeText = formatDelta?.(point.value - baseline)
    ?? (pointChange === null ? null : signedPercent.format(pointChange));
  const valueText = `${formatPoint(point.time)} · ${formatValue(point.value)}`;
  const xLabels = current.xTicks ?? [0, 1 / 3, 2 / 3, 1].map((fraction) => first.time + (last.time - first.time) * fraction);
  const decision = points.find(({ time }) => time === current.decisionTime);

  function selectAt(event: PointerEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const fraction = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    const time = first.time + fraction * (last.time - first.time);
    const index = points.reduce((nearest, item, i) => Math.abs(item.time - time) < Math.abs(points[nearest].time - time) ? i : nearest, 0);
    setSelection({ period, index, touch: event.pointerType !== "mouse" });
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse") {
      selectAt(event);
      return;
    }
    const gesture = touch.current;
    if (!gesture || gesture.id !== event.pointerId) return;
    if (gesture.intent === "pending") {
      const dx = Math.abs(event.clientX - gesture.x);
      const dy = Math.abs(event.clientY - gesture.y);
      if (Math.max(dx, dy) < gestureThreshold) return;
      gesture.intent = dx > dy ? "horizontal" : "vertical";
      if (gesture.intent === "vertical") setSelection(null);
    }
    if (gesture.intent === "horizontal") selectAt(event);
  }

  function readWithKeyboard(event: KeyboardEvent<HTMLDivElement>) {
    const index = active ?? lastIndex;
    switch (event.key) {
      case "ArrowLeft": case "ArrowDown": setSelection({ period, index: Math.max(0, index - 1), touch: false }); break;
      case "ArrowRight": case "ArrowUp": setSelection({ period, index: Math.min(lastIndex, index + 1), touch: false }); break;
      case "Home": setSelection({ period, index: 0, touch: false }); break;
      case "End": setSelection({ period, index: lastIndex, touch: false }); break;
      case "Escape":
        if (active === null) return;
        setSelection(null);
        event.stopPropagation();
        break;
      default: return;
    }
    event.preventDefault();
  }

  return (
    <figure ref={figure} className={styles.chart} aria-label={name} aria-describedby={`${gradient}-caption`}
      data-trend={periodChange > 0 ? "up" : periodChange < 0 ? "down" : "flat"}
      style={{ "--chart-x": `${x(point.time)}%`, "--chart-y": `${y(point.value)}%` } as CSSProperties}>
      <div className={`${position.chartHeader} ${styles.header}`}>
        <p>{label} · <strong className={styles.unit} data-currency={unit === "EUR" || unit === "USD" ? "true" : undefined}>{unit}</strong></p>
        {onPeriodChange && rangeChangeText !== null && <p role="status">
          <strong className={last.value > first.value ? position.positive : last.value < first.value ? position.negativeChange : undefined}>
            {rangeChangeText}
          </strong>{" "}{current.rangeLabel}
        </p>}
        {onPeriodChange && <div className={`${position.periods} ${styles.periods}`} role="group" aria-label="Chart periods">
          {series.map((item) => <button key={item.period} type="button" aria-pressed={item.period === period} onClick={() => {
            if (item.period === period) return;
            setSelection(null);
            setPulse(item.period);
            onPeriodChange(item.period);
          }}>
            {item.period}
            {item.period === period && pulse === period && <span className={styles.periodShine} aria-hidden="true" />}
          </button>)}
        </div>}
      </div>
      <div className={styles.plotFrame}>
        <div className={styles.tooltipRow} aria-hidden="true">
          <div ref={tooltip} className={styles.tooltip} data-visible={active !== null}>
            {formatPoint(point.time)} <strong>{formatValue(point.value)}</strong>
          </div>
        </div>
        {showAxes && <div key={`y-${period}`} className={styles.yAxis} aria-hidden="true">
          {ticks.map((tick) => <span key={tick} style={{ top: `${y(tick)}%` }}>{formatTick(tick)}</span>)}
        </div>}
        <div className={styles.plot} tabIndex={0} role="slider" aria-label={`Explore ${name} · ${period}`}
          aria-valuemin={1} aria-valuemax={points.length} aria-valuenow={(active ?? lastIndex) + 1}
          aria-valuetext={pointChangeText === null ? valueText : `${valueText} · ${pointChangeText} vs ${referenceLabel}`}
          aria-describedby={`${gradient}-caption ${gradient}-help`}
          onKeyDown={readWithKeyboard}
          onBlur={() => { if (!touch.current) setSelection(null); }}
          onPointerDown={(event) => {
            if (event.pointerType === "mouse" || !event.isPrimary) return;
            touch.current = { id: event.pointerId, x: event.clientX, y: event.clientY, intent: "pending" };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={move}
          onPointerLeave={(event) => { if (event.pointerType === "mouse") setSelection(null); }}
          onPointerUp={(event) => {
            if (touch.current?.id !== event.pointerId) return;
            if (touch.current.intent !== "vertical") selectAt(event);
            touch.current = null;
          }}
          onPointerCancel={() => { touch.current = null; setSelection(null); }}>
          <svg key={period} className={styles.series} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id={gradient} x2="0%" y2="100%">
                <stop offset="0%" stopColor="currentColor" stopOpacity=".24" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
              </linearGradient>
            </defs>
            {showGrid && ticks.map((tick) => <line key={tick} className={styles.grid} x1="0" x2="100" y1={y(tick)} y2={y(tick)} />)}
            <g className={styles.trace}>
              <path className={styles.area} d={`${line} L ${x(last.time)} 100 L 0 100 Z`} fill={`url(#${gradient})`} />
              <path className={styles.line} d={line} />
            </g>
            {decision && <line className={styles.decisionGuide} x1={x(decision.time)} x2={x(decision.time)} y1={y(decision.value)} y2="100" />}
          </svg>
          {showMarkers && <>
            {active !== null && <span className={styles.guide} aria-hidden="true" />}
            <span className={styles.point} data-active={active !== null} aria-hidden="true" />
          </>}
        </div>
        {showAxes && <div key={`x-${period}`} className={styles.xAxis} aria-hidden="true">
          {[...new Set(xLabels)].map((time) => (
            <span key={time} className={time === decision?.time ? styles.decisionDate : undefined}
              style={{ left: `${x(time)}%` }}>{formatAxis(time)}</span>
          ))}
        </div>}
      </div>
      <figcaption className={styles.srOnly} id={`${gradient}-caption`}>{description ?? "Simulated prices"} · {period === "1D" ? "New York time" : `${formatPoint(first.time)} – ${formatPoint(last.time)}`}</figcaption>
      <span className={styles.srOnly} id={`${gradient}-help`}>Use the arrow keys to explore values. Home and End go to the first and last value. Escape ends exploration.</span>
    </figure>
  );
}
