export function TypingIndicator() {
  return (
    <div className="flex items-center px-1 py-1" aria-label="Stranger is typing">
      <span className="inline-flex items-center gap-1 rounded-[20px] rounded-bl-[6px] bg-[#262629] px-3.5 py-2.5">
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#8E8E93] [animation-delay:-0.2s]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#8E8E93] [animation-delay:-0.1s]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#8E8E93]" />
      </span>
    </div>
  );
}
