import { buildPositionChartSeries, formatDailyChange } from "./tradeMindPositionChartData";

// Fictitious observations in USD per share. All windows end at the same close.
// Historical observations are sparse snapshots, not a series of daily quotes.
// MAX starts at the first fictitious observation available in the demo.
const close = { time: Date.parse("2026-10-30T16:00:00-04:00"), value: 216.10 };
const previousClose = { date: "2026-10-29", value: 211.66 };
export const appleDailyChange = formatDailyChange(previousClose.value, close.value);
const sessionOpen = Date.parse("2026-10-30T09:30:00-04:00");
const session = [
  204.70, 205.82, 207.77, 208.04, 206.08, 207.89, 209.53, 211.42, 212.06,
  211.66, 214.11, 213.35, 211.48, 212.88, 215.04, 213.96, 215.74, 215.02,
  215.89, 215.44, 215.83, 215.64, 215.81, 215.92, 215.86, 215.99, close.value,
].map((value, index) => ({ time: sessionOpen + index * 15 * 60_000, value }));

const history: [string, number][] = [
  ["2023-10-30", 165.10], ["2024-01-31", 179.42], ["2024-04-30", 171.14],
  ["2024-07-31", 200.65], ["2024-10-31", 206.56], ["2025-01-31", 220.87],
  ["2025-04-30", 202.43], ["2025-07-31", 213.60], ["2025-10-30", 225.20],
  ["2025-12-31", 227.08], ["2026-02-27", 208.35], ["2026-03-31", 199.08],
  ["2026-04-30", 193.40], ["2026-05-29", 201.16], ["2026-06-30", 198.52],
  ["2026-07-31", 210.74], ["2026-08-31", 214.80], ["2026-09-30", 207.20],
  ["2026-10-05", 205.40], ["2026-10-09", 211.36], ["2026-10-14", 209.11],
  ["2026-10-19", 215.09], ["2026-10-23", 218.50], ["2026-10-26", 217.36],
  ["2026-10-27", 219.18], ["2026-10-28", 215.42], [previousClose.date, previousClose.value],
];

export const appleChartSeries = buildPositionChartSeries(
  history,
  session,
  { value: previousClose.value, label: "previous close" },
  {
    yTicks: [204, 208, 212, 216],
    xTicks: [session[0].time, session[9].time, session[17].time, close.time],
  },
);
