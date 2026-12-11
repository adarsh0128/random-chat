import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 45_000,
  expect: {
    timeout: 10_000,
  },
  fullyParallel: false,
  retries: 0,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
      },
    },
  ],
  webServer: process.env.E2E_EXTERNAL_SERVERS
    ? undefined
    : [
        {
          command: 'node apps/server/dist/server.js',
          url: 'http://localhost:4000/health',
          reuseExistingServer: !process.env.CI,
          env: {
            PORT: '4000',
            NODE_ENV: 'test',
            CLIENT_URL: 'http://localhost:5173',
            ALLOWED_ORIGINS: 'http://localhost:5173',
            MAX_CONNECTIONS_PER_IP: '100',
          },
        },
        {
          command: 'node node_modules/vite/bin/vite.js preview apps/client --port 5173',
          url: 'http://localhost:5173',
          reuseExistingServer: !process.env.CI,
        },
      ],
});
