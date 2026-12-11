import { useChatContext } from '@/context/ChatContext';

export function useSocket() {
  const { connectionStatus, connectionError, onlineCount, connectSocket } = useChatContext();
  return {
    connectionStatus,
    connectionError,
    onlineCount,
    connectSocket,
  };
}
