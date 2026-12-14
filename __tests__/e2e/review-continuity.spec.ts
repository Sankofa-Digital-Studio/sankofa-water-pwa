import {test,expect} from '@playwright/test';
test('simple and detailed modes retain the same incident state',async({page})=>{
 await page.goto('/try');
 const detailed = page.getByRole('button',{name:'Detailed view',exact:true});
 await detailed.click();
 await expect(detailed).toHaveAttribute('aria-pressed','true');
 await expect(page.getByRole('figure',{name:'Example pressure trace'}).getByText('Legend',{exact:true})).toBeVisible();
 await expect(page.getByText('Pressure differential',{exact:true})).toBeVisible();
 await page.getByLabel('Investigate the warning').check();
 await page.getByRole('button',{name:'Continue to crew dispatch'}).click();
 await expect(page.getByText('Hours avoided',{exact:true})).toBeVisible();
 await expect(page.getByRole('figure',{name:'Dispatch workflow'})).toBeVisible();
 await page.getByRole('button',{name:'Simple view',exact:true}).click();
 await expect(page.getByText('Hours avoided',{exact:true})).not.toBeVisible();
 await expect(page.getByRole('heading',{name:'Send the crew'})).toBeVisible();
});
test('specialist dossiers can be inspected without signing',async({page})=>{
 await page.goto('/explore');
 await page.getByRole('link',{name:'Read the five proposed fixes'}).click();
 await expect(page.getByRole('heading',{name:'Five proposed fixes'})).toBeVisible();
 await page.getByText('Original technical notes and cost estimates', {exact: true}).first().click();
 await expect(page.getByTestId('dossier-viewer-DSR-2024-WW-001')).toBeVisible();
 await expect(page.getByTestId('signature-block')).toHaveCount(0);
});

test('engineering acceptance panels support keyboard navigation with reduced motion', async ({ page }) => {
 await page.emulateMedia({ reducedMotion: 'reduce' });
 await page.goto('/architecture#engineering-validation');
 const first = page.getByRole('button', { name: 'Hydraulic transient risk', exact: true });
 const second = page.getByRole('button', { name: 'Acoustic detection and localisation', exact: true });
 await expect(first).toHaveAttribute('aria-expanded', 'true');
 await expect(second).toHaveAttribute('aria-expanded', 'false');
 await page.getByRole('button', { name: /Next · Acoustic detection/ }).press('Enter');
 await expect(first).toHaveAttribute('aria-expanded', 'false');
 await expect(second).toBeFocused();
 await expect(second).toHaveAttribute('aria-expanded', 'true');
 await page.getByRole('button', { name: /Previous · Hydraulic transient/ }).press('Enter');
 await expect(first).toBeFocused();
 await expect(first).toHaveAttribute('aria-expanded', 'true');
 await first.click();
 await expect(first).toHaveAttribute('aria-expanded', 'false');
});

test('public evaluation pages reflow at 320 CSS pixels', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const routes = [
    ['/try', 'Try a burst pipe example'],
    ['/review-dossiers', 'Five proposed fixes'],
    ['/architecture', 'Engineering validation & acceptance'],
    ['/map', 'Try different water pressure warnings'],
    ['/dashboard', 'What could the system cost and save?'],
  ] as const;
  for (const [path, heading] of routes) {
    await page.goto(path);
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
    await expect.poll(
      () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
      { message: path + ' must fit the viewport' },
    ).toBeLessThanOrEqual(1);
  }
});

test('a loaded walkthrough preserves the booking during a connection loss and the register recovers', async ({ page, context }) => {
  await page.goto('/try');
  await page.getByLabel('Investigate the warning').check();
  await page.getByRole('button', { name: 'Continue to crew dispatch' }).click();
  await page.getByRole('button', { name: 'Book demo crew' }).click();
  const jobLink = page.getByRole('link', { name: /Track DEMO-JOB-/ });
  await expect(jobLink).toBeVisible();
  const jobId = (await jobLink.getAttribute('href'))?.split('#')[1];
  if (!jobId) throw new Error('The demo booking is missing a job ID.');

  await context.setOffline(true);
  try {
    await page.getByRole('button', { name: 'Continue to repair evidence' }).click();
    const slider = page.getByRole('slider', { name: 'Simulated distance' });
    await slider.press('Home');
    await expect(page.getByText('Close enough in this example. You can record evidence.', { exact: true })).toBeVisible();
    const proof = page.getByRole('checkbox', { name: 'Photo of the exposed damaged pipe' });
    await proof.check();
    await page.getByRole('button', { name: 'Detailed view', exact: true }).click();
    await expect(proof).toBeChecked();
    await expect(page.getByRole('button', { name: 'Send to supervisor' })).toBeDisabled();
  } finally {
    await context.setOffline(false);
  }

  await page.goto('/dashboard');
  const job = page.getByRole('article').filter({ has: page.getByRole('heading', { name: jobId, exact: true }) });
  await expect(job.getByText('Crew and equipment booked', { exact: true })).toBeVisible();
  await page.reload();
  await expect(job.getByText('Crew and equipment booked', { exact: true })).toBeVisible();
});
