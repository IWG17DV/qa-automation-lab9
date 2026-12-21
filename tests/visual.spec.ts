import { expect, test } from '@playwright/test';

test('стабільна сторінка списку dropdown', { tag: '@visual' }, async ({ page }) => {
  await page.goto('/dropdown');

  await expect(page).toHaveScreenshot('dropdown.png', {
    fullPage: true,
    animations: 'disabled',
    maxDiffPixelRatio: 0.01,
  });
});
