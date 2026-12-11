import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { MessageList } from '@/components/messaging/MessageList';
import { Home } from '@/pages/Home';

describe('Frontend UI components', () => {
  it('renders the landing page with branding, headline, Start Chatting CTA, and footer links', () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    expect(screen.getByText(/Two strangers\./i)).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Start Chatting/i }).length).toBeGreaterThanOrEqual(
      1
    );
    expect(screen.getAllByRole('link', { name: /Privacy/i }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole('link', { name: /Safety/i }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('link', { name: /Terms/i })).toBeInTheDocument();
  });

  it('renders chat messages strictly as escaped text (XSS safe)', () => {
    render(
      <MessageList
        partnerTyping={false}
        messages={[
          {
            id: '1',
            sender: 'stranger',
            content: '<script>alert("xss")</script>',
            timestamp: Date.now(),
          },
        ]}
      />
    );

    expect(screen.getByText('<script>alert("xss")</script>')).toBeInTheDocument();
    expect(document.querySelector('script')).toBeNull();
  });
});
