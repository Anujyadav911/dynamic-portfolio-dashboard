/**
 * Yahoo Finance data fetcher using the unofficial yahoo-finance2 v3 library.
 *
 * DISCLAIMER: Yahoo Finance does not provide an official public API.
 * This implementation uses the yahoo-finance2 npm package which reverse-
 * engineers Yahoo's internal endpoints. These may break if Yahoo changes
 * their API. Caching and batching are applied to reduce rate-limiting risk.
 *
 * Data fetched per symbol:
 *  - CMP: regularMarketPrice
 *  - P/E Ratio: trailingPE
 *  - EPS (TTM): epsTrailingTwelveMonths
 */

import YahooFinanceClass from 'yahoo-finance2';
import { cache } from './cache';
import { ApiStockQuote } from '@/types/portfolio';

// Singleton instance with validation logs and survey notices suppressed
const yf = new YahooFinanceClass({
  validation: { logErrors: false },
  suppressNotices: ['yahooSurvey'],
});

// Cache TTLs
const PRICE_TTL = 30;         // seconds – live price
const FUNDAMENTALS_TTL = 300; // seconds – P/E and EPS change slowly

// Batching config
const BATCH_SIZE = 5;
const BATCH_DELAY_MS = 250;

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

export interface YahooQuoteResult {
  symbol: string;
  cmp: number | null;
  peRatio: number | null;
  latestEarnings: number | null;
  currency?: string;
  companyName?: string;
  error?: string;
}

/**
 * Fetch a single stock quote from Yahoo Finance with caching.
 */
export async function fetchYahooQuote(symbol: string): Promise<YahooQuoteResult> {
  const priceKey = `yf_price_${symbol}`;
  const fundKey = `yf_fund_${symbol}`;

  const cachedPrice = cache.get<{ cmp: number }>(priceKey);
  const cachedFund = cache.get<{ peRatio: number | null; latestEarnings: number | null }>(fundKey);

  if (cachedPrice && cachedFund) {
    return {
      symbol,
      cmp: cachedPrice.cmp,
      peRatio: cachedFund.peRatio,
      latestEarnings: cachedFund.latestEarnings,
    };
  }

  try {
    const quote = await yf.quote(symbol);

    // quote can be undefined if the symbol is not found or invalid
    if (!quote || typeof quote !== 'object') {
      throw new Error(`No data returned for symbol: ${symbol}`);
    }

    const cmp = quote.regularMarketPrice ?? null;
    const peRatio = quote.trailingPE ?? null;
    const latestEarnings = quote.epsTrailingTwelveMonths ?? null;

    if (cmp !== null) {
      cache.set(priceKey, { cmp }, PRICE_TTL);
    }
    cache.set(fundKey, { peRatio, latestEarnings }, FUNDAMENTALS_TTL);

    return {
      symbol,
      cmp,
      peRatio,
      latestEarnings,
      currency: quote.currency ?? 'INR',
      companyName: quote.shortName ?? symbol,
    };
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : 'Unknown error';
    console.error(`[Yahoo Finance] Error for ${symbol}:`, errMsg);

    return {
      symbol,
      cmp: cachedPrice?.cmp ?? null,
      peRatio: cachedFund?.peRatio ?? null,
      latestEarnings: cachedFund?.latestEarnings ?? null,
      error: errMsg,
    };
  }
}

/**
 * Fetch quotes for multiple symbols with batching to avoid rate limits.
 */
export async function fetchMultipleYahooQuotes(symbols: string[]): Promise<ApiStockQuote[]> {
  const results: ApiStockQuote[] = [];

  for (let i = 0; i < symbols.length; i += BATCH_SIZE) {
    const batch = symbols.slice(i, i + BATCH_SIZE);

    const settled = await Promise.allSettled(batch.map((s) => fetchYahooQuote(s)));

    for (let j = 0; j < settled.length; j++) {
      const r = settled[j];
      if (r.status === 'fulfilled') {
        results.push({
          symbol: r.value.symbol,
          cmp: r.value.cmp,
          peRatio: r.value.peRatio,
          latestEarnings: r.value.latestEarnings,
          source: r.value.error ? 'none' : 'yahoo',
          error: r.value.error,
        });
      } else {
        results.push({
          symbol: batch[j],
          cmp: null,
          peRatio: null,
          latestEarnings: null,
          source: 'none',
          error: String(r.reason),
        });
      }
    }

    if (i + BATCH_SIZE < symbols.length) {
      await sleep(BATCH_DELAY_MS);
    }
  }

  return results;
}
