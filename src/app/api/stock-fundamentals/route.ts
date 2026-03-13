/**
 * GET /api/stock-fundamentals
 *
 * Fetches P/E ratio and latest EPS for a single stock.
 * Primary source: Google Finance (scraping)
 * Fallback source: Yahoo Finance (via yahoo-finance2)
 *
 * Query params:
 *   googleTicker  — Google Finance format, e.g. "NSE:HDFCBANK"
 *   yahooTicker   — Yahoo Finance format, e.g. "HDFCBANK.NS" (used as fallback)
 *
 * Response:
 *   { ticker, peRatio, latestEarnings, source, timestamp }
 */

import { NextRequest, NextResponse } from 'next/server';
import { scrapeGoogleFinance } from '@/lib/googleFinance';
import { fetchYahooQuote } from '@/lib/yahooFinance';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const googleTicker = searchParams.get('googleTicker');
  const yahooTicker = searchParams.get('yahooTicker');

  if (!googleTicker && !yahooTicker) {
    return NextResponse.json(
      { error: 'At least one of "googleTicker" or "yahooTicker" is required.' },
      { status: 400 }
    );
  }

  let peRatio: number | null = null;
  let latestEarnings: number | null = null;
  let source: string = 'none';
  const errors: string[] = [];

  // ── Step 1: Try Google Finance ──────────────────────────────────────────
  if (googleTicker) {
    try {
      const googleData = await scrapeGoogleFinance(googleTicker);

      if (googleData.peRatio !== null || googleData.latestEarnings !== null) {
        peRatio = googleData.peRatio;
        latestEarnings = googleData.latestEarnings;
        source = 'google';
      } else if (googleData.error) {
        errors.push(`Google: ${googleData.error}`);
      }
    } catch (err) {
      errors.push(`Google: ${err instanceof Error ? err.message : 'Unknown'}`);
    }
  }

  // ── Step 2: Fill gaps with Yahoo Finance ────────────────────────────────
  if ((peRatio === null || latestEarnings === null) && yahooTicker) {
    try {
      const yahooData = await fetchYahooQuote(yahooTicker);

      if (peRatio === null && yahooData.peRatio !== null) {
        peRatio = yahooData.peRatio;
        source = source === 'google' ? 'mixed' : 'yahoo';
      }
      if (latestEarnings === null && yahooData.latestEarnings !== null) {
        latestEarnings = yahooData.latestEarnings;
        source = source === 'google' ? 'mixed' : 'yahoo';
      }

      if (yahooData.error) {
        errors.push(`Yahoo: ${yahooData.error}`);
      }
    } catch (err) {
      errors.push(`Yahoo: ${err instanceof Error ? err.message : 'Unknown'}`);
    }
  }

  return NextResponse.json(
    {
      ticker: googleTicker ?? yahooTicker,
      peRatio,
      latestEarnings,
      source,
      timestamp: new Date().toISOString(),
      ...(errors.length > 0 && { warnings: errors }),
      disclaimer:
        'P/E and EPS data sourced via Google Finance scraping with Yahoo Finance fallback. May not reflect real-time values.',
    },
    { status: 200 }
  );
}
