import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChatWorkspace } from '@/components/chat/ChatWorkspace';
import { useMatchmaking } from '@/hooks/useMatchmaking';
import { useSocket } from '@/hooks/useSocket';

export function Chat() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { connectSocket } = useSocket();
  const { startSearching } = useMatchmaking();
  const autoStartedRef = useRef(false);

  useEffect(() => {
    connectSocket();

    if (searchParams.get('autostart') === '1' && !autoStartedRef.current) {
      autoStartedRef.current = true;
      startSearching();
      setSearchParams({}, { replace: true });
    }
  }, [connectSocket, searchParams, setSearchParams, startSearching]);

  return <ChatWorkspace />;
}
