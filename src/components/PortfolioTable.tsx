'use client';

import { useState, useMemo, Fragment } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  createColumnHelper,
  SortingState,
} from '@tanstack/react-table';
import { ChevronUp, ChevronDown, ChevronsUpDown, Loader2, AlertTriangle } from 'lucide-react';
import { Stock, SectorGroup } from '@/types/portfolio';
import {
  formatCurrency,
  formatNumber,
  formatPercent,
  formatPE,
  formatEPS,
  getGainLossClass,
  formatLargeINR,
} from '@/lib/formatters';
import { SECTOR_COLORS } from '@/data/portfolioData';

// ─────────────────────────────────────────────────────────────────────────────
// Column definitions
// ─────────────────────────────────────────────────────────────────────────────

const columnHelper = createColumnHelper<Stock>();

const COLUMNS = [
  columnHelper.accessor('particulars', {
    id: 'particulars',
    header: 'Particulars',
    cell: (info) => (
      <div>
        <p className="font-semibold text-white text-sm leading-tight">
          {info.getValue()}
        </p>
        <p className="text-xs text-slate-500 mt-0.5">{info.row.original.id}</p>
      </div>
    ),
    size: 210,
    enableSorting: true,
  }),
  columnHelper.accessor('exchange', {
    id: 'exchange',
    header: 'Exch',
    cell: (info) => (
      <span className="px-2 py-0.5 rounded text-xs font-bold bg-slate-700 text-slate-300">
        {info.getValue()}
      </span>
    ),
    size: 70,
    enableSorting: false,
  }),
  columnHelper.accessor('purchasePrice', {
    id: 'purchasePrice',
    header: 'Buy Price',
    cell: (info) => (
      <span className="tabular-nums text-slate-300 text-sm">
        {formatCurrency(info.getValue())}
      </span>
    ),
    size: 115,
    enableSorting: true,
  }),
  columnHelper.accessor('qty', {
    id: 'qty',
    header: 'Qty',
    cell: (info) => (
      <span className="tabular-nums text-slate-300 text-sm">
        {info.getValue().toLocaleString('en-IN')}
      </span>
    ),
    size: 65,
    enableSorting: true,
  }),
  columnHelper.accessor('investment', {
    id: 'investment',
    header: 'Investment',
    cell: (info) => (
      <span className="tabular-nums text-slate-200 text-sm font-medium">
        {formatLargeINR(info.getValue())}
      </span>
    ),
    size: 115,
    enableSorting: true,
  }),
  columnHelper.accessor('portfolioPercent', {
    id: 'portfolioPercent',
    header: 'Portfolio %',
    cell: (info) => (
      <div className="flex flex-col gap-1">
        <span className="tabular-nums text-slate-300 text-sm">
          {formatPercent(info.getValue(), 2, false)}
        </span>
        <div className="w-full h-1 bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-500 rounded-full"
            style={{ width: `${Math.min(info.getValue(), 20) * 5}%` }}
          />
        </div>
      </div>
    ),
    size: 100,
    enableSorting: true,
  }),
  columnHelper.accessor('cmp', {
    id: 'cmp',
    header: 'CMP',
    cell: (info) => {
      const row = info.row.original;
      if (row.isLoading) {
        return <Loader2 className="w-4 h-4 animate-spin text-slate-500" />;
      }
      if (info.getValue() === null) {
        return (
          <div className="flex items-center gap-1 text-yellow-500">
            <AlertTriangle className="w-3 h-3" />
            <span className="text-xs">N/A</span>
          </div>
        );
      }
      return (
        <span className="tabular-nums text-white font-semibold text-sm">
          {formatCurrency(info.getValue())}
        </span>
      );
    },
    size: 120,
    enableSorting: true,
  }),
  columnHelper.accessor('presentValue', {
    id: 'presentValue',
    header: 'Present Value',
    cell: (info) => {
      const row = info.row.original;
      if (row.isLoading) return <Loader2 className="w-4 h-4 animate-spin text-slate-500" />;
      return (
        <span className="tabular-nums text-slate-200 text-sm font-medium">
          {formatLargeINR(info.getValue())}
        </span>
      );
    },
    size: 120,
    enableSorting: true,
  }),
  columnHelper.accessor('gainLoss', {
    id: 'gainLoss',
    header: 'Gain / Loss',
    cell: (info) => {
      const row = info.row.original;
      if (row.isLoading) return <Loader2 className="w-4 h-4 animate-spin text-slate-500" />;
      const val = info.getValue();
      return (
        <div className={`tabular-nums font-semibold text-sm ${getGainLossClass(val)}`}>
          <span>{val !== null && val >= 0 ? '+' : ''}{formatLargeINR(val)}</span>
        </div>
      );
    },
    size: 120,
    enableSorting: true,
  }),
  columnHelper.accessor('gainLossPercent', {
    id: 'gainLossPercent',
    header: 'G/L %',
    cell: (info) => {
      const row = info.row.original;
      if (row.isLoading) return <Loader2 className="w-4 h-4 animate-spin text-slate-500" />;
      const val = info.getValue();
      return (
        <span className={`tabular-nums font-semibold text-sm ${getGainLossClass(val)}`}>
          {formatPercent(val)}
        </span>
      );
    },
    size: 80,
    enableSorting: true,
  }),
  columnHelper.accessor('peRatio', {
    id: 'peRatio',
    header: 'P/E Ratio',
    cell: (info) => {
      const row = info.row.original;
      if (row.isLoading) return <Loader2 className="w-4 h-4 animate-spin text-slate-500" />;
      return (
        <span className="tabular-nums text-slate-300 text-sm">
          {formatPE(info.getValue())}
        </span>
      );
    },
    size: 90,
    enableSorting: true,
  }),
  columnHelper.accessor('latestEarnings', {
    id: 'latestEarnings',
    header: 'EPS (TTM)',
    cell: (info) => {
      const row = info.row.original;
      if (row.isLoading) return <Loader2 className="w-4 h-4 animate-spin text-slate-500" />;
      return (
        <span className={`tabular-nums text-sm ${getGainLossClass(info.getValue())}`}>
          {formatEPS(info.getValue())}
        </span>
      );
    },
    size: 100,
    enableSorting: true,
  }),
];

