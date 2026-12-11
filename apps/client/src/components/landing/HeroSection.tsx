import { ShieldCheck, Shuffle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FlagMarquee } from '@/components/landing/FlagMarquee';
import { Button } from '@/components/ui/button';

export function HeroSection() {
  return (
    <section className="flex flex-col items-center pt-2 pb-16 text-center">
      <FlagMarquee />

      <div className="mx-auto mt-10 max-w-2xl px-4 sm:mt-14 sm:px-6">
        <h1 className="font-serif text-[3.25rem] leading-[0.98] tracking-tight text-[#111111] sm:text-[5rem] dark:text-zinc-50">
          Say hi to
          <span className="block">
            someone{' '}
            <em className="italic text-[#007AFF] dark:text-[#0A84FF]">new.</em>
          </span>
        </h1>

        <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-zinc-500 sm:text-[15px] dark:text-zinc-400">
          Spontaneous 1-on-1 text conversations with strangers around the world. No accounts, no
          chat logs, zero trace.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg">
            <Link to="/chat?autostart=1" data-testid="hero-start-chat-btn">
              <Shuffle className="h-4 w-4" />
              Start Chatting
            </Link>
          </Button>

          <Button asChild variant="dark" size="lg">
            <Link to="/privacy">
              <ShieldCheck className="h-4 w-4" />
              Privacy &amp; Safety
            </Link>
          </Button>
        </div>

        <p className="mx-auto mt-5 max-w-xs text-[11px] leading-relaxed text-zinc-400 dark:text-zinc-500">
          For ages 18 and up. Keep personal info private and don&apos;t open links from strangers.
        </p>
      </div>
    </section>
  );
}
