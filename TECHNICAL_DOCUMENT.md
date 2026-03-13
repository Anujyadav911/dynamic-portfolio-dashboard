# Technical Document: Dynamic Portfolio Dashboard

## Key Challenges & Solutions

---

### 1. Unofficial / No-Public-API Problem

#### Challenge
Neither Yahoo Finance nor Google Finance offer a publicly documented, free, production-grade API. Yahoo deprecated its official Finance API in 2017. Google Finance was never open.

#### Solution

**Yahoo Finance:** Used the `yahoo-finance2` npm library (v3), which reverse-engineers Yahoo's internal Spark API endpoints. This is a widely-used community library with TypeScript support. Key considerations:
- The library returns typed `QuoteBase` objects with `regularMarketPrice`, `trailingPE`, `epsTrailingTwelveMonths`
- Wrapped in a singleton class instance: `new YahooFinanceClass({ validation: { logErrors: false }, suppressNotices: ['yahooSurvey'] })`
- All fetch logic is server-side only (Next.js API Routes) to protect against CORS issues

**Google Finance:** Implemented a multi-strategy HTML scraper using `axios` (HTTP) + `cheerio` (HTML parsing):
1. Scan embedded `<script>` tags for JSON data patterns (Google embeds partial data on SSR)
2. Parse `[data-attid]` elements
3. Fall back to label-based text search in `<div>` elements

**Fallback Chain:** Google → Yahoo → Stale Cache → `null`

---

### 2. Rate Limiting & API Abuse Prevention

#### Challenge
Both Yahoo's endpoints and Google's HTML pages implement rate limiting. Hammering them with 14+ concurrent requests per 15-second refresh cycle would trigger blocks.

#### Solution
Implemented a layered caching and batching system:

```
Request → Check Cache → Return cached → (cache miss)
  → Batch fetch (5 symbols/batch, 250ms between batches)
  → Store in TTL cache (30s for price, 300s for fundamentals)
  → Return fresh data
```

**Cache implementation** ([`src/lib/cache.ts`](src/lib/cache.ts)):
- Module-level singleton `InMemoryCache` persists across API route calls within the same Node.js process
- Separate TTLs for volatile data (CMP: 30s) vs. stable data (P/E, EPS: 5min)
- LRU-style eviction when capacity (1000 entries) is exceeded
- `prune()` method removes expired entries on demand

**Batching** ([`src/lib/yahooFinance.ts`](src/lib/yahooFinance.ts)):
- Maximum 5 symbols per batch
- 250ms delay between batches
- `Promise.allSettled()` ensures one failure doesn't block the entire batch

---

### 3. Data Accuracy & Stale Data Handling

#### Challenge
Scraped and unofficial API data can be stale, missing, or malformed. For a financial dashboard this is critical.

#### Solution
- **Stale-while-revalidate pattern:** If a live fetch fails, return previously cached values rather than `null`. This prevents "N/A" flicker during temporary outages.
- **Null-safe display:** All computed fields (`presentValue`, `gainLoss`, etc.) are `number | null`. Components show loading spinners (`Loader2`) or warning icons (`AlertTriangle`) when data is absent.
- **Error banner:** A dismissible `ErrorBanner` component notifies users of API failures while displaying the last-known data.
- **Disclaimer footer:** Visible disclaimer on both the table and API responses that data is unofficial and "not for financial advice."

---

### 4. Asynchronous Operations

#### Challenge
14 stocks × 2 API calls each = 28 potential network requests per refresh cycle. Must handle these efficiently and in parallel without UI freezes.

#### Solution
- **Client-side hook** (`usePortfolioData.ts`): All data fetching is abstracted into a custom React hook.
- **Non-blocking refresh:** `isFetchingRef` prevents concurrent fetches. Refresh cycles are skipped if the previous one is still running.
- **`Promise.allSettled()`:** Used for batch processing so individual failures don't propagate.
- **Optimistic UI:** Stocks retain their previous CMP/present value between refreshes. The `isRefreshing` flag shows a pulsing indicator.
- **`async/await` throughout:** Clean, readable async code in all server-side functions.

---

### 5. Performance Optimization

#### Challenge
A table with 14 rows, each with 12 columns, sector grouping logic, and two charts re-rendering every 15 seconds is expensive.

#### Solution
| Technique | Application |
|---|---|
| `React.memo` | `StatsCards` component — only re-renders when `summary` changes |
| `useMemo` | `sectorGroups` and `summary` in `usePortfolioData` |
| `useMemo` | `sortedStockMap` in `PortfolioTable` |
| Column definitions outside component | `COLUMNS` array defined at module level (not re-created per render) |
| Separate cache TTLs | Price fetched every 30s, fundamentals every 5min |
| `setInterval` + cleanup | Intervals properly cleaned up in `useEffect` return |
| Server-side caching | API routes cache responses before hitting Yahoo/Google |

---

### 6. Security

#### Challenge
API keys, scraping logic, and Node.js dependencies must not be exposed to the client.

#### Solution
- All data fetching (`yahoo-finance2`, `axios`, `cheerio`) runs exclusively in Next.js API Routes (server-side). These packages are listed in `serverExternalPackages` in `next.config.ts`.
- No API keys are used or stored in this implementation (public endpoints).
- If API keys were required (e.g., for a paid data provider), they would be stored in `.env.local` and accessed via `process.env` only in server components/routes.

---

### 7. Google Finance Scraping Fragility

#### Challenge
Google Finance is a React SPA. Most financial metrics (P/E, EPS) are loaded client-side via XHR after the initial HTML response. Server-side HTML scraping frequently returns no data.

#### Solution
Three-tier extraction strategy:
1. **Embedded JSON in `<script>` tags** — Google pre-populates some structured data in the initial HTML for SEO.
2. **`data-attid` attributes** — Google Finance uses these on table cells in server-rendered markup.
3. **Label-based fallback** — Text search for "P/E ratio" and "EPS (TTM)" labels.

When all three fail (most common case in production):
- **Yahoo Finance fallback** — `trailingPE` and `epsTrailingTwelveMonths` are available from Yahoo for most NSE/BSE symbols.
- Source is labeled as `"yahoo"` or `"mixed"` accordingly in API responses.

**Note:** A production-grade solution would use a headless browser (Playwright/Puppeteer) or a paid data provider (Quandl, Alpha Vantage, NSE official APIs) to reliably source fundamentals.

---

### 8. Real-Time Updates Architecture

```
usePortfolioData hook
  ├── Initial fetch on mount (loading = true)
  ├── setInterval(fetchData, 15000) → auto-refresh
  ├── Countdown timer (counts down from 15 to 0)
  └── manualRefresh() → resets interval + fetches immediately

fetchData()
  ├── GET /api/stock-price?symbols=...
  │   ├── Cache hit? → return cached
  │   └── Cache miss → yahoo-finance2 → cache → return
  └── mergeQuotes(prevStocks, quotes) → setStocks()
```

---

## Deployment Notes

For Vercel deployment:
- All API Routes work as Vercel Serverless Functions.
- The in-memory cache resets per cold start — consider Redis (Upstash) for persistent caching across serverless invocations.
- Add `NEXT_TELEMETRY_DISABLED=1` to environment variables to disable Next.js telemetry.
- For BSE stocks, use `.BO` suffix instead of `.NS` in `yahooTicker`.