// ─────────────────────────────────────────────────────────────────────────────
// Sector Summary Row
// ─────────────────────────────────────────────────────────────────────────────

function SectorHeaderRow({
  group,
  isExpanded,
  onToggle,
}: {
  group: SectorGroup;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const color = SECTOR_COLORS[group.sector] ?? '#6b7280';

  return (
    <tr
      className="cursor-pointer select-none group"
      onClick={onToggle}
    >
      <td colSpan={2} className="py-2.5 px-4">
        <div className="flex items-center gap-2">
          <div
            className="w-2.5 h-2.5 rounded-full flex-shrink-0"
            style={{ backgroundColor: color }}
          />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300 group-hover:text-white transition-colors">
            {group.sector}
          </span>
          <span className="text-xs text-slate-500">({group.stocks.length})</span>
          <ChevronDown
            className={`w-3 h-3 text-slate-500 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
          />
        </div>
      </td>
      <td className="py-2.5 px-4 text-right text-xs text-slate-400">—</td>
      <td className="py-2.5 px-4 text-right text-xs text-slate-400">—</td>
      <td className="py-2.5 px-4 text-right">
        <span className="text-xs font-semibold text-slate-200">
          {formatLargeINR(group.totalInvestment)}
        </span>
      </td>
      <td className="py-2.5 px-4 text-right text-xs text-slate-400">—</td>
      <td className="py-2.5 px-4 text-right text-xs text-slate-400">—</td>
      <td className="py-2.5 px-4 text-right">
        <span className="text-xs font-semibold text-slate-200">
          {formatLargeINR(group.totalPresentValue)}
        </span>
      </td>
      <td className="py-2.5 px-4 text-right">
        <span className={`text-xs font-bold ${getGainLossClass(group.totalGainLoss)}`}>
          {group.totalGainLoss !== null
            ? `${group.totalGainLoss >= 0 ? '+' : ''}${formatLargeINR(group.totalGainLoss)}`
            : '—'}
        </span>
      </td>
      <td className="py-2.5 px-4 text-right">
        <span className={`text-xs font-bold ${getGainLossClass(group.totalGainLossPercent)}`}>
          {formatPercent(group.totalGainLossPercent)}
        </span>
      </td>
      <td className="py-2.5 px-4 text-right text-xs text-slate-400">—</td>
      <td className="py-2.5 px-4 text-right text-xs text-slate-400">—</td>
    </tr>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Sort icon helper
// ─────────────────────────────────────────────────────────────────────────────

function SortIcon({ direction }: { direction: false | 'asc' | 'desc' }) {
  if (!direction) return <ChevronsUpDown className="w-3 h-3 text-slate-600" />;
  return direction === 'asc'
    ? <ChevronUp className="w-3 h-3 text-blue-400" />
    : <ChevronDown className="w-3 h-3 text-blue-400" />;
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Portfolio Table
// ─────────────────────────────────────────────────────────────────────────────

interface PortfolioTableProps {
  sectorGroups: SectorGroup[];
  loading: boolean;
}

export default function PortfolioTable({ sectorGroups, loading }: PortfolioTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [expandedSectors, setExpandedSectors] = useState<Set<string>>(
    () => new Set(sectorGroups.map((g) => g.sector))
  );

  // Flatten all stocks for the react-table instance (for sorting)
  const allStocks = useMemo(
    () => sectorGroups.flatMap((g) => g.stocks),
    [sectorGroups]
  );

  const table = useReactTable({
    data: allStocks,
    columns: COLUMNS,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  // Build a map of sorted stock rows by id for look-up
  const sortedStockMap = useMemo(() => {
    const rows = table.getRowModel().rows;
    return new Map(rows.map((r) => [r.original.id, r]));
  }, [table]);

  const toggleSector = (sector: string) => {
    setExpandedSectors((prev) => {
      const next = new Set(prev);
      if (next.has(sector)) next.delete(sector);
      else next.add(sector);
      return next;
    });
  };

  if (loading) {
    return (
      <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl overflow-hidden">
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-slate-400 text-sm">Fetching live market data…</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1200px] border-collapse text-left">
          {/* ── Header ──────────────────────────────────────────────── */}
          <thead>
            <tr className="bg-slate-900/80 border-b border-slate-700">
              {table.getHeaderGroups()[0].headers.map((header) => (
                <th
                  key={header.id}
                  className={`py-3 px-4 text-xs font-semibold uppercase tracking-wider text-slate-400 whitespace-nowrap ${
                    header.column.getCanSort()
                      ? 'cursor-pointer hover:text-slate-200 select-none'
                      : ''
                  } ${
                    ['purchasePrice', 'qty', 'investment', 'portfolioPercent', 'cmp', 'presentValue', 'gainLoss', 'gainLossPercent', 'peRatio', 'latestEarnings'].includes(header.id)
                      ? 'text-right'
                      : 'text-left'
                  }`}
                  onClick={header.column.getToggleSortingHandler()}
                  style={{ width: header.getSize() }}
                >
                  <div className={`flex items-center gap-1 ${
                    ['purchasePrice', 'qty', 'investment', 'portfolioPercent', 'cmp', 'presentValue', 'gainLoss', 'gainLossPercent', 'peRatio', 'latestEarnings'].includes(header.id)
                      ? 'justify-end'
                      : 'justify-start'
                  }`}>
                    {flexRender(header.column.columnDef.header, header.getContext())}
                    {header.column.getCanSort() && (
                      <SortIcon direction={header.column.getIsSorted()} />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          {/* ── Body with sector grouping ────────────────────────────── */}
          <tbody>
            {sectorGroups.map((group) => {
              const isExpanded = expandedSectors.has(group.sector);
              // Get sorted rows for this sector
              const sectorRows = group.stocks
                .map((s) => sortedStockMap.get(s.id))
                .filter(Boolean);

              return (
                <Fragment key={group.sector}>
                  {/* Sector header row */}
                  <SectorHeaderRow
                    group={group}
                    isExpanded={isExpanded}
                    onToggle={() => toggleSector(group.sector)}
                  />

                  {/* Stock rows */}
                  {isExpanded &&
                    sectorRows.map((row) => {
                      if (!row) return null;
                      return (
                        <tr
                          key={row.id}
                          className="border-b border-slate-700/30 hover:bg-slate-700/20 transition-colors"
                        >
                          {row.getVisibleCells().map((cell) => {
                            const isNumericCol = [
                              'purchasePrice', 'qty', 'investment', 'portfolioPercent',
                              'cmp', 'presentValue', 'gainLoss', 'gainLossPercent',
                              'peRatio', 'latestEarnings',
                            ].includes(cell.column.id);
                            return (
                              <td
                                key={cell.id}
                                className={`py-3 px-4 ${isNumericCol ? 'text-right' : 'text-left'}`}
                              >
                                {flexRender(
                                  cell.column.columnDef.cell,
                                  cell.getContext()
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer disclaimer */}
      <div className="px-4 py-2 bg-slate-900/40 border-t border-slate-700/50">
        <p className="text-xs text-slate-500">
          ⚠ Data sourced via unofficial Yahoo Finance API &amp; Google Finance
          scraping. For informational purposes only — not financial advice. CMP
          auto-refreshes every 15 seconds.
        </p>
      </div>
    </div>
  );
}
