import { ChevronLeft, Globe2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ReportDialog } from '@/components/report/ReportDialog';
import type { ChatPhase, ConnectionStatus, ReportReason } from '@/types/chat.types';

interface ChatHeaderProps {
  connectionStatus: ConnectionStatus;
  phase: ChatPhase;
  roomRef: string | null;
  isActionPending: boolean;
  onCancelSearch: () => void;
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
  onCancelSearch,
  onNextStranger,
  onDisconnect,
  onSubmitReport,
}: ChatHeaderProps) {
  const canReport = phase === 'matched' || (phase === 'ended' && roomRef !== null);

  const subtitle =
    connectionStatus === 'reconnecting'
      ? 'Reconnecting...'
      : connectionStatus === 'error'
        ? 'Connection error'
        : phase === 'matched'
          ? 'Stranger connected'
          : phase === 'ended'
            ? 'Session ended'
            : 'Worldwide';

  return (
    <header className="grid h-14 shrink-0 grid-cols-3 items-center border-b border-[#1C1C1E] bg-[#0B0B0D] px-3 sm:px-5">
      {/* Left: Back / Disconnect chevron */}
      <div className="flex items-center">
        {phase === 'matched' ? (
          <button
            type="button"
            disabled={isActionPending}
            onClick={onDisconnect}
            data-testid="disconnect-btn"
            aria-label="Disconnect"
            title="Disconnect"
            className="inline-flex cursor-pointer items-center gap-0.5 py-1 pr-2 text-[#0A84FF] transition-opacity hover:opacity-80 disabled:opacity-40"
          >
            <ChevronLeft className="h-6 w-6 stroke-[2.2]" />
          </button>
        ) : phase === 'searching' ? (
          <button
            type="button"
            onClick={onCancelSearch}
            aria-label="Back"
            className="inline-flex cursor-pointer items-center gap-0.5 py-1 pr-2 text-[#0A84FF] transition-opacity hover:opacity-80"
          >
            <ChevronLeft className="h-6 w-6 stroke-[2.2]" />
          </button>
        ) : (
          <Link
            to="/"
            aria-label="Back to home"
            className="inline-flex items-center gap-0.5 py-1 pr-2 text-[#0A84FF] transition-opacity hover:opacity-80"
          >
            <ChevronLeft className="h-6 w-6 stroke-[2.2]" />
          </Link>
        )}
      </div>

      {/* Center: Stranger avatar + label */}
      <div className="flex flex-col items-center justify-center leading-tight">
        <div className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-[#1C1C1E] text-[#0A84FF]">
          {phase === 'searching' ? (
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#3A3A3C] border-t-[#8E8E93]" />
          ) : (
            <Globe2 className="h-4 w-4" />
          )}
        </div>
        <span className="mt-0.5 text-[11px] font-semibold text-white">Stranger</span>
        {phase !== 'searching' && (
          <span className="text-[10px] text-[#8E8E93]">{subtitle}</span>
        )}
      </div>

      {/* Right: Report + Next */}
      <div className="flex items-center justify-end gap-2">
        {canReport && <ReportDialog onSubmitReport={onSubmitReport} />}
        {phase === 'matched' && (
          <button
            type="button"
            disabled={isActionPending}
            onClick={onNextStranger}
            data-testid="next-stranger-btn"
            className="cursor-pointer px-1 py-1 text-[15px] font-medium text-[#0A84FF] transition-opacity hover:opacity-80 disabled:opacity-40"
          >
            Next
          </button>
        )}
      </div>
    </header>
  );
}
