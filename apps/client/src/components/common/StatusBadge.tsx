import { Badge } from '@/components/ui/badge';
import type { ChatPhase, ConnectionStatus } from '@/types/chat.types';

interface StatusBadgeProps {
  connectionStatus: ConnectionStatus;
  phase: ChatPhase;
}

export function StatusBadge({ connectionStatus, phase }: StatusBadgeProps) {
  if (connectionStatus === 'error') {
    return (
      <Badge variant="rose">
        <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
        Connection error
      </Badge>
    );
  }

  if (connectionStatus === 'reconnecting' || connectionStatus === 'connecting') {
    return (
      <Badge variant="amber">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-500" />
        {connectionStatus === 'reconnecting' ? 'Reconnecting' : 'Connecting'}
      </Badge>
    );
  }

  if (phase === 'matched') {
    return (
      <Badge variant="teal">
        <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
        Stranger connected
      </Badge>
    );
  }

  if (phase === 'searching') {
    return (
      <Badge variant="amber">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-500" />
        Searching
      </Badge>
    );
  }

  if (phase === 'ended') {
    return (
      <Badge variant="neutral">
        <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
        Chat ended
      </Badge>
    );
  }

  return (
    <Badge variant="neutral">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
      Ready
    </Badge>
  );
}
