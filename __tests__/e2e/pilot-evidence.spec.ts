import { expect, test } from '@playwright/test';

test('records a district baseline, saves it and exports the worksheet', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'More details' }).click();
  await page.getByRole('link', { name: 'Open pilot evidence worksheet' }).click();
  await expect(page.getByRole('heading', { name: 'Pilot evidence worksheet' })).toBeVisible();

  const baseline = page.getByRole('region', { name: 'District water-loss baseline' });
  await baseline.getByLabel('District boundary and bulk meter coverage agreed').check();
  await baseline.getByLabel('Baseline physical losses').fill('20');
  await baseline.getByLabel('Comparable physical losses').fill('14');
  await expect(baseline.getByText('Baseline minus comparison: 6 m³/day.', { exact: false })).toBeVisible();

  await page.getByRole('button', { name: 'Save device draft' }).click();
  await expect(page.getByRole('status')).toHaveText('Draft saved on this device.');
  await page.reload();
  await expect(baseline.getByLabel('District boundary and bulk meter coverage agreed')).toBeChecked();
  await expect(baseline.getByLabel('Comparable physical losses')).toHaveValue('14');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download draft' }).click();
  expect((await download).suggestedFilename()).toBe('sankofa-water-pilot-evidence.json');
});

test('keeps commissioning approvals separate and flags recorded pressure outside limits', async ({ page }) => {
  await page.goto('/pilot-evidence');
  const commissioning = page.getByRole('region', { name: 'Main restart and surge verification' });
  await commissioning.getByText('Checklist and measurements').click();

  await commissioning.getByLabel('Engineer-approved lower pressure limit').fill('-10');
  await commissioning.getByLabel('Engineer-approved upper pressure limit').fill('700');
  await commissioning.getByLabel('Observed minimum pressure').fill('-15');
  await commissioning.getByLabel('Observed peak pressure').fill('650');
  await expect(commissioning.getByText('Recorded pressure falls outside the entered envelope.', { exact: false })).toBeVisible();

  await commissioning.getByLabel('Pipeline return-to-service sign-off recorded').check();
  await expect(commissioning.getByLabel('Downstream service stabilisation sign-off recorded')).not.toBeChecked();
});
