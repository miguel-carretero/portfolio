import { buildPositionChartSeries } from "./tradeMindPositionChartData";

export const behaviorScore = 78;
const scoreScale = [0, 25, 50, 75, 100];
// Fictional observations only. The six-month window starts on 30 April.
const history = [
  ["2023-10-30", 35], ["2024-10-30", 39], ["2025-10-30", 42],
  ["2026-04-30", 44], ["2026-05-31", 45], ["2026-06-30", 50],
  ["2026-07-31", 55], ["2026-08-31", 61], ["2026-09-30", 67],
  ["2026-10-15", 69], ["2026-10-23", 71], ["2026-10-27", 74], ["2026-10-29", 77],
] as const;
// Intraday points illustrate exploration in New York time on 30 October.
const session = ([
  ["09:30", 77], ["12:00", 77], ["14:00", 78], ["16:00", behaviorScore],
] as const).map(([time, value]) => ({ time: Date.parse(`2026-10-30T${time}:00-04:00`), value }));
const month = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });
const monthTicks = [5, 6, 7, 8, 9].map((monthNumber) => Date.UTC(2026, monthNumber, 0, 20))
  .concat(session[session.length - 1].time);

export const behaviorScoreSeries = buildPositionChartSeries(
  history, session, { value: session[0].value, label: "first observation" },
  { xTicks: session.map(({ time }) => time) },
).map((series) => ({
  ...series,
  yTicks: scoreScale,
  ...(series.period === "6M" && {
    xTicks: monthTicks,
    formatAxis: (time: number) => month.format(time).replace("Sept", "Sep"),
  }),
  ...(series.period === "1D" && { rangeLabel: "since first observation" }),
}));
