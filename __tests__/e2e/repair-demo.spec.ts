import { expect, test } from '@playwright/test';

test('the training login and offline repair never submit staff requests', async ({ page, context }) => {
  const writes: string[] = [];
  page.on('request', (request) => {
    if (request.method() !== 'GET' || /\/auth\/v1\//.test(request.url())) writes.push(request.method());
  });
  await page.goto('/demo.html');
  await expect(page.locator('#ready')).toContainText('Ready offline', { timeout: 60000 });
  expect(await page.evaluate(() => navigator.serviceWorker.controller?.state)).toBe('activated');
  await page.getByLabel('Demo email').fill('demo@civic.example');
  await page.getByLabel('Demo PIN').fill('0000');
  await page.locator('#login button').click();
  await expect(page.getByRole('alert')).toContainText('retry');
  await page.locator('#fill').click();
  await page.locator('#login button').click();
  await page.locator('#next').click();
  await page.locator('#crew').selectOption({ index: 1 });
  await page.locator('#next').click();
  await context.setOffline(true);
  const proofs = page.getByRole('checkbox');
  await proofs.first().check();
  await page.reload();
  await expect(proofs.first()).toBeChecked();
  await expect(page.locator('#panel')).toContainText('Central crew');
  await page.locator('#next').click();
  await expect(page.getByRole('alert')).toContainText('all three');
  await proofs.nth(1).check();
  await proofs.nth(2).check();
  await page.locator('#next').click();
  await page.locator('#return').click();
  await expect(proofs.nth(1)).not.toBeChecked();
  await proofs.nth(1).check();
  await page.locator('#next').click();
  await page.locator('#next').click();
  await expect(page.locator('#panel')).toContainText('Revised pressure test accepted');
  await context.setOffline(false);
  await page.reload();
  await expect(page.locator('#panel')).toContainText('3 of 3 records accepted');
  await page.locator('#signout').click();
  await expect(page.locator('#login')).toBeVisible();
  expect(writes).toEqual([]);
});

test('invalid email callback stays on the staff form and offers a demo', async ({ page }) => {
  await page.goto('/auth/callback?redirectTo=//example.invalid');
  await expect(page).toHaveURL(/\/auth\/login\?error=link&redirectTo=%2Ffield$/);
  await expect(page.locator('p[role=alert]')).toContainText('fresh link');
  await page.getByRole('link', { name: 'Open simulation' }).click();
  await expect(page.locator('#login')).toBeVisible();
});
