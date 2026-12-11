import { BrandMark } from '@/components/common/BrandMark';

interface HeaderProps {
  onlineCount?: number | null;
}

export function Header({ onlineCount }: HeaderProps) {
  return (
    <header className="w-full">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
        <BrandMark />

        <div className="inline-flex items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span>
            {typeof onlineCount === 'number' && onlineCount > 0
              ? `${onlineCount} online`
              : 'Online worldwide'}
          </span>
        </div>
      </div>
    </header>
  );
}
