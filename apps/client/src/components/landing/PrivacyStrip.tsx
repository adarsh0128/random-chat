import { EyeOff, KeyRound, Trash2 } from 'lucide-react';

const PILLARS = [
  {
    icon: KeyRound,
    title: 'No accounts or profiles',
    description:
      'Skip emails, phone numbers, and usernames. Your session lives only in temporary memory.',
  },
  {
    icon: Trash2,
    title: 'Zero chat history',
    description:
      'Messages are relayed live in memory and never saved to a database. Leaving clears everything.',
  },
  {
    icon: EyeOff,
    title: 'Anonymous by design',
    description:
      'Strangers never see your IP address or private session ID. Text-only worldwide matching.',
  },
];

export function PrivacyStrip() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {PILLARS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-black/6 bg-white/80 p-5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900/70"
            >
              <div className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#007AFF]/10 text-[#007AFF] dark:bg-[#0A84FF]/15 dark:text-[#0A84FF]">
                <Icon className="h-4 w-4" />
              </div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {item.title}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
