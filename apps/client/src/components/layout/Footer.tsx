import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-zinc-200/80 bg-transparent dark:border-zinc-800/80">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-zinc-500 sm:flex-row sm:px-6 dark:text-zinc-400">
        <p>
          Driftline &mdash; Ephemeral 1-on-1 text chat. No accounts, no message logs.
        </p>
        <div className="flex items-center gap-5">
          <Link
            to="/privacy"
            className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            Privacy
          </Link>
          <Link
            to="/terms"
            className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            Terms
          </Link>
          <Link
            to="/safety"
            className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            Safety
          </Link>
        </div>
      </div>
    </footer>
  );
}
