import type { ChartSeries } from "./TradeMindPriceChart";

export type PositionChartPeriod = "1D" | "1W" | "1M" | "6M" | "1Y" | "MAX";
type DatedPrice = readonly [date: string, value: number];
type SessionPoint = { time: number; value: number };

const windows = [
  ["1W", "over 1 week", "2026-10-23", "2026-10-26", "2026-10-28"],
  ["1M", "over 1 month", "2026-09-30", "2026-10-09", "2026-10-19"],
  ["6M", "over 6 months", "2026-04-30", "2026-06-30", "2026-08-31"],
  ["1Y", "over 1 year", "2025-10-30", "2026-02-27", "2026-06-30"],
  ["MAX", "over the full range", "2023-10-30", "2024-10-31", "2025-10-30"],
] as const;

const calendarDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "America/New_York" });
const fullDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "America/New_York" });
const monthYear = new Intl.DateTimeFormat("en-GB", { month: "short", year: "2-digit", timeZone: "America/New_York" });
const marketTime = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "America/New_York" });
// Historical observations use a shared date key, including at the axis ticks.
const dateKey = (date: string) => Date.parse(`${date}T20:00:00Z`);

export function buildPositionChartSeries(
  history: readonly DatedPrice[],
  session: readonly SessionPoint[],
  reference: NonNullable<ChartSeries<PositionChartPeriod>["reference"]>,
  ticks: { xTicks: readonly number[]; yTicks?: readonly number[] },
): ChartSeries<PositionChartPeriod>[] {
  const close = session[session.length - 1];
  const historicalPoints = history.map(([date, value]) => ({ time: dateKey(date), value }));

  return [
    {
      period: "1D",
      rangeLabel: "since market open",
      points: session,
      reference,
      ...ticks,
      formatAxis: (time) => marketTime.format(time),
      formatPoint: (time) => `30 Oct · ${marketTime.format(time)} ET`,
    },
    ...windows.map(([period, rangeLabel, start, ...intermediateTicks]) => ({
      period,
      rangeLabel,
      points: [...historicalPoints.filter(({ time }) => time >= dateKey(start)), close],
      xTicks: [start, ...intermediateTicks].map(dateKey).concat(close.time),
      formatAxis: (time: number) => (period === "1Y" || period === "MAX" ? monthYear : calendarDate).format(time),
      formatPoint: (time: number) => fullDate.format(time),
    })),
  ];
}

const dailyPercent = new Intl.NumberFormat("en-US", {
  style: "percent", signDisplay: "exceptZero", maximumFractionDigits: 1, minimumFractionDigits: 1,
});

export function formatDailyChange(openingReference: number, close: number) {
  return dailyPercent.format((close - openingReference) / openingReference);
}

// Fictitious prices per share. Lines connect the supplied observations without
// adding sampled prices. The New York session is on 30 October 2026 (EDT).
function buildOtherPositionPrices(
  history: readonly DatedPrice[],
  previousClose: number,
  intraday: readonly DatedPrice[],
  close: number,
  referenceLabel = "previous close",
) {
  const session = [["09:30", previousClose] as const, ...intraday, ["16:00", close] as const]
    .map(([time, value]) => ({ time: Date.parse(`2026-10-30T${time}:00-04:00`), value }));
  return {
    close,
    dailyChange: formatDailyChange(previousClose, close),
    series: buildPositionChartSeries(
      [...history, ["2026-10-29", previousClose]],
      session,
      { value: previousClose, label: referenceLabel },
      { xTicks: session.map(({ time }) => time) },
    ),
  };
}

const nvidiaSaleDate = "2026-10-02";
export const nvidiaSalePrice = 70;
export const nvidiaReplayStartPrice = 80;

export const nvidiaPrices = buildOtherPositionPrices([
  ["2023-10-30", 52], ["2024-10-30", 62], ["2025-10-30", 75],
  ["2026-04-30", 82], ["2026-09-30", 73], [nvidiaSaleDate, nvidiaSalePrice], ["2026-10-23", 86],
], 84.67, [["11:00", 86], ["13:00", 85.50], ["14:30", 88.20]], 90);

// The Replay adds the pre-sale quote described in the mockup and reuses the
// fictional NVIDIA observations shared with the position detail from 30 Sep.
const replayStart = dateKey("2026-09-25");
export const nvidiaReplaySeries: ChartSeries<"Replay">[] = [{
  period: "Replay",
  rangeLabel: "over the replay",
  points: [
    { time: replayStart, value: nvidiaReplayStartPrice },
    ...nvidiaPrices.series.filter(({ period }) => period === "1M").flatMap(({ points }) => points),
  ],
  xTicks: [replayStart, dateKey(nvidiaSaleDate), dateKey("2026-10-30")],
  yTicks: [90, 80, 70],
  decisionTime: dateKey(nvidiaSaleDate),
  formatAxis: (time) => calendarDate.format(time),
  formatPoint: (time) => fullDate.format(time),
}];

export const microsoftPrices = buildOtherPositionPrices([
  ["2023-10-30", 270], ["2024-10-30", 290], ["2025-10-30", 315],
  ["2026-04-30", 320], ["2026-09-30", 325], ["2026-10-23", 334],
], 331.19, [["11:00", 333], ["13:00", 332], ["14:30", 335]], 337.15);

// Tesla's fictional series is denominated in EUR throughout.
export const teslaPrices = buildOtherPositionPrices([
  ["2023-10-30", 195], ["2024-10-30", 210], ["2025-10-30", 228],
  ["2026-04-30", 220], ["2026-09-30", 238], ["2026-10-23", 248],
], 245.23, [["11:00", 244.60], ["13:00", 245], ["14:30", 242.70]], 241.80, "market open");
