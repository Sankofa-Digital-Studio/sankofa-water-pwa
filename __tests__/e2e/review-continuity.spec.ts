import {test,expect} from '@playwright/test';
test('simple and detailed modes retain the same incident state',async({page})=>{
 await page.goto('/try');
 await page.getByRole('button',{name:'Detailed view',exact:true}).click();
 await expect(page.getByText('Pressure differential',{exact:true})).toBeVisible();
 await page.getByLabel('Investigate the warning').check();
 await page.getByRole('button',{name:'Continue to crew dispatch'}).click();
 await expect(page.getByText('Hours avoided',{exact:true})).toBeVisible();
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
