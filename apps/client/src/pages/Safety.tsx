import { Link } from 'react-router-dom';
import { PageShell } from '@/components/layout/PageShell';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

export function Safety() {
  return (
    <PageShell>
      <article className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6 sm:py-16">
        <header className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-wider text-teal-600 dark:text-teal-400">
            Safety Guidelines
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Stay anonymous, stay safe
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Random chat connects you with people you do not know. Use these practices in every
            session.
          </p>
        </header>

        <Separator />

        <section className="space-y-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          <h2 className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Protect your personal information
          </h2>
          <p>
            Never share your full name, home or school address, phone number, social media handles,
            passwords, or financial details with strangers.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          <h2 className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Leave or skip anytime
          </h2>
          <p>
            If a conversation makes you uncomfortable, click <strong>Next Stranger</strong> to
            immediately end the current room and find someone new, or click{' '}
            <strong>Disconnect</strong> to stop chatting altogether.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          <h2 className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Report harmful behavior
          </h2>
          <p>
            Use the <strong>Report</strong> button in the chat header during or right after a
            session to flag spam, harassment, inappropriate content, or suspicious activity.
          </p>
        </section>

        <div className="pt-2">
          <Button asChild>
            <Link to="/chat">Open Chat Workspace</Link>
          </Button>
        </div>
      </article>
    </PageShell>
  );
}
