import { useChatContext } from '@/context/ChatContext';

export function useMatchmaking() {
  const {
    phase,
    endedReason,
    isActionPending,
    startSearching,
    cancelSearching,
    nextStranger,
    disconnectChat,
    resetConversation,
  } = useChatContext();

  return {
    phase,
    endedReason,
    isActionPending,
    startSearching,
    cancelSearching,
    nextStranger,
    disconnectChat,
    resetConversation,
  };
}
