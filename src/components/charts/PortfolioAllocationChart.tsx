'use client';

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { SectorGroup } from '@/types/portfolio';
import { SECTOR_COLORS } from '@/data/portfolioData';
import { formatLargeINR, formatPercent } from '@/lib/formatters';

interface PortfolioAllocationChartProps {
  sectorGroups: SectorGroup[];
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    payload: { sector: string; totalInvestment: number; percentage: number };
  }>;
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const data = payload[0].payload;
  return (
    <div className="bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 shadow-xl">
      <p className="text-xs font-bold text-white mb-1">{data.sector}</p>
      <p className="text-xs text-slate-300">
        Investment:{' '}
        <span className="font-semibold text-white">
          {formatLargeINR(data.totalInvestment)}
        </span>
      </p>
      <p className="text-xs text-slate-300">
        Weight:{' '}
        <span className="font-semibold text-white">
          {formatPercent(data.percentage, 1, false)}
        </span>
      </p>
    </div>
  );
}

interface CustomLabelProps {
  cx?: number;
  cy?: number;
  midAngle?: number;
  innerRadius?: number;
  outerRadius?: number;
  percentage?: number;
}

function CustomLabel({
  cx = 0,
  cy = 0,
  midAngle = 0,
  innerRadius = 0,
  outerRadius = 0,
  percentage = 0,
}: CustomLabelProps) {
  if (percentage < 6) return null; // Skip tiny labels
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text
      x={x}
      y={y}
      fill="white"
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={10}
      fontWeight="bold"
    >
      {`${percentage.toFixed(0)}%`}
    </text>
  );
}

export default function PortfolioAllocationChart({
  sectorGroups,
}: PortfolioAllocationChartProps) {
  const totalInvestment = sectorGroups.reduce(
    (sum, g) => sum + g.totalInvestment,
    0
  );

  const data = sectorGroups.map((g) => ({
    sector: g.sector,
    totalInvestment: g.totalInvestment,
    percentage: (g.totalInvestment / totalInvestment) * 100,
  }));

  return (
    <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-5">
      <h3 className="text-sm font-semibold text-slate-200 mb-4">
        Portfolio Allocation by Sector
      </h3>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie
            data={data}
            dataKey="totalInvestment"
            nameKey="sector"
            cx="50%"
            cy="50%"
            outerRadius={100}
            innerRadius={45}
            paddingAngle={2}
            labelLine={false}
            label={<CustomLabel />}
          >
            {data.map((entry) => (
              <Cell
                key={entry.sector}
                fill={SECTOR_COLORS[entry.sector] ?? '#6b7280'}
                stroke="transparent"
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            iconType="circle"
            iconSize={8}
            formatter={(value) => (
              <span className="text-xs text-slate-300">{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
