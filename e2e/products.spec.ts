import { test, expect } from '@playwright/test';

/**
 * =============================================================================
 * E2E: products page with a MOCKED backend + cart interaction
 * =============================================================================
 *
 * Instead of depending on the live JSONPlaceholder API (flaky, network-bound),
 * we intercept the proxied `/api/posts` call with `page.route(...)` and return
 * deterministic fake data. This keeps the e2e test fast and reliable while still
 * exercising the real component, HTTP pipeline, and DOM.
 *
 * Then we click "Add to cart" and assert the cart badge in the nav updates —
 * proving the shared signal store works across components end-to-end.
 */
test.describe('products', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/posts', async (route) => {
      await route.fulfill({
        json: [
          { id: 1, userId: 1, title: 'Test Widget', body: 'A great widget' },
          { id: 2, userId: 1, title: 'Test Gadget', body: 'A neat gadget' },
        ],
      });
    });
  });

  test('renders mocked products and adds one to the cart', async ({ page }) => {
    await page.goto('/products');

    await expect(page.getByText('Test Widget')).toBeVisible();

    // Cart starts empty; add the first product.
    await page.getByRole('button', { name: 'Add to cart' }).first().click();

    // The nav cart badge should now show 1 item.
    await expect(page.locator('.actions .cart')).toContainText('1');
  });
});
