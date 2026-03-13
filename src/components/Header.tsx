'use client';

import { RefreshCw, TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { isMarketOpen, formatDateTime } from '@/lib/formatters';

interface HeaderProps {
  lastUpdated: Date | null;
  isRefreshing: boolean;
  nextRefreshIn: number;
  onRefresh: () => void;
}

export default function Header({
  lastUpdated,
  isRefreshing,
  nextRefreshIn,
  onRefresh,
}: HeaderProps) {
  const marketOpen = isMarketOpen();

  return (
    <header className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b border-slate-700 sticky top-0 z-50 shadow-xl">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo & Title */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg font-bold text-white leading-tight truncate">
                Portfolio Dashboard
              </h1>
              <p className="text-xs text-slate-400 truncate hidden sm:block">
                Indian Equity Portfolio · NSE / BSE
              </p>
            </div>
          </div>

          {/* Centre — Market Status */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800 border border-slate-700">
            <span
              className={`w-2 h-2 rounded-full animate-pulse ${
                marketOpen ? 'bg-emerald-400' : 'bg-red-400'
              }`}
            />
            <span className="text-xs font-medium text-slate-300">
              Market {marketOpen ? 'Open' : 'Closed'}
            </span>
            {marketOpen && (
              <Activity className="w-3 h-3 text-emerald-400 ml-0.5" />
            )}
          </div>

          {/* Right — Refresh Controls */}
          <div className="flex items-center gap-3 flex-shrink-0">
            {/* Last updated */}
            <div className="hidden lg:flex flex-col items-end">
              <span className="text-xs text-slate-400">Last updated</span>
              <span className="text-xs font-medium text-slate-200">
                {lastUpdated ? formatDateTime(lastUpdated) : 'Fetching...'}
              </span>
            </div>

            {/* Countdown pill */}
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700">
              <span className="text-xs text-slate-400">Next in</span>
              <span className="text-xs font-bold text-blue-400 tabular-nums w-5 text-right">
                {nextRefreshIn}s
              </span>
            </div>

            {/* Refresh button */}
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 disabled:cursor-not-allowed text-white text-xs font-medium transition-all duration-150 shadow-md hover:shadow-blue-500/20"
              title="Refresh now"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
              />
              <span className="hidden sm:inline">
                {isRefreshing ? 'Refreshing…' : 'Refresh'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Progress bar that counts down to next refresh */}
      <div className="h-0.5 bg-slate-800 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-1000 ease-linear"
          style={{ width: `${(nextRefreshIn / 15) * 100}%` }}
        />
      </div>
    </header>
  );
}
