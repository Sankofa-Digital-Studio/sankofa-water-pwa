import { test, expect } from '@playwright/test';

test.describe('GIS Command Center Simulation (gis-simulation.spec.ts)', () => {
  test('Water Hammer simulation fires WhatsApp alert', async ({ page }) => {
    await page.goto('/map');

    // Trigger 11.8 Bar high-pressure hydraulic surge
    await page.click('button:has-text("Simulate 11.8 Bar")');

    // Verify Node 101 status is updated to HAMMER_SURGE
    const nodeStatus = page.locator('[data-testid="node-status-101"]');
    await expect(nodeStatus).toHaveText('Hammer Surge');

    // Verify Meta WhatsApp Cloud dispatch log entry
    const waLog = page.locator('[data-testid="whatsapp-log"]');
    await expect(waLog).toContainText('META_WA_DISPATCHED');

    // Verify 4-hour debounce ward lock badge is visible for Ward 31
    const wardLock = page.locator('[data-testid="ward-lock-31"]');
    await expect(wardLock).toBeVisible();
  });

  test('Irrigation filter prevents false alarm', async ({ page }) => {
    await page.goto('/map');

    // Trigger agricultural single-node draw scenario
    await page.click('button:has-text("Test 1-Node Irrigation")');

    // Verify suppression notice logged in WhatsApp audit trail
    const waLog = page.locator('[data-testid="whatsapp-log"]');
    await expect(waLog).toContainText('CORRELATION_REJECTED');
  });

  test('Ward lock expires after 4 hours (simulated)', async ({ page }) => {
    await page.goto('/map');
    await page.click('button:has-text("Simulate 11.8 Bar")');

    const wardLock = page.locator('[data-testid="ward-lock-31"]');
    await expect(wardLock).toContainText('Alert Cooldown Lock');
    await expect(wardLock).toHaveAttribute('data-expires-at', /^\d+$/);

    // Verify wardLock stores numeric expiresAt timestamp, not a string (Fix for critic loop bug)
    const lockExpiresAt = await page.evaluate(() => {
      const lockElement = document.querySelector('[data-testid="ward-lock-31"]');
      if (!lockElement) return null;
      const attr = lockElement.getAttribute('data-expires-at');
      return attr ? Number(attr) : null;
    });

    expect(typeof lockExpiresAt).toBe('number');
    expect(lockExpiresAt).toBeGreaterThan(Date.now());
    expect(lockExpiresAt).toBeLessThanOrEqual(Date.now() + 4 * 3600 * 1000);
  });
});

test('overlapping labels can be resolved without moving map sensors', async ({ page }) => {
  await page.goto('/map');
  const pins = page.locator('#layer-lora-nodes > g');
  await expect(pins).toHaveCount(10);
  const pin = pins.nth(1);
  const position = await pin.getAttribute('transform');
  await page.getByRole('button', { name: 'Resolve overlapping sensors' }).click();
  await expect(page.locator('#layer-lora-nodes > g > g')).toHaveCount(1);
  await page.getByLabel('Select a sensor').selectOption('102');
  await expect(pin).toHaveAttribute('transform', position!);
  await expect(pin).toHaveAttribute('opacity', '1');
  await expect(page.locator('[data-testid="node-status-102"]')).toBeVisible();
  await page.getByRole('button', { name: 'Show all map labels' }).click();
  await expect(page.locator('#layer-lora-nodes > g > g')).toHaveCount(10);
});
