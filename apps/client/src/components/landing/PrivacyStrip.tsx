import { EyeOff, KeyRound, Trash2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const PILLARS = [
  {
    icon: KeyRound,
    title: 'No accounts or profiles',
    description:
      'Skip emails, phone numbers, and usernames. Your session exists only as a temporary in-memory socket connection.',
  },
  {
    icon: Trash2,
    title: 'Zero chat history',
    description:
      'Messages are relayed in real time and never written to a database. Ending a conversation clears it immediately.',
  },
  {
    icon: EyeOff,
    title: 'Private by architecture',
    description:
      'Strangers never see your IP address or internal session ID. Only you decide what you type.',
  },
];

export function PrivacyStrip() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="grid gap-4 md:grid-cols-3">
        {PILLARS.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title} className="transition-colors hover:border-zinc-300 dark:hover:border-zinc-700">
              <CardContent className="space-y-3 p-6">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-teal-200/80 bg-teal-50 text-teal-700 dark:border-teal-900/60 dark:bg-teal-950/60 dark:text-teal-300">
                  <Icon className="h-4 w-4" />
                </div>
                <h2 className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  {item.title}
                </h2>
                <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {item.description}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
