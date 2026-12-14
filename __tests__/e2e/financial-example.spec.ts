import {expect,test} from '@playwright/test';
test('cost example is understandable and handles zero and incomplete input',async({page})=>{
 await page.goto('/dashboard');
 await expect(page.getByRole('heading',{name:'What could the system cost and save?'})).toBeVisible();
 await page.getByLabel('Leaks found and stopped sooner each month').fill('1');
 await page.getByLabel('Water lost per hour (kL)').fill('2');
 await page.getByLabel('Hours of leaking avoided per incident').fill('3');
 await expect(page.getByTestId('estimated-water')).toContainText(/6\D?000 litres/);
 await page.getByLabel('Leaks found and stopped sooner each month').fill('0');
 await expect(page.getByTestId('estimated-water')).toHaveText('0 litres');
 await page.getByLabel('Leaks found and stopped sooner each month').fill('');
 await expect(page.getByText('Check the inputs to see an estimate.')).toBeVisible();
});
