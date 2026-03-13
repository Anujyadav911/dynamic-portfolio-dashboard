'use client';

import { memo } from 'react';
import { TrendingUp, TrendingDown, DollarSign, PieChart, BarChart2 } from 'lucide-react';
import { PortfolioSummary } from '@/types/portfolio';
import {
  formatLargeINR,
  formatPercent,
  getGainLossClass,
} from '@/lib/formatters';

interface StatCardProps {
  label: string;
  value: string;
  subValue?: string;
  icon: React.ReactNode;
  valueClass?: string;
  trend?: 'up' | 'down' | 'neutral';
}

function StatCard({ label, value, subValue, icon, valueClass = 'text-white', trend }: StatCardProps) {
  return (
    <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
          {label}
        </span>
        <div className="w-8 h-8 rounded-lg bg-slate-700/60 flex items-center justify-center text-slate-400">
          {icon}
        </div>
      </div>
      <div>
        <p className={`text-xl font-bold tabular-nums leading-tight ${valueClass}`}>
          {value}
        </p>
        {subValue && (
          <p className={`text-xs mt-1 tabular-nums font-medium ${
            trend === 'up' ? 'text-emerald-400' :
            trend === 'down' ? 'text-red-400' :
            'text-slate-400'
          }`}>
            {subValue}
          </p>
        )}
      </div>
    </div>
  );
}

function StatCardSkeleton() {
  return (
    <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-5 animate-pulse">
      <div className="flex items-center justify-between mb-3">
        <div className="h-3 w-24 bg-slate-700 rounded" />
        <div className="w-8 h-8 bg-slate-700 rounded-lg" />
      </div>
      <div className="h-7 w-32 bg-slate-700 rounded mb-2" />
      <div className="h-3 w-16 bg-slate-700 rounded" />
    </div>
  );
}

interface StatsCardsProps {
  summary: PortfolioSummary;
  loading: boolean;
}

const StatsCards = memo(function StatsCards({ summary, loading }: StatsCardsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <StatCardSkeleton key={i} />)}
      </div>
    );
  }

  const isGain = (summary.totalGainLoss ?? 0) >= 0;
  const trend: 'up' | 'down' | 'neutral' =
    summary.totalGainLoss === null ? 'neutral' : isGain ? 'up' : 'down';

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        label="Total Investment"
        value={formatLargeINR(summary.totalInvestment)}
        subValue={`${summary.stockCount} stocks · ${summary.sectorCount} sectors`}
        icon={<DollarSign className="w-4 h-4" />}
      />
      <StatCard
        label="Present Value"
        value={
          summary.totalPresentValue !== null
            ? formatLargeINR(summary.totalPresentValue)
            : 'Loading…'
        }
        subValue={
          summary.totalPresentValue !== null
            ? `vs. ${formatLargeINR(summary.totalInvestment)} invested`
            : undefined
        }
        icon={<BarChart2 className="w-4 h-4" />}
        valueClass={
          summary.totalPresentValue !== null
            ? getGainLossClass(summary.totalGainLoss)
            : 'text-slate-400'
        }
        trend={trend}
      />
      <StatCard
        label="Total Gain / Loss"
        value={
          summary.totalGainLoss !== null
            ? `${summary.totalGainLoss >= 0 ? '+' : ''}${formatLargeINR(summary.totalGainLoss)}`
            : '—'
        }
        subValue={
          summary.totalGainLossPercent !== null
            ? `${formatPercent(summary.totalGainLossPercent)} return`
            : undefined
        }
        icon={
          trend === 'up'
            ? <TrendingUp className="w-4 h-4 text-emerald-400" />
            : <TrendingDown className="w-4 h-4 text-red-400" />
        }
        valueClass={getGainLossClass(summary.totalGainLoss)}
        trend={trend}
      />
      <StatCard
        label="Portfolio Return"
        value={summary.totalGainLossPercent !== null ? formatPercent(summary.totalGainLossPercent) : '—'}
        subValue={
          summary.lastUpdated
            ? `Updated at ${summary.lastUpdated.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`
            : 'Fetching live data…'
        }
        icon={<PieChart className="w-4 h-4" />}
        valueClass={getGainLossClass(summary.totalGainLossPercent)}
        trend={trend}
      />
    </div>
  );
});

export default StatsCards;
