import { expect, test } from '@playwright/test';

test.describe('Driftline Anonymous Stranger Chat E2E', () => {
  test('complete two-stranger journey: queue, match, messaging, report, next stranger, and disconnect', async ({
    browser,
  }) => {
    const contextA = await browser.newContext();
    const contextB = await browser.newContext();

    const pageA = await contextA.newPage();
    const pageB = await contextB.newPage();

    try {
      // 1. User A opens homepage and clicks Start Chatting -> enters matchmaking queue
      await pageA.goto('/');
      await expect(pageA.getByText('Two strangers.')).toBeVisible();
      await pageA.getByTestId('hero-start-chat-btn').click();
      await expect(pageA).toHaveURL(/\/chat/);
      await expect(pageA.getByTestId('searching-screen')).toBeVisible();

      // 2. User B opens homepage and clicks Start Chatting -> matches with User A
      await pageB.goto('/');
      await pageB.getByTestId('hero-start-chat-btn').click();
      await expect(pageB).toHaveURL(/\/chat/);

      await expect(pageA.getByText('Stranger connected')).toBeVisible();
      await expect(pageB.getByText('Stranger connected')).toBeVisible();

      // 3. Real-time bidirectional text messages
      await pageA.getByTestId('message-input').fill('Hello from Stranger A!');
      await pageA.getByTestId('send-button').click();

      await expect(pageA.getByTestId('message-own').getByText('Hello from Stranger A!')).toBeVisible();
      await expect(pageB.getByTestId('message-stranger').getByText('Hello from Stranger A!')).toBeVisible();

      await pageB.getByTestId('message-input').fill('Hi back from Stranger B!');
      await pageB.getByTestId('send-button').click();

      await expect(pageB.getByTestId('message-own').getByText('Hi back from Stranger B!')).toBeVisible();
      await expect(pageA.getByTestId('message-stranger').getByText('Hi back from Stranger B!')).toBeVisible();

      // 4. Report submission
      await pageA.getByTestId('report-button').click();
      await expect(pageA.getByTestId('report-dialog')).toBeVisible();
      await pageA.getByLabel('Harassment').click();
      await pageA.getByTestId('report-explanation').fill('Automated E2E report test');
      await pageA.getByTestId('submit-report-btn').click();
      await expect(pageA.getByTestId('report-success')).toBeVisible();
      await pageA.getByRole('button', { name: 'Done' }).click();

      // 5. Next Stranger -> User B notified, User A returns to searching, then re-matches cleanly with cleared history
      await pageA.getByTestId('next-stranger-btn').click();
      await expect(pageA.getByTestId('searching-screen')).toBeVisible();
      await expect(pageB.getByTestId('conversation-ended-bar')).toBeVisible();
      await expect(pageB.getByText('The stranger moved on to a new chat.')).toBeVisible();

      await pageB.getByTestId('new-stranger-btn').click();
      await expect(pageA.getByText('Stranger connected')).toBeVisible();
      await expect(pageB.getByText('Stranger connected')).toBeVisible();

      // Verify previous chat history was cleared from UI state
      await expect(pageA.getByText('Hello from Stranger A!')).toHaveCount(0);
      await expect(pageB.getByText('Hi back from Stranger B!')).toHaveCount(0);

      // 6. Disconnect -> both sessions end conversation cleanly
      await pageA.getByTestId('disconnect-btn').click();
      await expect(pageA.getByText('You ended the conversation.')).toBeVisible();
      await expect(pageB.getByText('The stranger has disconnected.')).toBeVisible();
    } finally {
      await contextA.close();
      await contextB.close();
    }
  });

  test('supports mobile viewport responsiveness and legal routes after navigation', async ({
    browser,
  }) => {
    const mobileContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
    });
    const page = await mobileContext.newPage();

    try {
      await page.goto('/');
      const hasOverflowHome = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(hasOverflowHome).toBe(false);

      await page.getByRole('link', { name: 'Privacy' }).first().click();
      await expect(page).toHaveURL(/\/privacy/);
      await expect(page.getByText('Built to leave no trace')).toBeVisible();

      await page.getByRole('link', { name: 'Safety' }).first().click();
      await expect(page).toHaveURL(/\/safety/);
      await expect(page.getByText('Stay anonymous, stay safe')).toBeVisible();

      await page.getByRole('link', { name: 'Terms' }).first().click();
      await expect(page).toHaveURL(/\/terms/);
      await expect(page.getByText('Simple rules for respectful conversations')).toBeVisible();

      await page.goto('/chat');
      await expect(page.getByTestId('idle-screen')).toBeVisible();
      const hasOverflowChat = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(hasOverflowChat).toBe(false);
    } finally {
      await mobileContext.close();
    }
  });
});
