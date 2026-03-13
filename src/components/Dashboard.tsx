'use client';

import { usePortfolioData } from '@/hooks/usePortfolioData';
import Header from './Header';
import StatsCards from './StatsCards';
import PortfolioTable from './PortfolioTable';
import ErrorBanner from './ErrorBanner';
import PortfolioAllocationChart from './charts/PortfolioAllocationChart';
import SectorGainLossChart from './charts/SectorGainLossChart';

export default function Dashboard() {
  const {
    sectorGroups,
    summary,
    loading,
    isRefreshing,
    error,
    lastUpdated,
    nextRefreshIn,
    manualRefresh,
  } = usePortfolioData();

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* ── Sticky Header ──────────────────────────────────────────────── */}
      <Header
        lastUpdated={lastUpdated}
        isRefreshing={isRefreshing}
        nextRefreshIn={nextRefreshIn}
        onRefresh={manualRefresh}
      />

      {/* ── Main Content ───────────────────────────────────────────────── */}
      <main className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Error Banner */}
        {error && (
          <ErrorBanner message={error} onRetry={manualRefresh} />
        )}

        {/* Summary Stats */}
        <section aria-label="Portfolio Summary">
          <StatsCards summary={summary} loading={loading} />
        </section>

        {/* Charts */}
        {!loading && (
          <section
            aria-label="Portfolio Charts"
            className="grid grid-cols-1 lg:grid-cols-2 gap-4"
          >
            <PortfolioAllocationChart sectorGroups={sectorGroups} />
            <SectorGainLossChart sectorGroups={sectorGroups} />
          </section>
        )}

        {/* Portfolio Table */}
        <section aria-label="Portfolio Holdings">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-slate-200">
              Holdings
              <span className="ml-2 text-xs font-normal text-slate-500">
                {sectorGroups.reduce((sum, g) => sum + g.stocks.length, 0)} stocks
                across {sectorGroups.length} sectors
              </span>
            </h2>
            {isRefreshing && (
              <span className="flex items-center gap-1.5 text-xs text-blue-400">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                Updating prices…
              </span>
            )}
          </div>
          <PortfolioTable
            sectorGroups={sectorGroups}
            loading={loading}
          />
        </section>

        {/* Footer */}
        <footer className="pt-2 pb-6 text-center">
          <p className="text-xs text-slate-600">
            Dynamic Portfolio Dashboard · Built with Next.js, React &amp; Tailwind
            CSS
          </p>
          <p className="text-xs text-slate-700 mt-1">
            Data via Yahoo Finance (unofficial) &amp; Google Finance scraping ·
            Not for financial advice
          </p>
        </footer>
      </main>
    </div>
  );
}
