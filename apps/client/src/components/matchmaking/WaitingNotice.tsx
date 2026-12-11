import { Loader2 } from 'lucide-react';

export function WaitingNotice() {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-amber-200/80 bg-amber-50/70 px-3.5 py-1.5 text-xs font-medium text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
      <Loader2 className="h-3.5 w-3.5 animate-spin" />
      <span>Waiting for another stranger to join the queue...</span>
    </div>
  );
}
