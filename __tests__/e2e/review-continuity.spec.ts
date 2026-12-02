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
 await page.getByRole('link',{name:'Review detailed proposal dossiers'}).click();
 await expect(page.getByRole('heading',{name:'Detailed intervention proposals'})).toBeVisible();
 await page.locator('summary').filter({hasText:'Ward 3 CBD Acoustic Pinpoint'}).click();
 await expect(page.getByTestId('dossier-viewer-DSR-2024-WW-001')).toBeVisible();
 await expect(page.getByTestId('signature-block')).toHaveCount(0);
});

test('engineering acceptance panels support ordered navigation', async ({ page }) => {
 await page.goto('/architecture#engineering-validation');
 const first = page.getByRole('button', { name: 'Hydraulic transient risk', exact: true });
 const second = page.getByRole('button', { name: 'Acoustic detection and localisation', exact: true });
 await expect(first).toHaveAttribute('aria-expanded', 'true');
 await expect(second).toHaveAttribute('aria-expanded', 'false');
 await page.getByRole('button', { name: /Next · Acoustic detection/ }).click();
 await expect(first).toHaveAttribute('aria-expanded', 'false');
 await expect(second).toBeFocused();
 await expect(second).toHaveAttribute('aria-expanded', 'true');
 await page.getByRole('button', { name: /Previous · Hydraulic transient/ }).click();
 await expect(first).toBeFocused();
 await expect(first).toHaveAttribute('aria-expanded', 'true');
 await first.click();
 await expect(first).toHaveAttribute('aria-expanded', 'false');
});
