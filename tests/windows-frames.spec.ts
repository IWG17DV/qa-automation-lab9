import { test, expect } from '@playwright/test';

test.describe('Нові вкладки та фрейми', () => {

  test('відкриття посилання в новій вкладці', async ({ page, context }) => {
    await page.goto('/windows');

    const pagePromise = context.waitForEvent('page');
    await page.getByRole('link', { name: 'Click Here' }).click();
    const newPage = await pagePromise;

    await expect(newPage.locator('h3')).toHaveText('New Window');
    await expect(page.locator('h3'))
      .toHaveText('Opening a new window');

    await newPage.close();
  });

  test('введення тексту у вбудованому редакторі', async ({ page }) => {
    await page.goto('/iframe');

    const editor = page.frameLocator('#mce_0_ifr').locator('#tinymce');
    const text = 'Текст, уведений автотестом';

    await editor.fill(text);

    await expect(editor).toContainText(text);
  });

  test('перевірка тексту у вкладених фреймах', async ({ page }) => {
    await page.goto('/nested_frames');

    await expect(
      page.frameLocator('frame[name="frame-top"]')
        .frameLocator('frame[name="frame-left"]')
        .locator('body'),
    ).toHaveText('LEFT');
    await expect(
      page.frameLocator('frame[name="frame-top"]')
        .frameLocator('frame[name="frame-middle"]')
        .locator('body'),
    ).toHaveText('MIDDLE');
    await expect(
      page.frameLocator('frame[name="frame-top"]')
        .frameLocator('frame[name="frame-right"]')
        .locator('body'),
    ).toHaveText('RIGHT');
    await expect(
      page.frameLocator('frame[name="frame-bottom"]')
        .locator('body'),
    ).toHaveText('BOTTOM');
  });
});
