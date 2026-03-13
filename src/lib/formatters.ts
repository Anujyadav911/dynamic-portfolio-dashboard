/**
 * Formatting utilities for currency, numbers, and percentages.
 * Uses Indian locale (en-IN) for proper INR formatting.
 */

const INR_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const INR_COMPACT_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const NUMBER_FORMATTER = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Format a number as INR currency */
export function formatCurrency(value: number | null | undefined): string {
  if (value == null) return '—';
  return INR_FORMATTER.format(value);
}

/** Format a large INR value as Lakhs (L) or Crores (Cr) */
export function formatLargeINR(value: number | null | undefined): string {
  if (value == null) return '—';
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';

  if (abs >= 1_00_00_000) {
    return `${sign}₹${(abs / 1_00_00_000).toFixed(2)} Cr`;
  }
  if (abs >= 1_00_000) {
    return `${sign}₹${(abs / 1_00_000).toFixed(2)} L`;
  }
  return INR_COMPACT_FORMATTER.format(value);
}

/** Format a number with Indian number grouping */
export function formatNumber(
  value: number | null | undefined,
  decimals = 2
): string {
  if (value == null) return '—';
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/** Format a percentage with optional sign prefix */
export function formatPercent(
  value: number | null | undefined,
  decimals = 2,
  showSign = true
): string {
  if (value == null) return '—';
  const sign = showSign && value > 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}%`;
}

/** Format a gain/loss value with sign and color class */
export function getGainLossClass(value: number | null | undefined): string {
  if (value == null) return 'text-slate-400';
  if (value > 0) return 'text-emerald-400';
  if (value < 0) return 'text-red-400';
  return 'text-slate-400';
}

/** Format a date as a friendly string */
export function formatDateTime(date: Date | null): string {
  if (!date) return '—';
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
}

/** Determines if Indian stock markets (NSE/BSE) are currently open */
export function isMarketOpen(): boolean {
  const now = new Date();
  // Convert to IST (UTC+5:30)
  const istOffset = 5.5 * 60 * 60 * 1000;
  const ist = new Date(now.getTime() + istOffset - now.getTimezoneOffset() * 60 * 1000);

  const day = ist.getDay(); // 0 = Sunday, 6 = Saturday
  if (day === 0 || day === 6) return false;

  const hours = ist.getHours();
  const minutes = ist.getMinutes();
  const totalMinutes = hours * 60 + minutes;

  // NSE/BSE: 9:15 AM – 3:30 PM IST
  const marketOpen = 9 * 60 + 15;   // 555
  const marketClose = 15 * 60 + 30; // 930

  return totalMinutes >= marketOpen && totalMinutes <= marketClose;
}

/** Format P/E ratio with fallback */
export function formatPE(value: number | null | undefined): string {
  if (value == null) return '—';
  return NUMBER_FORMATTER.format(value);
}

/** Format EPS with sign for display */
export function formatEPS(value: number | null | undefined): string {
  if (value == null) return '—';
  return `₹${NUMBER_FORMATTER.format(value)}`;
}
