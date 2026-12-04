import type { ChartSeries } from "./TradeMindPriceChart";

// Fictitious portfolio values at the end of October 2026, in euro cents.
export const portfolioValueCents = 64885;
export const appleValueCents = 35830;
export const nvidiaValueCents = 16610;
export const microsoftValueCents = 12445;

export function formatEuro(cents: number) {
  return `${(cents / 100).toFixed(2).replace(".", ",")} €`;
}

export const portfolioValue = formatEuro(portfolioValueCents);
export const portfolioMonthGainCents = 1969;
const portfolioMonthStartCents = portfolioValueCents - portfolioMonthGainCents;
export const portfolioMonthGainPercent = (portfolioMonthGainCents / portfolioMonthStartCents * 100).toFixed(1);

// Fictitious October snapshots of the total portfolio, in euro cents.
const observations = [
  [1, portfolioMonthStartCents],
  [6, 62855],
  [11, 63680],
  [15, 64040],
  [20, 63585],
  [25, 64420],
  [30, portfolioValueCents],
];
const octoberDay = (day: number) => Date.UTC(2026, 9, day);
const octoberDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const octoberFullDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export const portfolioOctoberSeries: ChartSeries<"October">[] = [{
  period: "October",
  rangeLabel: "over October",
  points: observations.map(([day, value]) => ({ time: octoberDay(day), value })),
  xTicks: [1, 15, 30].map(octoberDay),
  yTicks: [62500, 63500, 64500],
  formatAxis: (time) => octoberDate.format(time),
  formatPoint: (time) => octoberFullDate.format(time),
}];

export const appleWeight = `${(appleValueCents / portfolioValueCents * 100).toFixed(1)}%`;
export const nvidiaWeight = `${(nvidiaValueCents / portfolioValueCents * 100).toFixed(1)}%`;
export const microsoftWeight = `${(microsoftValueCents / portfolioValueCents * 100).toFixed(1)}%`;
