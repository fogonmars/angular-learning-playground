import { test, expect } from '@playwright/test';

/**
 * =============================================================================
 * E2E: the auth guard protecting /dashboard
 * =============================================================================
 *
 * Verifies the FULL guard behavior a unit test can't fully prove: visiting a
 * guarded URL while logged out redirects home; logging in then grants access.
 */
test.describe('dashboard auth guard', () => {
  test('redirects to home when logged out', async ({ page }) => {
    await page.goto('/dashboard');
    // authGuard returns a UrlTree → we land on home with a query param.
    await expect(page).toHaveURL(/\/\?reason=login-required$/);
    await expect(page.getByText(/requires you to be logged in/i)).toBeVisible();
  });

  test('grants access after logging in', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Log in' }).click();
    await page.getByRole('link', { name: 'Dashboard' }).click();

    await expect(page).toHaveURL(/\/dashboard\/overview$/);
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  });
});
