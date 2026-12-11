import React, { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MAX_MESSAGE_LENGTH } from '@/utils/constants';

interface MessageInputProps {
  disabled: boolean;
  onSend: (text: string) => boolean;
  onTyping: (isTyping: boolean) => void;
}

export function MessageInput({ disabled, onSend, onTyping }: MessageInputProps) {
  const [draft, setDraft] = useState('');
  const typingTimeoutRef = useRef<number | null>(null);
  const isTypingRef = useRef(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!disabled) {
      textareaRef.current?.focus();
    } else {
      setDraft('');
    }
  }, [disabled]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        window.clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  const stopTyping = () => {
    if (isTypingRef.current) {
      isTypingRef.current = false;
      onTyping(false);
    }
    if (typingTimeoutRef.current) {
      window.clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value.slice(0, MAX_MESSAGE_LENGTH);
    setDraft(value);

    if (disabled) return;

    if (value.trim().length > 0) {
      if (!isTypingRef.current) {
        isTypingRef.current = true;
        onTyping(true);
      }
      if (typingTimeoutRef.current) {
        window.clearTimeout(typingTimeoutRef.current);
      }
      typingTimeoutRef.current = window.setTimeout(() => {
        stopTyping();
      }, 1500);
    } else {
      stopTyping();
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (disabled || !draft.trim()) return;

    const sent = onSend(draft);
    if (sent) {
      setDraft('');
      stopTyping();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const remaining = MAX_MESSAGE_LENGTH - draft.length;

  return (
    <form
      onSubmit={handleSubmit}
      className="border-t border-zinc-200/80 bg-white px-3 py-3 sm:px-5 dark:border-zinc-800/80 dark:bg-zinc-950"
    >
      <div className="flex items-end gap-2">
        <div className="relative flex-1">
          <textarea
            ref={textareaRef}
            rows={1}
            value={draft}
            disabled={disabled}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder={
              disabled ? 'Connect with a stranger to start typing...' : 'Type a message...'
            }
            aria-label="Message input"
            data-testid="message-input"
            className="max-h-32 min-h-[44px] w-full resize-none rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus-visible:border-teal-500 focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus-visible:bg-zinc-950"
          />
          {draft.length > MAX_MESSAGE_LENGTH - 150 && (
            <span className="pointer-events-none absolute right-2.5 bottom-2 font-mono text-[10px] text-zinc-400">
              {remaining}
            </span>
          )}
        </div>
        <Button
          type="submit"
          disabled={disabled || draft.trim().length === 0}
          className="h-[44px] shrink-0 px-4"
          data-testid="send-button"
          aria-label="Send message"
        >
          <Send className="h-4 w-4" />
          <span className="hidden sm:inline">Send</span>
        </Button>
      </div>
    </form>
  );
}
