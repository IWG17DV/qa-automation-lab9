import { expect, test } from '@playwright/test';

test('відхиляє вхід із невідомим користувачем', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username').fill('unknown-user-for-lab10');
  await page.getByLabel('Password').fill('invalid-password');
  await page.getByRole('button', { name: 'Login' }).click();

  await expect(page.locator('#flash'))
    .toContainText('Your username is invalid!');
});
