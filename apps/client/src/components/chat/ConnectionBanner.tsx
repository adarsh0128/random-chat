import { AlertTriangle, RefreshCw, WifiOff, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
        className="flex items-center justify-center gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs font-medium text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-300"
        data-testid="reconnecting-banner"
      >
        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
        <span>Connection interrupted. Reconnecting to server...</span>
      </div>
    );
  }

  if (connectionStatus === 'error') {
    return (
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200"
        data-testid="connection-error-banner"
      >
        <div className="flex items-center gap-2">
          <WifiOff className="h-3.5 w-3.5 shrink-0" />
          <span>{connectionError || 'Unable to reach chat server.'}</span>
        </div>
        <Button type="button" size="sm" variant="destructive" onClick={onRetry}>
          Retry Connection
        </Button>
      </div>
    );
  }

  if (errorBanner) {
    return (
      <div
        className="flex items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-200"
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
          className="rounded p-0.5 hover:bg-amber-200/50 dark:hover:bg-amber-900/50"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return null;
}
