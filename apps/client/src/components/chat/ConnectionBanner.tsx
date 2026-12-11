import { AlertTriangle, RefreshCw, WifiOff, X } from 'lucide-react';
import type { ConnectionStatus } from '@/types/chat.types';

interface ConnectionBannerProps {
  connectionStatus: ConnectionStatus;
  connectionError: string | null;
  errorBanner: string | null;
  onRetry: () => void;
  onDismissError: () => void;
}

export function ConnectionBanner({
  connectionStatus,
  connectionError,
  errorBanner,
  onRetry,
  onDismissError,
}: ConnectionBannerProps) {
  if (connectionStatus === 'reconnecting') {
    return (
      <div
        className="flex items-center justify-center gap-2 border-b border-amber-500/20 bg-amber-950/50 px-4 py-2 text-xs font-medium text-amber-300"
        data-testid="reconnecting-banner"
      >
        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
        <span>Connection interrupted. Reconnecting...</span>
      </div>
    );
  }

  if (connectionStatus === 'error') {
    return (
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b border-rose-500/25 bg-rose-950/60 px-4 py-2 text-xs text-rose-200"
        data-testid="connection-error-banner"
      >
        <div className="flex items-center gap-2">
          <WifiOff className="h-3.5 w-3.5 shrink-0" />
          <span>{connectionError || 'Unable to reach chat server.'}</span>
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="cursor-pointer rounded-full bg-rose-600 px-3 py-1 text-xs font-medium text-white hover:bg-rose-500"
        >
          Retry
        </button>
      </div>
    );
  }

  if (errorBanner) {
    return (
      <div
        className="flex items-center justify-between gap-2 border-b border-amber-500/20 bg-amber-950/40 px-4 py-2 text-xs text-amber-200"
        data-testid="error-banner"
      >
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          <span>{errorBanner}</span>
        </div>
        <button
          type="button"
          onClick={onDismissError}
          aria-label="Dismiss alert"
          className="cursor-pointer rounded p-0.5 hover:bg-white/10"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return null;
}
