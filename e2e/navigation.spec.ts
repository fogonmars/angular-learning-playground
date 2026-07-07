import { test, expect } from '@playwright/test';

/**
 * =============================================================================
 * E2E: navigation & routing
 * =============================================================================
 *
 * Drives the real app: loads the home page, clicks nav links, and asserts the
 * URL + visible heading change. This exercises the Router, lazy-loaded routes,
 * and rendering end-to-end.
 *
 * Playwright's `expect(locator).toBeVisible()` AUTO-WAITS, so we don't need
 * manual sleeps — it retries until the element appears or times out.
 */
test.describe('navigation', () => {
  test('home page renders the concept grid', async ({ page }) => {
    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: 'Angular Learning Playground' }),
    ).toBeVisible();
  });

  test('navigates to the RxJS page via the nav', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'RxJS', exact: true }).click();
    await expect(page).toHaveURL(/\/rxjs$/);
    await expect(page.getByRole('heading', { name: 'RxJS' })).toBeVisible();
  });

  test('unknown routes show the 404 page', async ({ page }) => {
    await page.goto('/this-route-does-not-exist');
    await expect(page.getByRole('heading', { name: '404' })).toBeVisible();
  });
});
