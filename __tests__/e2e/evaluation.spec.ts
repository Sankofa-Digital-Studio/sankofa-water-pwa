import { expect, test } from '@playwright/test';

test('anonymous evaluation journey gates evidence and exports critique', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Independent evaluation' }).click();
  await expect(page.getByRole('heading', { name: 'Challenge the pilot.' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Submit simulated evidence' })).toBeDisabled();
  await page.getByRole('slider', { name: 'Simulated distance' }).fill('5');
  await page.getByLabel('Excavation evidence').check();
  await page.getByLabel('Repair and pressure-test evidence').check();
  await page.getByLabel('Site reinstatement evidence').check();
  await page.getByRole('button', { name: 'Submit simulated evidence' }).click();
  await page.getByRole('button', { name: 'Accept demo evidence' }).click();
  await expect(page.getByText('Demo evidence accepted — no payment authorization.')).toBeVisible();
  await page.getByLabel('Problem and value clarity').selectOption('4');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export independent evaluation' }).click();
  expect((await download).suggestedFilename()).toBe('sankofa-water-evaluation.json');
  await page.getByRole('link', { name: 'Review the economics' }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
});
