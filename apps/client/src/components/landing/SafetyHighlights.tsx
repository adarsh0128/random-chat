import { Flag, ShieldCheck, SkipForward } from 'lucide-react';
import { Link } from 'react-router-dom';

export function SafetyHighlights() {
  return (
    <section className="mx-auto max-w-5xl px-4 pb-16 pt-6 sm:px-6">
      <div className="rounded-2xl border border-zinc-200/90 bg-white p-6 sm:p-8 dark:border-zinc-800/90 dark:bg-zinc-900/60">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
              <ShieldCheck className="h-4 w-4" />
              Safety &amp; Control
            </div>
            <h2 className="font-display text-xl font-semibold text-zinc-900 dark:text-zinc-100">
              You stay in control of every conversation
            </h2>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Leave any chat in one click, skip straight to someone new, or submit an anonymous
              safety report without exposing your identity. Never share personal details with
              strangers.
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-2.5 text-xs text-zinc-600 dark:text-zinc-300">
            <div className="flex items-center gap-2.5 rounded-xl border border-zinc-200/80 bg-zinc-50 px-3.5 py-2.5 dark:border-zinc-800 dark:bg-zinc-950/60">
              <SkipForward className="h-4 w-4 text-teal-600 dark:text-teal-400" />
              <span>Instant Next Stranger &amp; Disconnect</span>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-zinc-200/80 bg-zinc-50 px-3.5 py-2.5 dark:border-zinc-800 dark:bg-zinc-950/60">
              <Flag className="h-4 w-4 text-rose-500" />
              <span>
                1-click reporting ·{' '}
                <Link to="/safety" className="underline underline-offset-2 hover:text-zinc-900 dark:hover:text-white">
                  Read safety guide
                </Link>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
