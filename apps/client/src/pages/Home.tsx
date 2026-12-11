import { useEffect, useState } from 'react';
import { HeroSection } from '@/components/landing/HeroSection';
import { PrivacyStrip } from '@/components/landing/PrivacyStrip';
import { SafetyHighlights } from '@/components/landing/SafetyHighlights';
import { PageShell } from '@/components/layout/PageShell';
import { fetchHealth } from '@/services/api.service';

export function Home() {
  const [onlineCount, setOnlineCount] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    fetchHealth()
      .then((res) => {
        if (active && res.ok) {
          setOnlineCount(res.stats.onlineUsers);
        }
      })
      .catch(() => {
        // Ignore silent background health fetch failures on landing page
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <PageShell onlineCount={onlineCount}>
      <HeroSection />
      <PrivacyStrip />
      <SafetyHighlights />
    </PageShell>
  );
}
