const { test, expect } = require('@playwright/test');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const app = pathToFileURL(path.resolve(__dirname, '../kedr_lite.html')).href;

test('500 ₽ — провайдер подтверждает одно списание', async ({ page }) => {
  // Штатный ответ симулятора: провайдер доступен, ответ не теряется.
  await page.addInitScript(() => { Math.random = () => 0.9; });
  await page.goto(app);
  await page.getByLabel('Сумма платежа').fill('500');
  await page.getByRole('button', { name: 'Оплатить' }).click();
  await expect(page.locator('#status')).toContainText('✅ Оплата прошла');
  await expect(page.locator('#total')).toHaveText('500');
});

test('50 001 ₽ — при превышении обоих лимитов интерфейс сообщает об отказе', async ({ page }) => {
  await page.goto(app);
  await page.getByLabel('Сумма платежа').fill('50001');
  await page.getByRole('button', { name: 'Оплатить' }).click();
  await expect(page.locator('#log')).toContainText('нет доступного провайдера');
  await expect(page.locator('#total')).toHaveText('0');
  await expect(page.locator('#status')).toContainText('Платёж не прошёл');
});
