/**
 * Playwright: smoke, feature and accessibility (axe) tests against a BUILT site.
 *
 *   npm run test:smoke      → build in dist/ (flags as configured), every page at 360px and 1280px
 *   npm run test:a11y       → axe WCAG 2.2 AA on every page and on interactive states
 *   npm run test:features   → builds with every V3 flag on (tests/.dist-features) and runs all suites
 *
 * Uses the installed Google Chrome (no browser download). On CI without Chrome:
 *   PW_CHANNEL=bundled npx playwright install chromium && npm run test:smoke
 *
 * DIST_DIR picks the build to serve; V3_FEATURES must match what that build was made with
 * (the npm scripts set both), because tests read src/config/features.ts to know what to expect.
 */
import { defineConfig } from '@playwright/test';

const DIST = process.env.DIST_DIR ?? 'dist';
const PORT = Number(process.env.TEST_PORT ?? 4343);
const channel = process.env.PW_CHANNEL === 'bundled' ? undefined : (process.env.PW_CHANNEL ?? 'chrome');

export default defineConfig({
  testDir: 'tests',
  outputDir: 'tests/.results',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { outputFolder: 'tests/.report', open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    channel,
    trace: 'retain-on-failure',
    // Never let a test reach the network beyond the local server.
    serviceWorkers: 'block',
  },
  projects: [
    { name: 'unit', testMatch: /unit\.spec\.ts/ },
    {
      name: 'mobile-360',
      testIgnore: /unit\.spec\.ts/,
      use: { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
    },
    {
      name: 'desktop-1280',
      testIgnore: /unit\.spec\.ts/,
      use: { viewport: { width: 1280, height: 800 } },
    },
  ],
  webServer: {
    command: `node scripts/serve.mjs ${DIST} ${PORT}`,
    url: `http://localhost:${PORT}/`,
    reuseExistingServer: false,
    stdout: 'ignore',
  },
});
