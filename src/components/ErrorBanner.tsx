'use client';

import { AlertCircle, RefreshCw, X } from 'lucide-react';
import { useState } from 'react';

interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
}

export default function ErrorBanner({ message, onRetry }: ErrorBannerProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="flex items-start gap-3 bg-red-950/60 border border-red-800/50 rounded-xl px-4 py-3 text-sm">
      <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="font-medium text-red-300">Data fetch error</p>
        <p className="text-red-400/80 text-xs mt-0.5 break-words">{message}</p>
        <p className="text-red-500/60 text-xs mt-1">
          Showing last available data. Will retry automatically.
        </p>
      </div>
      <div className="flex items-center gap-1 flex-shrink-0">
        {onRetry && (
          <button
            onClick={onRetry}
            className="p-1 rounded-md hover:bg-red-800/30 text-red-400 transition-colors"
            title="Retry"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        )}
        <button
          onClick={() => setDismissed(true)}
          className="p-1 rounded-md hover:bg-red-800/30 text-red-400 transition-colors"
          title="Dismiss"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
