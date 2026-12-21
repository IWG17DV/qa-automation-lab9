import { test, expect } from '@playwright/test';

test.describe('Початковий стан The Internet', () => {
  test('головна сторінка доступна для початку дослідження', async ({ page }) => {
    await page.goto('/');

    await expect(
      page.getByRole('heading', { name: 'Welcome to the-internet' }),
    ).toBeVisible();
  });
});
