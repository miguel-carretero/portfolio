import { createContext } from "react";
import type { scrollAnchor } from "./tradeMindScrollAnchor";
import type { PositionChartPeriod } from "./tradeMindPositionChartData";

export type TradeMindView = "Dashboard" | "Portfolio" | "Insights" | "Watchlist" | "Profile";
export type PositionSymbol = "AAPL" | "NVDA" | "MSFT" | "TSLA";
export type PositionOrigin = {
  entry: string;
  anchor: ReturnType<typeof scrollAnchor>;
  top: number;
  width: number;
};

export const TradeMindViewContext = createContext<{
  view: TradeMindView;
  setView: (view: TradeMindView) => void;
  chartPeriods: Partial<Record<PositionSymbol, PositionChartPeriod>>;
  setChartPeriod: (symbol: PositionSymbol, period: PositionChartPeriod) => void;
  scorePeriod: PositionChartPeriod;
  setScorePeriod: (period: PositionChartPeriod) => void;
  portfolioCounter: number;
  profileCounter: number;
  profileComplete: boolean;
  dashboardCounter: number;
  dashboardComplete: boolean;
  startDashboardCounter: () => void;
  position: PositionSymbol | null;
  positionReturn: PositionOrigin | null;
  openPosition: (symbol: PositionSymbol, origin: PositionOrigin) => void;
  closePosition: () => void;
  appleWatched: boolean;
  toggleAppleWatched: () => void;
  nvidiaWatched: boolean;
  toggleNvidiaWatched: () => void;
  microsoftWatched: boolean;
  toggleMicrosoftWatched: () => void;
  teslaWatched: boolean;
  toggleTeslaWatched: () => void;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  notificationsOpen: boolean;
  notificationsUnread: boolean;
  setNotificationsOpen: (open: boolean) => void;
}>({
  view: "Dashboard",
  setView: () => {},
  chartPeriods: {},
  setChartPeriod: () => {},
  scorePeriod: "6M",
  setScorePeriod: () => {},
  portfolioCounter: 0,
  profileCounter: 0,
  profileComplete: false,
  dashboardCounter: 0,
  dashboardComplete: false,
  startDashboardCounter: () => {},
  position: null,
  positionReturn: null,
  openPosition: () => {},
  closePosition: () => {},
  appleWatched: false,
  toggleAppleWatched: () => {},
  nvidiaWatched: true,
  toggleNvidiaWatched: () => {},
  microsoftWatched: true,
  toggleMicrosoftWatched: () => {},
  teslaWatched: true,
  toggleTeslaWatched: () => {},
  menuOpen: false,
  setMenuOpen: () => {},
  notificationsOpen: false,
  notificationsUnread: true,
  setNotificationsOpen: () => {},
});
