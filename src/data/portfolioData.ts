import { StockBase } from '@/types/portfolio';

/**
 * Sample Indian equity portfolio across 6 sectors.
 * Tickers use Yahoo Finance format (*.NS for NSE, *.BO for BSE).
 * googleTicker uses Google Finance format (EXCHANGE:SYMBOL).
 */
export const PORTFOLIO_STOCKS: StockBase[] = [
  // ── FINANCIALS ─────────────────────────────────────────────────────────
  {
    id: 'HDFCBANK',
    particulars: 'HDFC Bank Ltd',
    yahooTicker: 'HDFCBANK.NS',
    googleTicker: 'NSE:HDFCBANK',
    exchange: 'NSE',
    sector: 'Financials',
    purchasePrice: 1550,
    qty: 50,
  },
  {
    id: 'ICICIBANK',
    particulars: 'ICICI Bank Ltd',
    yahooTicker: 'ICICIBANK.NS',
    googleTicker: 'NSE:ICICIBANK',
    exchange: 'NSE',
    sector: 'Financials',
    purchasePrice: 950,
    qty: 75,
  },
  {
    id: 'BAJFINANCE',
    particulars: 'Bajaj Finance Ltd',
    yahooTicker: 'BAJFINANCE.NS',
    googleTicker: 'NSE:BAJFINANCE',
    exchange: 'NSE',
    sector: 'Financials',
    purchasePrice: 6800,
    qty: 10,
  },

  // ── TECHNOLOGY (IT) ────────────────────────────────────────────────────
  {
    id: 'TCS',
    particulars: 'Tata Consultancy Services',
    yahooTicker: 'TCS.NS',
    googleTicker: 'NSE:TCS',
    exchange: 'NSE',
    sector: 'Technology',
    purchasePrice: 3800,
    qty: 20,
  },
  {
    id: 'INFY',
    particulars: 'Infosys Ltd',
    yahooTicker: 'INFY.NS',
    googleTicker: 'NSE:INFY',
    exchange: 'NSE',
    sector: 'Technology',
    purchasePrice: 1650,
    qty: 40,
  },
  {
    id: 'HCLTECH',
    particulars: 'HCL Technologies Ltd',
    yahooTicker: 'HCLTECH.NS',
    googleTicker: 'NSE:HCLTECH',
    exchange: 'NSE',
    sector: 'Technology',
    purchasePrice: 1400,
    qty: 35,
  },

  // ── ENERGY ─────────────────────────────────────────────────────────────
  {
    id: 'RELIANCE',
    particulars: 'Reliance Industries Ltd',
    yahooTicker: 'RELIANCE.NS',
    googleTicker: 'NSE:RELIANCE',
    exchange: 'NSE',
    sector: 'Energy',
    purchasePrice: 2450,
    qty: 30,
  },
  {
    id: 'NTPC',
    particulars: 'NTPC Ltd',
    yahooTicker: 'NTPC.NS',
    googleTicker: 'NSE:NTPC',
    exchange: 'NSE',
    sector: 'Energy',
    purchasePrice: 310,
    qty: 100,
  },

  // ── CONSUMER GOODS (FMCG) ──────────────────────────────────────────────
  {
    id: 'HINDUNILVR',
    particulars: 'Hindustan Unilever Ltd',
    yahooTicker: 'HINDUNILVR.NS',
    googleTicker: 'NSE:HINDUNILVR',
    exchange: 'NSE',
    sector: 'Consumer Goods',
    purchasePrice: 2400,
    qty: 25,
  },
  {
    id: 'ITC',
    particulars: 'ITC Ltd',
    yahooTicker: 'ITC.NS',
    googleTicker: 'NSE:ITC',
    exchange: 'NSE',
    sector: 'Consumer Goods',
    purchasePrice: 430,
    qty: 150,
  },

  // ── PHARMA & HEALTHCARE ────────────────────────────────────────────────
  {
    id: 'SUNPHARMA',
    particulars: 'Sun Pharmaceutical Industries',
    yahooTicker: 'SUNPHARMA.NS',
    googleTicker: 'NSE:SUNPHARMA',
    exchange: 'NSE',
    sector: 'Pharma & Healthcare',
    purchasePrice: 1580,
    qty: 30,
  },
  {
    id: 'DRREDDY',
    particulars: "Dr. Reddy's Laboratories",
    yahooTicker: 'DRREDDY.NS',
    googleTicker: 'NSE:DRREDDY',
    exchange: 'NSE',
    sector: 'Pharma & Healthcare',
    purchasePrice: 5400,
    qty: 8,
  },

  // ── AUTOMOBILE ─────────────────────────────────────────────────────────
  {
    id: 'MARUTI',
    particulars: 'Maruti Suzuki India Ltd',
    yahooTicker: 'MARUTI.NS',
    googleTicker: 'NSE:MARUTI',
    exchange: 'NSE',
    sector: 'Automobile',
    purchasePrice: 10500,
    qty: 5,
  },
  {
    id: 'MAHINDRA',
    particulars: 'Mahindra & Mahindra Ltd',
    yahooTicker: 'M&M.NS',
    googleTicker: 'NSE:M_M',
    exchange: 'NSE',
    sector: 'Automobile',
    purchasePrice: 2100,
    qty: 30,
  },
];

/** Ordered list of sectors for consistent display */
export const SECTOR_ORDER: string[] = [
  'Financials',
  'Technology',
  'Energy',
  'Consumer Goods',
  'Pharma & Healthcare',
  'Automobile',
];

/** Sector color palette for charts */
export const SECTOR_COLORS: Record<string, string> = {
  Financials: '#3b82f6',
  Technology: '#8b5cf6',
  Energy: '#f59e0b',
  'Consumer Goods': '#10b981',
  'Pharma & Healthcare': '#ec4899',
  Automobile: '#06b6d4',
};
