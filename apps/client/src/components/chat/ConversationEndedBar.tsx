import { RefreshCw, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ChatEndedReason } from '@/types/chat.types';

interface ConversationEndedBarProps {
  reason: ChatEndedReason;
  onFindNew: () => void;
  onClearAndReturn: () => void;
}

const REASON_COPY: Record<Exclude<ChatEndedReason, null>, string> = {
  partner_left: 'The stranger has disconnected.',
  partner_next: 'The stranger moved on to a new chat.',
  self_left: 'You ended the conversation.',
  server_shutdown: 'Connection ended due to server restart.',
};

export function ConversationEndedBar({
  reason,
  onFindNew,
  onClearAndReturn,
}: ConversationEndedBarProps) {
  const headline = reason ? REASON_COPY[reason] : 'Conversation ended.';

  return (
    <div
      className="border-t border-zinc-200/80 bg-zinc-50 px-4 py-4 sm:px-6 dark:border-zinc-800/80 dark:bg-zinc-900/80"
      data-testid="conversation-ended-bar"
    >
      <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
        <div className="text-center sm:text-left">
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{headline}</p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Starting a new chat permanently clears this screen.
          </p>
        </div>

        <div className="flex w-full items-center gap-2 sm:w-auto">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClearAndReturn}
            className="flex-1 sm:flex-initial"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Chat
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={onFindNew}
            className="flex-1 sm:flex-initial"
            data-testid="new-stranger-btn"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            New Stranger
          </Button>
        </div>
      </div>
    </div>
  );
}
