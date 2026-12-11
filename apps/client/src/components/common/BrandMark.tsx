import { Link } from 'react-router-dom';
import logoUrl from '@/assets/logo.svg';

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-2 text-zinc-900 transition-opacity hover:opacity-80 dark:text-zinc-50"
    >
      <img src={logoUrl} alt="Driftline logo" className="h-6 w-6 rounded-md" />
      <span className="font-sans text-[15px] font-semibold tracking-tight">
        Driftline
      </span>
      {!compact && <span className="sr-only">Anonymous text chat</span>}
    </Link>
  );
}
