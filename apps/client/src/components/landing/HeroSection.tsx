import { ArrowRight, Globe2, MessageSquareText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

interface HeroSectionProps {
  onlineCount?: number | null;
}

export function HeroSection({ onlineCount }: HeroSectionProps) {
  return (
    <section className="mx-auto max-w-4xl px-4 pb-14 pt-16 text-center sm:px-6 sm:pt-24">
      <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-600 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
        <span className="h-2 w-2 rounded-full bg-teal-500" />
        <span>
          Worldwide anonymous text chat
          {typeof onlineCount === 'number' && onlineCount > 0
            ? ` · ${onlineCount} online now`
            : ''}
        </span>
      </div>

      <h1 className="font-display text-4xl font-bold tracking-tight text-zinc-900 sm:text-6xl dark:text-zinc-50">
        Two strangers.
        <span className="block text-teal-600 dark:text-teal-400">Zero trace.</span>
      </h1>

      <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400">
        Start a spontaneous, 1-on-1 text conversation with someone random anywhere in the world.
        No sign-up, no profiles, no video, and nothing saved when you leave.
      </p>

      <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Button asChild size="lg" className="w-full sm:w-auto">
          <Link to="/chat?autostart=1" data-testid="hero-start-chat-btn">
            Start Chatting
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
          <Link to="/privacy">How Privacy Works</Link>
        </Button>
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-zinc-500 dark:text-zinc-400">
        <span className="inline-flex items-center gap-1.5">
          <MessageSquareText className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
          Text-only rooms
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Globe2 className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
          Random worldwide pairing
        </span>
        <span>Instant Next Stranger &amp; Disconnect</span>
      </div>
    </section>
  );
}
