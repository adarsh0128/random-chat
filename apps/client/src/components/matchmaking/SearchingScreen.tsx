import { Globe2 } from 'lucide-react';

interface SearchingScreenProps {
  onCancel: () => void;
}

export function SearchingScreen({ onCancel }: SearchingScreenProps) {
  return (
    <div
      className="flex flex-1 flex-col items-center justify-center bg-black px-6 py-12 text-center"
      data-testid="searching-screen"
    >
      <div className="relative mb-5 flex h-16 w-16 items-center justify-center">
        <span className="animate-pulse-ring absolute inset-0 rounded-full bg-[#0A84FF]/20" />
        <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-[#141417] text-[#0A84FF]">
          <Globe2 className="h-7 w-7" />
        </div>
      </div>

      <p className="text-sm text-[#8E8E93]">Looking for a stranger...</p>

      <button
        type="button"
        onClick={onCancel}
        data-testid="cancel-search-btn"
        className="mt-3 cursor-pointer text-[15px] font-medium text-[#0A84FF] transition-opacity hover:opacity-80"
      >
        Cancel
      </button>
    </div>
  );
}
