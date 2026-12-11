import { Link, useLocation } from 'react-router-dom';
import { BrandMark } from '@/components/common/BrandMark';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Button } from '@/components/ui/button';

export function Header() {
  const location = useLocation();
  const isChatRoute = location.pathname === '/chat';

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/80 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/80">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
        <BrandMark />
        <nav className="flex items-center gap-2 sm:gap-4" aria-label="Primary navigation">
          <Link
            to="/safety"
            className="hidden text-sm text-zinc-600 transition-colors hover:text-zinc-900 sm:inline-block dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            Safety
          </Link>
          <Link
            to="/privacy"
            className="hidden text-sm text-zinc-600 transition-colors hover:text-zinc-900 sm:inline-block dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            Privacy
          </Link>
          <ThemeToggle />
          {!isChatRoute && (
            <Button asChild size="sm">
              <Link to="/chat?autostart=1">Start Chatting</Link>
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
}
