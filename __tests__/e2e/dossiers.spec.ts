import { test, expect } from '@playwright/test';

test.describe('Strategic Stakeholder Dossiers (dossiers.spec.ts)', () => {
  test('Draft dossier does not fabricate a signed record', async ({ page }) => {
    await page.goto('/dossiers');

    // Handle authentication redirect if running in protected mode
    if (page.url().includes('/auth/login')) {
      const emailField = page.locator('input[type="email"]');
      if (await emailField.isVisible()) {
        await emailField.fill('director@matjhabeng.gov.za');
        await page.click('button[type="submit"]');
      }
      await page.goto('/dossiers');
    }

    await expect(page.getByTestId('signature-block')).toHaveCount(0);
    await expect(page.getByTestId('signed-record-banner')).toHaveCount(0);
    await expect(page.getByTestId('dossier-feedback')).toContainText('No signature can be saved');
  });

  test('Print button triggers window.print', async ({ page }) => {
    await page.goto('/dossiers');

    // Mock window.print in page context
    await page.evaluate(() => {
      (window as any).__printTriggered = false;
      window.print = () => {
        (window as any).__printTriggered = true;
      };
    });

    // Click print current dossier button
    const printButton = page.locator('[data-testid="page-print-button"]');
    await expect(printButton).toBeVisible();
    await printButton.click();

    // Verify window.print was triggered
    const printTriggered = await page.evaluate(() => (window as any).__printTriggered);
    expect(printTriggered).toBe(true);
  });
});
