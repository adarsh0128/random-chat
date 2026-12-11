import { PageShell } from '@/components/layout/PageShell';
import { Separator } from '@/components/ui/separator';

export function Privacy() {
  return (
    <PageShell>
      <article className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6 sm:py-16">
        <header className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-wider text-teal-600 dark:text-teal-400">
            Privacy Policy
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Built to leave no trace
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Driftline collects the bare minimum transient state needed to route real-time text
            messages between two strangers.
          </p>
        </header>

        <Separator />

        <section className="space-y-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          <h2 className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-100">
            1. What we never collect or store
          </h2>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>No user accounts, names, email addresses, phone numbers, or profiles.</li>
            <li>No chat message logs, conversation histories, or room archives.</li>
            <li>No audio or video streams (Driftline is strictly text-only).</li>
            <li>No exposure of IP addresses to other participants.</li>
          </ul>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          <h2 className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-100">
            2. Ephemeral session &amp; matchmaking state
          </h2>
          <p>
            When you open the chat workspace, the server assigns a temporary random session token
            in memory for the lifetime of your WebSocket connection. When you click Next Stranger,
            Disconnect, or close the tab, your temporary room and session are removed immediately.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          <h2 className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-100">
            3. Safety reports &amp; retention
          </h2>
          <p>
            If you submit a safety report, only the selected reason, optional explanation you type,
            an opaque incident reference, submission timestamp, and limited technical metadata are
            stored. Reports are never linked to your identity, exclude chat transcripts, and are
            automatically purged after 30 days.
          </p>
        </section>
      </article>
    </PageShell>
  );
}
