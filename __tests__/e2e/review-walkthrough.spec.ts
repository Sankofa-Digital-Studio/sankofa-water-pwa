import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('public simulation keeps progress isolated and exports five-point ratings', async ({page}) => {
  const writes: string[] = [];
  page.on('request', r => {
    if (r.url().includes('/api/') && r.method() !== 'GET') writes.push(r.url());
  });
  await page.goto('/try');
  const assign = page.getByRole('button', {name:'Simulate crew assignment'});
  await assign.dblclick();
  await expect(page.getByRole('button', {name:'Simulate arrival'})).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', {name:'Simulate arrival'})).toBeVisible();
  await page.getByRole('button', {name:'Reset log'}).click();
  await expect(assign).toBeVisible();
  await page.locator('input').first().fill('0');
  await expect(page.getByText('No payback')).toBeVisible();
  await page.locator('input').first().fill('-1');
  await expect(page.getByText(/Check each range/)).toBeVisible();
  await page.locator('select').first().selectOption('5');
  const file = page.waitForEvent('download');
  await page.getByRole('button', {name:/Download review/}).click();
  const report = JSON.parse(await readFile(await (await file).path(), 'utf8'));
  expect(report).toMatchObject({schema:'sankofa.evaluation/v2', mode:'synthetic', notes:''});
  expect(Object.values(report.ratings)[0]).toBe('5');
  expect(writes).toEqual([]);
});

test('public simulation handles blocked storage and narrow screens', async ({page}) => {
  await page.addInitScript(() => Object.defineProperty(window, 'sessionStorage', {
    get() { throw new Error('disabled'); }
  }));
  await page.goto('/try');
  await expect(page.getByText(/Storage unavailable/)).toBeVisible();
  await page.locator('input').nth(4).fill('0.01');
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({width, height:800});
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});
