export function TypingIndicator() {
  return (
    <div className="flex items-center gap-2 px-1 py-1 text-xs text-zinc-500 dark:text-zinc-400">
      <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-800 dark:bg-zinc-900">
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:-0.2s]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:-0.1s]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400" />
      </span>
      <span>Stranger is typing</span>
    </div>
  );
}
