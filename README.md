# Dynamic Portfolio Dashboard

A real-time Indian equity portfolio tracker built with **Next.js 16**, **TypeScript**, and **Tailwind CSS**. Fetches live CMP from Yahoo Finance and P/E / EPS data from Google Finance (with Yahoo as fallback).

![Dashboard Preview](https://via.placeholder.com/1200x630/020617/3b82f6?text=Dynamic+Portfolio+Dashboard)

---

## Features

| Feature | Details |
|---|---|
| 📈 **Live CMP** | Fetched every 15 seconds from Yahoo Finance (unofficial API) |
| 📊 **P/E Ratio & EPS** | From Google Finance scraping, with Yahoo fallback |
| 🗂 **Sector Grouping** | Collapsible sector rows with summary totals |
| 🟢🔴 **Gain/Loss Coloring** | Green for gains, red for losses, with percentage |
| 🔄 **Auto-Refresh** | 15-second interval with visual countdown |
| 🔃 **Sortable Table** | Click any column header to sort ascending/descending |
| 📉 **Charts** | Pie chart (allocation) + bar chart (sector gain/loss) |
| 💾 **Caching** | Server-side in-memory TTL cache (30s price, 5min fundamentals) |
| ⚡ **Performance** | `React.memo`, `useMemo`, batched API requests |
| 📱 **Responsive** | Mobile-first, works on all screen sizes |

---

## Prerequisites

- Node.js ≥ 18.x
- npm ≥ 9.x

## Setup & Installation

```bash
# 1. Clone the repository
git clone <repository-url>
cd dynamic-portfolio-dashboard

# 2. Install dependencies
npm install

# 3. Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Build for Production

```bash
npm run build
npm start
```

---

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── stock-price/route.ts        # GET /api/stock-price?symbols=...
│   │   └── stock-fundamentals/route.ts # GET /api/stock-fundamentals?...
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── Dashboard.tsx          # Root layout component
│   ├── Header.tsx             # Sticky header with refresh controls
│   ├── StatsCards.tsx         # Summary KPI cards
│   ├── PortfolioTable.tsx     # TanStack Table with sector grouping
│   ├── ErrorBanner.tsx        # Error notification
│   └── charts/
│       ├── PortfolioAllocationChart.tsx  # Donut chart (Recharts)
│       └── SectorGainLossChart.tsx       # Bar chart (Recharts)
├── data/
│   └── portfolioData.ts       # Stock definitions & sector config
├── hooks/
│   └── usePortfolioData.ts    # Data fetching hook with auto-refresh
├── lib/
│   ├── cache.ts               # In-memory TTL cache
│   ├── formatters.ts          # INR/percentage formatters
│   ├── yahooFinance.ts        # Yahoo Finance2 wrapper
│   └── googleFinance.ts       # Google Finance scraper
└── types/
    └── portfolio.ts           # TypeScript interfaces
```

---

## API Endpoints

### `GET /api/stock-price`

Fetches CMP, P/E, and EPS for one or more symbols.

**Query params:** `symbols` — comma-separated Yahoo Finance tickers (e.g. `HDFCBANK.NS,TCS.NS`)

**Response:**
```json
{
  "data": [
    { "symbol": "HDFCBANK.NS", "cmp": 1620.50, "peRatio": 18.5, "latestEarnings": 87.5, "source": "yahoo" }
  ],
  "timestamp": "2026-03-12T10:00:00.000Z",
  "cached": false
}
```

### `GET /api/stock-fundamentals`

Fetches P/E and EPS with Google Finance as primary, Yahoo as fallback.

**Query params:** `googleTicker` (e.g. `NSE:HDFCBANK`), `yahooTicker` (e.g. `HDFCBANK.NS`)

---

## Portfolio Configuration

Edit [`src/data/portfolioData.ts`](src/data/portfolioData.ts) to modify your portfolio holdings. Each stock requires:

| Field | Description | Example |
|---|---|---|
| `id` | Unique identifier | `"HDFCBANK"` |
| `particulars` | Display name | `"HDFC Bank Ltd"` |
| `yahooTicker` | Yahoo Finance symbol | `"HDFCBANK.NS"` |
| `googleTicker` | Google Finance symbol | `"NSE:HDFCBANK"` |
| `exchange` | `"NSE"` or `"BSE"` | `"NSE"` |
| `sector` | Sector name | `"Financials"` |
| `purchasePrice` | Buy price in INR | `1550` |
| `qty` | Number of shares | `50` |

---

## Technology Stack

| Category | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 4 |
| Table | TanStack React Table v8 |
| Charts | Recharts |
| Icons | Lucide React |
| Yahoo Finance | yahoo-finance2 v3 (unofficial) |
| Google Finance | Axios + Cheerio (scraping) |
| Caching | Custom in-memory TTL cache |

---

## Disclaimer

> Yahoo Finance and Google Finance do not provide official public APIs. This application uses unofficial methods (reverse-engineered APIs and HTML scraping) which may break without notice. **This is for educational/demonstration purposes only and should not be used for actual financial decisions.**

---

## License

MIT
