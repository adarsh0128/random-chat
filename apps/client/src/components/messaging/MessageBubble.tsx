import type { ChatMessage } from '@/types/chat.types';
import { cn } from '@/utils/cn';

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function MessageBubble({ message }: { message: ChatMessage }) {
  if (message.sender === 'system') {
    return (
      <div className="my-2 flex justify-center px-4">
        <p className="rounded-full border border-zinc-200/80 bg-zinc-100/80 px-3.5 py-1 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          {message.content}
        </p>
      </div>
    );
  }

  const isOwn = message.sender === 'you';

  return (
    <div
      className={cn(
        'animate-message-in flex flex-col gap-1',
        isOwn ? 'items-end' : 'items-start'
      )}
      data-testid={isOwn ? 'message-own' : 'message-stranger'}
    >
      <div
        className={cn(
          'max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed break-words whitespace-pre-wrap sm:max-w-[70%]',
          isOwn
            ? 'rounded-br-md bg-teal-600 text-white dark:bg-teal-500 dark:text-zinc-950'
            : 'rounded-bl-md border border-zinc-200 bg-white text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100'
        )}
      >
        {message.content}
      </div>
      <div className="flex items-center gap-1.5 px-1 text-[11px] text-zinc-400 dark:text-zinc-500">
        <span>{isOwn ? 'You' : 'Stranger'}</span>
        <span>&middot;</span>
        <span>{formatTime(message.timestamp)}</span>
        {isOwn && message.status === 'sending' && <span>&middot; Sending</span>}
        {isOwn && message.status === 'failed' && (
          <span className="text-rose-500">&middot; Failed</span>
        )}
      </div>
    </div>
  );
}
