/**
 * Google Finance data scraper.
 *
 * DISCLAIMER: Google Finance does not provide an official public API.
 * This implementation scrapes Google Finance HTML pages to extract P/E
 * ratio and EPS data. Key challenges:
 *
 *  1. Google Finance uses heavy JavaScript (React) for rendering — most
 *     financial metrics are NOT in the initial HTML response.
 *  2. The HTML structure changes frequently, breaking CSS selectors.
 *  3. Aggressive rate limiting / bot detection (Cloudflare, reCAPTCHA).
 *
 * Strategy:
 *  - Attempt to extract data from embedded JSON (<script> tags) in the
 *    initial HTML using regex patterns.
 *  - Fall back to Yahoo Finance data if Google scraping returns null.
 *  - Cache results aggressively (5+ minutes) to reduce request frequency.
 *  - Realistic User-Agent headers to reduce bot detection probability.
 *
 * This approach is "best effort" and data may not always be available.
 */

import axios from 'axios';
import { load } from 'cheerio';
import { cache } from './cache';

const CACHE_TTL = 300; // 5 minutes – fundamentals don't change frequently

const USER_AGENTS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
];

function randomUserAgent(): string {
  return USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];
}

export interface GoogleFinanceResult {
  ticker: string;
  peRatio: number | null;
  latestEarnings: number | null;
  source: 'google' | 'none';
  error?: string;
  scraped: boolean;
}

/**
 * Attempt to extract a float from various string representations.
 * Handles values like "23.45", "23,456", "(23.45)" (negative), "N/A".
 */
function parseFinancialValue(raw: string): number | null {
  if (!raw || raw === 'N/A' || raw === '-' || raw === '—') return null;
  const cleaned = raw.replace(/,/g, '').replace(/[₹$%]/g, '').trim();
  // Handle negative wrapped in parentheses: (23.45) → -23.45
  const negative = cleaned.startsWith('(') && cleaned.endsWith(')');
  const num = parseFloat(negative ? cleaned.slice(1, -1) : cleaned);
  return isNaN(num) ? null : negative ? -num : num;
}

/**
 * Try to extract financial data from Google Finance page.
 * Google Finance embeds structured JSON data in <script> tags.
 */
async function scrapeGoogleFinance(
  googleTicker: string
): Promise<GoogleFinanceResult> {
  const cacheKey = `google_${googleTicker}`;
  const cached = cache.get<GoogleFinanceResult>(cacheKey);
  if (cached) return cached;

  // Convert "NSE:HDFCBANK" → "HDFCBANK:NSE" for URL
  const parts = googleTicker.split(':');
  if (parts.length !== 2) {
    return {
      ticker: googleTicker,
      peRatio: null,
      latestEarnings: null,
      source: 'none',
      error: 'Invalid ticker format — expected EXCHANGE:SYMBOL',
      scraped: false,
    };
  }

  const [exchange, symbol] = parts;
  const url = `https://www.google.com/finance/quote/${symbol}:${exchange}`;

  try {
    const response = await axios.get(url, {
      headers: {
        'User-Agent': randomUserAgent(),
        Accept:
          'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        Referer: 'https://www.google.com/',
        'Cache-Control': 'no-cache',
      },
      timeout: 12000,
      maxRedirects: 3,
    });

    const html: string = response.data;
    const $ = load(html);

    let peRatio: number | null = null;
    let latestEarnings: number | null = null;

    // Strategy 1: Look for embedded JSON data in <script> tags
    $('script').each((_, el) => {
      const content = $(el).html() || '';
      // Google Finance embeds data in window.google.finance or AF_initDataCallback
      if (
        content.includes('PE_RATIO') ||
        content.includes('pe_ratio') ||
        content.includes('P/E')
      ) {
        // Extract P/E ratio using multiple patterns
        const pePatterns = [
          /"P\/E ratio"\s*,\s*"([\d.,]+)"/,
          /PE_RATIO['":\s]+([0-9.]+)/,
          /"peRatio"\s*:\s*([0-9.]+)/,
          /"P\/E"\s*:\s*"([0-9.,]+)"/,
        ];

        for (const pattern of pePatterns) {
          const match = content.match(pattern);
          if (match) {
            const val = parseFinancialValue(match[1]);
            if (val !== null) {
              peRatio = val;
              break;
            }
          }
        }
      }

      if (
        content.includes('EPS') ||
        content.includes('eps') ||
        content.includes('earnings')
      ) {
        const epsPatterns = [
          /"EPS \(TTM\)"\s*,\s*"([^"]+)"/,
          /"epsTrailingTwelveMonths"\s*:\s*([0-9.-]+)/,
          /"earnings_per_share"\s*:\s*([0-9.-]+)/,
        ];

        for (const pattern of epsPatterns) {
          const match = content.match(pattern);
          if (match) {
            const val = parseFinancialValue(match[1]);
            if (val !== null) {
              latestEarnings = val;
              break;
            }
          }
        }
      }
    });

    // Strategy 2: Parse visible table cells (works when JS renders in SSR)
    if (peRatio === null || latestEarnings === null) {
      // Google Finance uses data-attid attributes on table cells
      $('[data-attid]').each((_, el) => {
        const attid = $(el).attr('data-attid') ?? '';
        const text = $(el).text().trim();

        if (
          (attid.toLowerCase().includes('pe') ||
            attid.toLowerCase().includes('price_earnings')) &&
          peRatio === null
        ) {
          peRatio = parseFinancialValue(text);
        }

        if (
          (attid.toLowerCase().includes('eps') ||
            attid.toLowerCase().includes('earnings_per_share')) &&
          latestEarnings === null
        ) {
          latestEarnings = parseFinancialValue(text);
        }
      });
    }

    // Strategy 3: Label-based text search in divs
    if (peRatio === null || latestEarnings === null) {
      $('div').each((_, el) => {
        const label = $(el).text().trim();
        if (/^P\/E ratio$/i.test(label) && peRatio === null) {
          const valueEl = $(el).closest('tr').find('td').last();
          if (valueEl.length) {
            peRatio = parseFinancialValue(valueEl.text().trim());
          }
        }
        if (/^EPS \(TTM\)$/i.test(label) && latestEarnings === null) {
          const valueEl = $(el).closest('tr').find('td').last();
          if (valueEl.length) {
            latestEarnings = parseFinancialValue(valueEl.text().trim());
          }
        }
      });
    }

    const result: GoogleFinanceResult = {
      ticker: googleTicker,
      peRatio,
      latestEarnings,
      source: peRatio !== null || latestEarnings !== null ? 'google' : 'none',
      scraped: true,
    };

    // Cache even partial results to avoid repeated failed requests
    cache.set(cacheKey, result, CACHE_TTL);
    return result;
  } catch (error) {
    const errMsg =
      error instanceof Error ? error.message : 'HTTP request failed';
    console.error(
      `[Google Finance] Scrape failed for ${googleTicker}:`,
      errMsg
    );

    const failResult: GoogleFinanceResult = {
      ticker: googleTicker,
      peRatio: null,
      latestEarnings: null,
      source: 'none',
      error: errMsg,
      scraped: false,
    };

    // Cache failure briefly to avoid hammering failed endpoints
    cache.set(cacheKey, failResult, 60);
    return failResult;
  }
}

export { scrapeGoogleFinance };
