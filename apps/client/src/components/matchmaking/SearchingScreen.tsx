import { Radio, X } from 'lucide-react';
import { WaitingNotice } from '@/components/matchmaking/WaitingNotice';
import { Button } from '@/components/ui/button';

interface SearchingScreenProps {
  onCancel: () => void;
}

export function SearchingScreen({ onCancel }: SearchingScreenProps) {
  return (
    <div
      className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center"
      data-testid="searching-screen"
    >
      <div className="relative mb-7 flex h-20 w-20 items-center justify-center">
        <span className="animate-pulse-ring absolute inset-0 rounded-full bg-teal-500/25" />
        <div className="relative flex h-14 w-14 items-center justify-center rounded-full border border-teal-200 bg-teal-50 text-teal-700 dark:border-teal-800 dark:bg-teal-950 dark:text-teal-300">
          <Radio className="h-6 w-6" />
        </div>
      </div>

      <h2 className="font-display text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
        Looking for a stranger...
      </h2>
      <p className="mt-2 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
        Matching you randomly with someone available right now. Your identity stays completely
        anonymous.
      </p>

      <div className="mt-5">
        <WaitingNotice />
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onCancel}
        className="mt-7"
        data-testid="cancel-search-btn"
      >
        <X className="h-4 w-4" />
        Cancel search
      </Button>
    </div>
  );
}
