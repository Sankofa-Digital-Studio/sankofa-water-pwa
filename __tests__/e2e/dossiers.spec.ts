import { test, expect } from '@playwright/test';

test.describe('Strategic Stakeholder Dossiers (dossiers.spec.ts)', () => {
  test('Dossier signing form submits correctly', async ({ page }) => {
    await page.route('**/api/v1/dossiers/sign', route => {
      const request = route.request().postDataJSON();
      return route.fulfill({ json: { success: true, signature: {
        ...request, id: 1, refCode: 'SKF-SYNTHETIC', ipHash: 'a'.repeat(64), signedAt: new Date().toISOString(),
      } } });
    });
    await page.goto('/dossiers');

    // Locate signature block
    const signatureBlock = page.locator('[data-testid="signature-block"]');
    await expect(signatureBlock).toBeVisible();

    // Fill in LOI signatory fields
    await page.fill('[data-testid="input-signatory-name"]', 'Synthetic Reviewer');
    await page.fill('[data-testid="input-signatory-title"]', 'Chief Financial Officer');
    await page.fill('[data-testid="input-signatory-email"]', 'reviewer@example.invalid');

    await page.getByTestId('input-department').fill('Synthetic department');
    // Submit LOI signature
    await page.getByTestId('submit-signature-btn').click();

    // Verify cryptographic signed record banner is displayed
    const signedBanner = page.locator('[data-testid="signed-record-banner"]');
    await expect(signedBanner).toBeVisible();
    await expect(signedBanner).toContainText('Synthetic Reviewer');
    await expect(signedBanner).toContainText('Chief Financial Officer');
  });

  test('Print button triggers window.print', async ({ page }) => {
    await page.goto('/dossiers');

    // Mock window.print in page context
    await page.evaluate(() => {
      (window as Window & { __printTriggered?: boolean }).__printTriggered = false;
      window.print = () => {
        (window as Window & { __printTriggered?: boolean }).__printTriggered = true;
      };
    });

    // Click print current dossier button
    const printButton = page.locator('[data-testid="page-print-button"]');
    await expect(printButton).toBeVisible();
    await printButton.click();

    // Verify window.print was triggered
    const printTriggered = await page.evaluate(() => (window as Window & { __printTriggered?: boolean }).__printTriggered);
    expect(printTriggered).toBe(true);
  });
});
