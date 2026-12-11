import type { ChatMessage } from '@/types/chat.types';
import { cn } from '@/utils/cn';

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function MessageBubble({ message }: { message: ChatMessage }) {
  if (message.sender === 'system') {
    return (
      <div className="my-4 flex flex-col items-center justify-center px-4 text-center">
        <span className="text-[11px] font-medium text-[#636366]">
          Today {formatTime(message.timestamp)}
        </span>
        <p className="mt-1 text-xs leading-relaxed text-[#636366]">
          Stay anonymous: no personal info, no links.
          <span className="block">Tap Next to leave anytime.</span>
        </p>
      </div>
    );
  }

  const isOwn = message.sender === 'you';

  return (
    <div
      className={cn(
        'animate-message-in flex flex-col gap-0.5',
        isOwn ? 'items-end' : 'items-start'
      )}
      data-testid={isOwn ? 'message-own' : 'message-stranger'}
    >
      <div
        className={cn(
          'max-w-[80%] rounded-[20px] px-4 py-2 text-[15px] leading-snug break-words whitespace-pre-wrap sm:max-w-[66%]',
          isOwn
            ? 'rounded-br-[6px] bg-[#0A84FF] text-white'
            : 'rounded-bl-[6px] bg-[#262629] text-white'
        )}
      >
        {message.content}
      </div>
      {isOwn && message.status === 'failed' && (
        <span className="px-2 text-[11px] text-rose-400">Failed to send</span>
      )}
    </div>
  );
}
