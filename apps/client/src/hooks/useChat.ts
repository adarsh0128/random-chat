import { useChatContext } from '@/context/ChatContext';

export function useChat() {
  const {
    phase,
    messages,
    partnerTyping,
    errorBanner,
    sendMessage,
    notifyTyping,
    submitReport,
    clearErrorBanner,
  } = useChatContext();

  return {
    phase,
    messages,
    partnerTyping,
    errorBanner,
    sendMessage,
    notifyTyping,
    submitReport,
    clearErrorBanner,
  };
}
