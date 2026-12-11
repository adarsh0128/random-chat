import { Flag, SkipForward } from 'lucide-react';
import { Link } from 'react-router-dom';

export function SafetyHighlights() {
  return (
    <section className="mx-auto max-w-4xl px-4 pb-10 pt-2 sm:px-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-black/6 bg-white/80 p-5 sm:flex-row sm:items-center sm:p-6 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Instant control in every chat
          </h2>
          <p className="max-w-lg text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            Tap Next anytime to switch strangers, disconnect in one tap, or submit an anonymous
            safety report without exposing your identity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 dark:border-zinc-800 dark:bg-zinc-950">
            <SkipForward className="h-3.5 w-3.5 text-[#007AFF]" />
            Next Stranger
          </span>
          <Link
            to="/safety"
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950"
          >
            <Flag className="h-3.5 w-3.5 text-rose-500" />
            Safety Guide
          </Link>
        </div>
      </div>
    </section>
  );
}
