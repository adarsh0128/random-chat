import { PageShell } from '@/components/layout/PageShell';
import { Separator } from '@/components/ui/separator';

export function Terms() {
  return (
    <PageShell>
      <article className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6 sm:py-16">
        <header className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-wider text-teal-600 dark:text-teal-400">
            Terms of Use
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Simple rules for respectful conversations
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            By using Driftline, you agree to these community and platform terms.
          </p>
        </header>

        <Separator />

        <section className="space-y-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          <h2 className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-100">
            1. Eligibility
          </h2>
          <p>
            You must be at least 18 years old (or the age of majority in your jurisdiction) to use
            anonymous stranger chat services.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          <h2 className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-100">
            2. Prohibited conduct
          </h2>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>Harassment, hate speech, threats, or non-consensual sexual content.</li>
            <li>Spam, automated bots, phishing links, or commercial solicitation.</li>
            <li>Impersonation, scams, or sharing illegal material.</li>
            <li>Attempting to bypass rate limits, disrupt matchmaking, or attack the service.</li>
          </ul>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          <h2 className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-100">
            3. Service availability
          </h2>
          <p>
            Matchmaking and active rooms are held in temporary server memory. Scheduled updates or
            server restarts will end active sessions immediately without recovery of messages.
          </p>
        </section>
      </article>
    </PageShell>
  );
}
