import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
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

  const canSend = !disabled && draft.trim().length > 0;
  const remaining = MAX_MESSAGE_LENGTH - draft.length;

  return (
    <form onSubmit={handleSubmit} className="bg-black px-3 pt-1 pb-4 sm:px-6 sm:pb-6">
      <div className="mx-auto flex w-full max-w-2xl items-center gap-2 rounded-full border border-[#2C2C2E] bg-black py-1.5 pr-1.5 pl-4 transition-colors focus-within:border-[#48484A]">
        <textarea
          ref={textareaRef}
          rows={1}
          value={draft}
          disabled={disabled}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Message"
          aria-label="Message input"
          data-testid="message-input"
          className="max-h-28 min-h-[26px] flex-1 resize-none bg-transparent py-1 text-[15px] leading-snug text-white placeholder:text-[#636366] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        />
        {draft.length > MAX_MESSAGE_LENGTH - 150 && (
          <span className="font-mono text-[10px] text-[#8E8E93]">{remaining}</span>
        )}
        <button
          type="submit"
          disabled={!canSend}
          data-testid="send-button"
          aria-label="Send message"
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#0A84FF] text-white transition-all hover:bg-[#0070E0] disabled:cursor-default disabled:bg-[#1C1C1E] disabled:text-[#48484A]"
        >
          <ArrowUp className="h-4 w-4 stroke-[2.4]" />
        </button>
      </div>
    </form>
  );
}
