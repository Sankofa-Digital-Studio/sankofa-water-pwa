import {expect,test} from '@playwright/test';
test('CFO details remain optional and inherit simple assumptions',async({page})=>{
 await page.goto('/dashboard');
 const expert=page.getByText('Detailed financial analysis for CFOs & investors',{exact:true});
 await expect(page.getByLabel('Avoidable water cost (%)')).not.toBeVisible();
 await page.getByLabel('Leaks found and stopped sooner each month').fill('1');
 await page.getByLabel('Water lost per hour (kL)').fill('2');
 await page.getByLabel('Hours of leaking avoided per incident').fill('3');
 await expert.click();
 await expect(page.getByLabel('Avoidable water cost (%)')).toBeVisible();
 await page.getByLabel('Avoidable water cost (%)').fill('0');
 await page.getByLabel('Entire repairs avoided per month').fill('0');
 await expect(page.getByText('Not achieved at this run rate')).toBeVisible();
 const download=page.waitForEvent('download');
 await page.getByRole('button',{name:'Download financial analysis'}).click();
 expect((await download).suggestedFilename()).toBe('sankofa-business-case.json');
});
test('technical detail is optional in guided example',async({page})=>{
 await page.goto('/try');
 await expect(page.getByText(/Pressure transducers and time-aligned readings/)).not.toBeVisible();
 const disclosure=page.getByRole('button',{name:'How this would work technically',exact:true});
 await expect(disclosure).toHaveAttribute('aria-expanded','false');
 await disclosure.click();
 await expect(disclosure).toHaveAttribute('aria-expanded','true');
 await expect(page.getByRole('link',{name:'Explore the network scenarios'})).toBeVisible();
});

test('finance specialist link opens the advanced panel directly',async({page})=>{
 await page.goto('/explore');
 await page.getByRole('link',{name:'CFO investment appraisal'}).click();
 await expect(page.getByLabel('Avoidable water cost (%)')).toBeVisible();
});
