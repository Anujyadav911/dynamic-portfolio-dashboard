export type Exchange = 'NSE' | 'BSE';
export type DataSource = 'yahoo' | 'google' | 'mixed' | 'none';

export interface StockBase {
  id: string;
  particulars: string;
  yahooTicker: string;
  googleTicker: string;
  exchange: Exchange;
  sector: string;
  purchasePrice: number;
  qty: number;
}

export interface Stock extends StockBase {
  // Computed fields
  investment: number;      // purchasePrice × qty
  portfolioPercent: number; // (investment / totalInvestment) × 100

  // Live data (null = not yet fetched or unavailable)
  cmp: number | null;
  presentValue: number | null;   // cmp × qty
  gainLoss: number | null;       // presentValue - investment
  gainLossPercent: number | null; // (gainLoss / investment) × 100

  // Fundamentals
  peRatio: number | null;
  latestEarnings: number | null; // EPS (Earnings Per Share)

  // State
  isLoading: boolean;
  hasError: boolean;
  dataSource?: DataSource;
}

export interface SectorGroup {
  sector: string;
  stocks: Stock[];
  totalInvestment: number;
  totalPresentValue: number | null;
  totalGainLoss: number | null;
  totalGainLossPercent: number | null;
}

export interface PortfolioSummary {
  totalInvestment: number;
  totalPresentValue: number | null;
  totalGainLoss: number | null;
  totalGainLossPercent: number | null;
  lastUpdated: Date | null;
  stockCount: number;
  sectorCount: number;
}

// API response types
export interface ApiStockQuote {
  symbol: string;
  cmp: number | null;
  peRatio: number | null;
  latestEarnings: number | null;
  source: DataSource;
  error?: string;
}

export interface ApiStockPriceResponse {
  data: ApiStockQuote[];
  timestamp: string;
  cached: boolean;
}

export interface ApiStockFundamentalsResponse {
  ticker: string;
  peRatio: number | null;
  latestEarnings: number | null;
  source: DataSource;
  timestamp: string;
}

export interface ApiErrorResponse {
  error: string;
  code?: string;
}
