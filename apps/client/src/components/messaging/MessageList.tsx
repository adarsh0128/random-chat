import { useEffect, useRef } from 'react';
import { MessageBubble } from '@/components/messaging/MessageBubble';
import { TypingIndicator } from '@/components/messaging/TypingIndicator';
import type { ChatMessage } from '@/types/chat.types';

interface MessageListProps {
  messages: ChatMessage[];
  partnerTyping: boolean;
}

export function MessageList({ messages, partnerTyping }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'end' });
  }, [messages.length, partnerTyping]);

  return (
    <div
      className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-end space-y-2 overflow-y-auto px-4 py-4 sm:px-6"
      data-testid="message-list"
      aria-live="polite"
    >
      <div className="mt-auto space-y-2">
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        {partnerTyping && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
