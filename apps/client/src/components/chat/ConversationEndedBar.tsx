import type { ChatEndedReason } from '@/types/chat.types';

interface ConversationEndedBarProps {
  reason: ChatEndedReason;
  onFindNew: () => void;
  onClearAndReturn: () => void;
}

const REASON_COPY: Record<Exclude<ChatEndedReason, null>, string> = {
  partner_left: 'Stranger left',
  partner_next: 'Stranger moved on to a new chat',
  self_left: 'You ended the conversation',
  server_shutdown: 'Session ended due to server restart',
};

export function ConversationEndedBar({
  reason,
  onFindNew,
  onClearAndReturn,
}: ConversationEndedBarProps) {
  const headline = reason ? REASON_COPY[reason] : 'Conversation ended';

  return (
    <div
      className="flex flex-col items-center gap-3 bg-black px-4 pt-3 pb-7 text-center"
      data-testid="conversation-ended-bar"
    >
      <p className="text-xs text-[#8E8E93]">{headline}</p>

      <button
        type="button"
        onClick={onFindNew}
        data-testid="new-stranger-btn"
        className="cursor-pointer rounded-full bg-[#0A84FF] px-8 py-2.5 text-[15px] font-semibold text-white transition-all hover:bg-[#0070E0] active:scale-[0.98]"
      >
        New chat
      </button>

      <button
        type="button"
        onClick={onClearAndReturn}
        className="cursor-pointer text-[13px] font-medium text-[#0A84FF] transition-opacity hover:opacity-80"
      >
        Clear chat
      </button>
    </div>
  );
}
