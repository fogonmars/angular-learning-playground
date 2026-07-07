import { defineConfig, devices } from '@playwright/test';

/**
 * =============================================================================
 * E2E (END-TO-END) TEST CONFIG — Playwright
 * =============================================================================
 *
 * WHAT E2E TESTS ARE
 * ------------------
 * E2E tests drive the REAL app in a REAL browser like a user would: they open
 * pages, click links, type into forms, and assert on what's visible. They test
 * the whole stack integrated (routing, rendering, guards, HTTP) — the top of the
 * testing pyramid. Slower and more brittle than unit tests, but they catch
 * problems no unit test can (real navigation, real DOM, real browser quirks).
 *
 * WHY PLAYWRIGHT
 * --------------
 * Fast, cross-browser (Chromium/Firefox/WebKit), great debugging (trace viewer,
 * `--ui` mode), auto-waiting assertions. Cypress is a popular alternative; see
 * the README "Testing" section for the comparison.
 *
 * HOW IT RUNS
 * -----------
 *  - `webServer` boots the app (via `npm start`, the dev server + proxy) before
 *    the tests, and reuses an already-running server locally.
 *  - `baseURL` lets specs use relative paths like `page.goto('/')`.
 *
 * FIRST-TIME SETUP: `npx playwright install` downloads the browser binaries.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 2 : 0,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:4200',
    trace: 'on-first-retry', // record a trace when a test is retried
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    // Uncomment to also run cross-browser:
    // { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    // { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
  webServer: {
    command: 'npm start',
    url: 'http://localhost:4200',
    reuseExistingServer: !process.env['CI'],
    timeout: 120_000,
  },
});
