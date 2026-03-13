/**
 * GET /api/stock-price
 *
 * Fetches current market prices and fundamental data from Yahoo Finance.
 *
 * Query params:
 *   symbols — comma-separated Yahoo Finance tickers, e.g. "HDFCBANK.NS,TCS.NS"
 *
 * Response:
 *   { data: ApiStockQuote[], timestamp: string, cached: boolean }
 */

import { NextRequest, NextResponse } from 'next/server';
import { fetchMultipleYahooQuotes } from '@/lib/yahooFinance';

// Force dynamic rendering (disable Next.js static cache for real-time data)
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const MAX_SYMBOLS = 30;

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const symbolsParam = searchParams.get('symbols');

  if (!symbolsParam) {
    return NextResponse.json(
      { error: 'Query parameter "symbols" is required.' },
      { status: 400 }
    );
  }

  const symbols = symbolsParam
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  if (symbols.length === 0) {
    return NextResponse.json(
      { error: 'No valid symbols provided.' },
      { status: 400 }
    );
  }

  if (symbols.length > MAX_SYMBOLS) {
    return NextResponse.json(
      { error: `Maximum ${MAX_SYMBOLS} symbols per request.` },
      { status: 400 }
    );
  }

  try {
    const quotes = await fetchMultipleYahooQuotes(symbols);

    return NextResponse.json(
      {
        data: quotes,
        timestamp: new Date().toISOString(),
        cached: false,
        disclaimer:
          'Data sourced via unofficial Yahoo Finance API (yahoo-finance2). Not for production financial decisions.',
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store', // Prevent CDN caching for live data
        },
      }
    );
  } catch (error) {
    const errMsg =
      error instanceof Error ? error.message : 'Internal server error';
    console.error('[API /stock-price] Unhandled error:', errMsg);

    return NextResponse.json(
      { error: 'Failed to fetch stock prices. Please try again.' },
      { status: 500 }
    );
  }
}
