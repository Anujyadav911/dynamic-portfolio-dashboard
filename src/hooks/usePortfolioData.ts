'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  Stock,
  SectorGroup,
  PortfolioSummary,
  ApiStockQuote,
} from '@/types/portfolio';
import { PORTFOLIO_STOCKS, SECTOR_ORDER } from '@/data/portfolioData';

const REFRESH_INTERVAL_MS = 15_000; // 15 seconds

/** Compute initial stock list from static portfolio data */
function buildInitialStocks(): Stock[] {
  const totalInvestment = PORTFOLIO_STOCKS.reduce(
    (sum, s) => sum + s.purchasePrice * s.qty,
    0
  );
  return PORTFOLIO_STOCKS.map((s) => ({
    ...s,
    investment: s.purchasePrice * s.qty,
    portfolioPercent: ((s.purchasePrice * s.qty) / totalInvestment) * 100,
    cmp: null,
    presentValue: null,
    gainLoss: null,
    gainLossPercent: null,
    peRatio: null,
    latestEarnings: null,
    isLoading: true,
    hasError: false,
  }));
}

/** Merge live API quotes into existing stock state */
function mergeQuotes(prev: Stock[], quotes: ApiStockQuote[]): Stock[] {
  return prev.map((stock) => {
    const quote = quotes.find((q) => q.symbol === stock.yahooTicker);
    if (!quote) return { ...stock, isLoading: false };

    const cmp = quote.cmp ?? stock.cmp; // keep stale value on null
    const presentValue = cmp !== null ? cmp * stock.qty : stock.presentValue;
    const gainLoss =
      presentValue !== null ? presentValue - stock.investment : stock.gainLoss;
    const gainLossPercent =
      gainLoss !== null ? (gainLoss / stock.investment) * 100 : null;

    return {
      ...stock,
      cmp,
      presentValue,
      gainLoss,
      gainLossPercent,
      peRatio: quote.peRatio ?? stock.peRatio,
      latestEarnings: quote.latestEarnings ?? stock.latestEarnings,
      isLoading: false,
      hasError: !!quote.error && cmp === null,
      dataSource: quote.source,
    };
  });
}

export interface UsePortfolioDataReturn {
  stocks: Stock[];
  sectorGroups: SectorGroup[];
  summary: PortfolioSummary;
  loading: boolean;
  isRefreshing: boolean;
  error: string | null;
  lastUpdated: Date | null;
  nextRefreshIn: number; // seconds until next refresh
  manualRefresh: () => void;
}

export function usePortfolioData(): UsePortfolioDataReturn {
  const [stocks, setStocks] = useState<Stock[]>(buildInitialStocks);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [countdown, setCountdown] = useState(REFRESH_INTERVAL_MS / 1000);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isFetchingRef = useRef(false);

  const fetchData = useCallback(async (isInitial = false) => {
    if (isFetchingRef.current) return; // Prevent concurrent fetches
    isFetchingRef.current = true;

    if (!isInitial) setIsRefreshing(true);

    try {
      const symbols = PORTFOLIO_STOCKS.map((s) => s.yahooTicker).join(',');
      const response = await fetch(`/api/stock-price?symbols=${symbols}`, {
        cache: 'no-store',
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({ error: 'API error' }));
        throw new Error(err.error ?? `HTTP ${response.status}`);
      }

      const json = await response.json();
      const quotes: ApiStockQuote[] = json.data ?? [];

      setStocks((prev) => mergeQuotes(prev, quotes));
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to fetch stock data';
      setError(msg);
      // Don't clear existing data — show stale data with error banner
    } finally {
      if (isInitial) setLoading(false);
      setIsRefreshing(false);
      isFetchingRef.current = false;
    }
  }, []);

  // Initial fetch
  useEffect(() => {
    fetchData(true);
  }, [fetchData]);

  // Auto-refresh interval
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      fetchData(false);
      setCountdown(REFRESH_INTERVAL_MS / 1000);
    }, REFRESH_INTERVAL_MS);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchData]);

  // Countdown timer (updates every second)
  useEffect(() => {
    setCountdown(REFRESH_INTERVAL_MS / 1000);

    countdownRef.current = setInterval(() => {
      setCountdown((prev) => (prev <= 1 ? REFRESH_INTERVAL_MS / 1000 : prev - 1));
    }, 1000);

    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, [lastUpdated]);

  /** Trigger an immediate manual refresh and reset the interval */
  const manualRefresh = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    fetchData(false);
    setCountdown(REFRESH_INTERVAL_MS / 1000);

    intervalRef.current = setInterval(() => {
      fetchData(false);
      setCountdown(REFRESH_INTERVAL_MS / 1000);
    }, REFRESH_INTERVAL_MS);
  }, [fetchData]);

  // Compute sector groups (memoized)
  const sectorGroups: SectorGroup[] = useMemo(() => {
    const grouped: Record<string, SectorGroup> = {};

    for (const stock of stocks) {
      if (!grouped[stock.sector]) {
        grouped[stock.sector] = {
          sector: stock.sector,
          stocks: [],
          totalInvestment: 0,
          totalPresentValue: null,
          totalGainLoss: null,
          totalGainLossPercent: null,
        };
      }

      const g = grouped[stock.sector];
      g.stocks.push(stock);
      g.totalInvestment += stock.investment;

      if (stock.presentValue !== null) {
        g.totalPresentValue = (g.totalPresentValue ?? 0) + stock.presentValue;
      }
      if (stock.gainLoss !== null) {
        g.totalGainLoss = (g.totalGainLoss ?? 0) + stock.gainLoss;
      }
    }

    // Compute percentage for each sector
    for (const g of Object.values(grouped)) {
      if (g.totalGainLoss !== null && g.totalInvestment > 0) {
        g.totalGainLossPercent = (g.totalGainLoss / g.totalInvestment) * 100;
      }
    }

    // Return sorted by SECTOR_ORDER
    return SECTOR_ORDER.filter((s) => grouped[s])
      .map((s) => grouped[s])
      .concat(
        Object.values(grouped).filter((g) => !SECTOR_ORDER.includes(g.sector))
      );
  }, [stocks]);

  // Compute portfolio summary (memoized)
  const summary: PortfolioSummary = useMemo(() => {
    const totalInvestment = stocks.reduce((sum, s) => sum + s.investment, 0);
    const stocksWithPV = stocks.filter((s) => s.presentValue !== null);
    const totalPresentValue =
      stocksWithPV.length > 0
        ? stocks.reduce((sum, s) => sum + (s.presentValue ?? 0), 0)
        : null;
    const totalGainLoss =
      totalPresentValue !== null
        ? totalPresentValue - totalInvestment
        : null;
    const totalGainLossPercent =
      totalGainLoss !== null && totalInvestment > 0
        ? (totalGainLoss / totalInvestment) * 100
        : null;

    return {
      totalInvestment,
      totalPresentValue,
      totalGainLoss,
      totalGainLossPercent,
      lastUpdated,
      stockCount: stocks.length,
      sectorCount: sectorGroups.length,
    };
  }, [stocks, sectorGroups.length, lastUpdated]);

  return {
    stocks,
    sectorGroups,
    summary,
    loading,
    isRefreshing,
    error,
    lastUpdated,
    nextRefreshIn: countdown,
    manualRefresh,
  };
}
