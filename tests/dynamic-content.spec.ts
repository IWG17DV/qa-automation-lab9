import { test, expect } from '@playwright/test';

test(
  'елемент з’являється після динамічного завантаження',
  { tag: '@smoke' },
  async ({ page }) => {
    await test.step('Відкрити сторінку динамічного завантаження', async () => {
      await page.goto('/dynamic_loading/2');
    });
    await test.step('Запустити завантаження', async () => {
      await page.getByRole('button', { name: 'Start' }).click();
    });
    await test.step('Перевірити фінальний стан сторінки', async () => {
      await expect(page.locator('#finish'))
        .toBeVisible({ timeout: 15_000 });
      await expect(page.locator('#finish')).toHaveText('Hello World!');
      await expect(page.locator('#loading')).toBeHidden();
    });
  },
);
