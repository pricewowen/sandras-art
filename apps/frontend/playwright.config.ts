import { defineConfig, devices } from '@playwright/test';

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Prod gateway round-trips need more than the default 30s on CI. */
  timeout: process.env.CI ? 60_000 : 30_000,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    baseURL: 'http://localhost:3000',

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },

    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
  ],

  /* Standalone server after CI copies static + public next to server.js. */
  webServer: {
    command: 'node .next/standalone/server.js',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      PORT: process.env.PORT || '3000',
      HOSTNAME: process.env.HOSTNAME || '0.0.0.0',
      // Browser uses /api/v1; RSC + BFF proxy need the gateway at runtime.
      INTERNAL_API_URL: process.env.INTERNAL_API_URL || '',
      JWT_SECRET:
        process.env.JWT_SECRET ||
        'playwright-e2e-jwt-secret-at-least-32-chars',
      INTERNAL_SERVICE_SECRET:
        process.env.INTERNAL_SERVICE_SECRET ||
        'playwright-e2e-internal-secret',
      AUTH_SERVICE_URL: process.env.AUTH_SERVICE_URL || '',
      NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || '/api/v1',
      // Production build on http://localhost — Secure cookies would drop and break /admin.
      JWT_COOKIE_SECURE: process.env.JWT_COOKIE_SECURE || 'false',
    },
  },
});
