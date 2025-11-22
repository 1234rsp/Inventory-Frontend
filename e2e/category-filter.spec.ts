import { test, expect } from '@playwright/test';

test.describe('Category filter', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('select#category-select');
  });

  test('shows only products from selected category', async ({ page }) => {
    // Get available categories from the dropdown
    const options = await page.locator('select#category-select option').allTextContents();
    // pick the first non-empty category
    const category = options.find((o) => o && o.trim() !== '');
    test.skip(!category, 'No categories available');

    // select category
    await page.selectOption('select#category-select', { label: category });

    // wait for table update
    await page.waitForTimeout(500);

    // fetch visible product rows
    const rows = page.locator('table#products-table tbody tr');
    const count = await rows.count();
    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      const catCell = rows.nth(i).locator('td').nth(3); // category column index
      await expect(catCell).toHaveText(category);
    }
  });
});
