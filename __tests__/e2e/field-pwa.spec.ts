import { test, expect } from '@playwright/test';

test.describe('Field Anti-Ghost-Work PWA (field-pwa.spec.ts)', () => {
  test('Stage advance blocked when GPS > 15m', async ({ page }) => {
    await page.goto('/field');

    // Simulate contractor moving away from excavation site (> 15m)
    const slider = page.locator('[data-testid="gps-distance-slider"]');
    await slider.press('End');
    await expect(page.getByText(/50.0 m .*VIOLATION/)).toBeVisible();

    // Verify stage advance button is locked/disabled
    const stageButton = page.locator('[data-testid="stage-advance-btn-1"]');
    await expect(stageButton).toBeDisabled();

    // Verify geofence anti-ghost-work warning text
    await expect(page.getByTestId('geofence-alert').first()).toBeVisible();
  });

  test('Stage advance succeeds when GPS ≤ 15m', async ({ page }) => {
    await page.goto('/field');

    // Simulate contractor on-site (within 5m of pipe centerline)
    const slider = page.locator('[data-testid="gps-distance-slider"]');
    await slider.fill('5');
    await slider.dispatchEvent('change');

    // Verify stage advance button is unlocked and functional
    const stageButton = page.locator('[data-testid="stage-advance-btn-1"]');
    await expect(stageButton).toBeEnabled();
    await stageButton.click();

    // Verify stage 1 excavation verified banner or progression to stage 2
    await expect(page.getByTestId('ticket-card-TKT-8841-WLK').getByTestId('stage-advance-btn-2')).toBeVisible();
  });

  test('Simulated offline mode leaves the ticket unchanged', async ({ page }) => {
    await page.goto('/field');
    await page.getByTestId('offline-switch').click();
    await page.getByTestId('stage-advance-btn-1').click();
    await expect(page.getByText('Offline simulation: nothing was queued.', { exact: false })).toBeVisible();
    await expect(page.getByTestId('ticket-card-TKT-8841-WLK').getByTestId('stage-advance-btn-2')).toHaveCount(0);
    await expect(page.getByTestId('sync-now-btn')).toHaveCount(0);
  });
});
