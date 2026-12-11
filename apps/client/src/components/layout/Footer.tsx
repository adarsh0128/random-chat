import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="w-full py-6">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 text-xs text-zinc-400 sm:flex-row sm:px-6 dark:text-zinc-500">
        <p>Driftline &mdash; Anonymous 1-on-1 text chat. No history stored.</p>
        <div className="flex items-center gap-5">
          <Link
            to="/privacy"
            className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-200"
          >
            Privacy
          </Link>
          <Link
            to="/terms"
            className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-200"
          >
            Terms
          </Link>
          <Link
            to="/safety"
            className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-200"
          >
            Safety
          </Link>
        </div>
      </div>
    </footer>
  );
}
