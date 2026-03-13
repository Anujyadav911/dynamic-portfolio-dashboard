'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from 'recharts';
import { SectorGroup } from '@/types/portfolio';
import { formatLargeINR, formatPercent } from '@/lib/formatters';

interface SectorGainLossChartProps {
  sectorGroups: SectorGroup[];
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    value: number;
    payload: {
      sector: string;
      gainLoss: number | null;
      gainLossPercent: number | null;
      investment: number;
    };
  }>;
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  const isGain = (d.gainLoss ?? 0) >= 0;

  return (
    <div className="bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 shadow-xl">
      <p className="text-xs font-bold text-white mb-1">{d.sector}</p>
      <p className="text-xs text-slate-300">
        Investment:{' '}
        <span className="font-semibold text-white">
          {formatLargeINR(d.investment)}
        </span>
      </p>
      <p className="text-xs text-slate-300">
        Gain/Loss:{' '}
        <span
          className={`font-semibold ${isGain ? 'text-emerald-400' : 'text-red-400'}`}
        >
          {d.gainLoss !== null
            ? `${d.gainLoss >= 0 ? '+' : ''}${formatLargeINR(d.gainLoss)}`
            : '—'}
        </span>
      </p>
      <p className="text-xs text-slate-300">
        Return:{' '}
        <span
          className={`font-semibold ${isGain ? 'text-emerald-400' : 'text-red-400'}`}
        >
          {formatPercent(d.gainLossPercent)}
        </span>
      </p>
    </div>
  );
}

// Truncate long sector names for the X-axis
function truncateLabel(label: string): string {
  const map: Record<string, string> = {
    'Consumer Goods': 'FMCG',
    'Pharma & Healthcare': 'Pharma',
    Technology: 'Tech',
    Financials: 'Finance',
    Automobile: 'Auto',
    Energy: 'Energy',
  };
  return map[label] ?? label;
}

export default function SectorGainLossChart({
  sectorGroups,
}: SectorGainLossChartProps) {
  const data = sectorGroups.map((g) => ({
    sector: g.sector,
    label: truncateLabel(g.sector),
    gainLoss: g.totalGainLoss,
    gainLossPercent: g.totalGainLossPercent,
    investment: g.totalInvestment,
  }));

  const hasData = data.some((d) => d.gainLoss !== null);

  return (
    <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-5">
      <h3 className="text-sm font-semibold text-slate-200 mb-4">
        Sector-wise Gain / Loss
      </h3>

      {!hasData ? (
        <div className="flex items-center justify-center h-[260px]">
          <p className="text-slate-500 text-sm">
            Waiting for live price data…
          </p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <BarChart
            data={data}
            margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#334155"
              vertical={false}
            />
            <XAxis
              dataKey="label"
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tickFormatter={(v) =>
                v === 0 ? '0' : `${v >= 0 ? '+' : ''}${(v / 1000).toFixed(0)}K`
              }
              tick={{ fill: '#94a3b8', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#ffffff0a' }} />
            <ReferenceLine y={0} stroke="#475569" strokeWidth={1.5} />
            <Bar dataKey="gainLoss" radius={[4, 4, 0, 0]} maxBarSize={48}>
              {data.map((entry) => (
                <Cell
                  key={entry.sector}
                  fill={
                    entry.gainLoss === null
                      ? '#475569'
                      : entry.gainLoss >= 0
                        ? '#10b981'
                        : '#ef4444'
                  }
                  fillOpacity={0.85}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
