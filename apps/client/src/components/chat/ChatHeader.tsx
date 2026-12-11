import { LogOut, SkipForward } from 'lucide-react';
import { BrandMark } from '@/components/common/BrandMark';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { ReportDialog } from '@/components/report/ReportDialog';
import { Button } from '@/components/ui/button';
import type { ChatPhase, ConnectionStatus, ReportReason } from '@/types/chat.types';

interface ChatHeaderProps {
  connectionStatus: ConnectionStatus;
  phase: ChatPhase;
  roomRef: string | null;
  isActionPending: boolean;
  onNextStranger: () => void;
  onDisconnect: () => void;
  onSubmitReport: (payload: {
    reason: ReportReason;
    explanation?: string;
  }) => Promise<{ reportId: string; submittedAt: string }>;
}

export function ChatHeader({
  connectionStatus,
  phase,
  roomRef,
  isActionPending,
  onNextStranger,
  onDisconnect,
  onSubmitReport,
}: ChatHeaderProps) {
  const canReport = phase === 'matched' || (phase === 'ended' && roomRef !== null);

  return (
    <header className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200/80 bg-white px-3 py-2.5 sm:px-5 dark:border-zinc-800/80 dark:bg-zinc-950">
      <div className="flex items-center gap-3">
        <BrandMark compact />
        <StatusBadge connectionStatus={connectionStatus} phase={phase} />
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        {canReport && <ReportDialog onSubmitReport={onSubmitReport} />}

        {phase === 'matched' && (
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isActionPending}
              onClick={onNextStranger}
              data-testid="next-stranger-btn"
            >
              <SkipForward className="h-3.5 w-3.5" />
              <span>Next Stranger</span>
            </Button>

            <Button
              type="button"
              variant="destructiveOutline"
              size="sm"
              disabled={isActionPending}
              onClick={onDisconnect}
              data-testid="disconnect-btn"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Disconnect</span>
            </Button>
          </>
        )}

        <ThemeToggle />
      </div>
    </header>
  );
}
