import { expect, test } from '@playwright/test';

test('first-time visitor follows one clear journey and exports feedback', async ({page})=>{
 await page.goto('/');
 await expect(page.getByRole('heading',{name:'Find water leaks sooner. Check that repairs are done.'})).toBeVisible();
 await page.getByRole('link',{name:'Try a burst pipe example'}).click();
 await expect(page.getByRole('button',{name:'Continue to crew dispatch'})).toBeDisabled();
 await page.getByLabel('Ignore the warning').check();
 await expect(page.getByRole('button',{name:'Continue to crew dispatch'})).toBeDisabled();
 await page.getByLabel('Investigate the warning').check();
 await page.getByRole('button',{name:'Continue to crew dispatch'}).click();
 await page.getByRole('button',{name:'Continue to repair evidence'}).click();
 await expect(page.getByRole('button',{name:'Send to supervisor'})).toBeDisabled();
 await page.getByRole('slider',{name:'Simulated distance'}).fill('5');
 await page.getByLabel('Photo of the exposed damaged pipe').check();
 await page.getByLabel('Photo of the repair and pressure-test result').check();
 await page.getByLabel('Photo of the restored road or ground').check();
 await page.getByRole('button',{name:'Send to supervisor'}).click();
 await page.getByRole('button',{name:'Ask for corrections'}).click();
 await expect(page.getByRole('button',{name:'Send to supervisor'})).toBeDisabled();
 await page.getByLabel('Photo of the exposed damaged pipe').check();
 await page.getByLabel('Photo of the repair and pressure-test result').check();
 await page.getByLabel('Photo of the restored road or ground').check();
 await page.getByRole('button',{name:'Send to supervisor'}).click();
 await page.getByRole('button',{name:'Accept example evidence'}).click();
 await page.getByRole('link',{name:'Next: see possible costs and savings'}).click();
 await expect(page).toHaveURL(/\/dashboard$/);
 await page.getByRole('navigation',{name:'Public navigation'}).getByRole('link',{name:'Feedback'}).click();
 await page.getByLabel('I knew what to do next').selectOption('4');
 const download=page.waitForEvent('download');
 await page.getByRole('button',{name:'Download my feedback'}).click();
 expect((await download).suggestedFilename()).toBe('sankofa-water-evaluation.json');
});

test('public navigation has one active destination and no horizontal page overflow',async ({page})=>{
 await page.goto('/');
 const nav=page.getByRole('navigation',{name:'Public navigation'});
 await expect(nav.locator('[aria-current="page"]')).toHaveText('Start');
 await nav.getByRole('link',{name:'More details'}).click();
 await expect(nav.locator('[aria-current="page"]')).toHaveText('More details');
 await page.getByRole('link',{name:'Review the technical design'}).click();
 await expect(nav.locator('[aria-current="page"]')).toHaveText('More details');
 await expect(page.getByRole('heading',{name:'How the technology would work'})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
});
