import React from 'react';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';

interface PageShellProps {
  children: React.ReactNode;
  onlineCount?: number | null;
}

export function PageShell({ children, onlineCount }: PageShellProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Header onlineCount={onlineCount} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
