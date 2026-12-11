import { Link } from 'react-router-dom';
import logoUrl from '@/assets/logo.svg';

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-2.5 text-zinc-900 transition-opacity hover:opacity-85 dark:text-zinc-50"
    >
      <img src={logoUrl} alt="Driftline logo" className="h-7 w-7 rounded-lg" />
      <span className="font-display text-base font-bold tracking-tight">
        Driftline
      </span>
      {!compact && (
        <span className="hidden rounded-md border border-zinc-200 bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-zinc-500 sm:inline-block dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          Text Only
        </span>
      )}
    </Link>
  );
}
