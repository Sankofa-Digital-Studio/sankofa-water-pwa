import {test,expect} from '@playwright/test';
test('the overview explains the full proposal without completing a quiz',async({page})=>{
 await page.goto('/');
 await expect(page.getByRole('heading',{name:'How it works, in three steps'})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Why a faster repair matters'})).toBeVisible();
 await page.getByRole('link',{name:'See costs & savings',exact:true}).click();
 await expect(page.getByRole('heading',{name:'What could the system cost and save?'})).toBeVisible();
 await expect(page.getByText('Step 3 of 3 · Costs & savings')).toBeVisible();
});
test('visitors can enter and exit specialist references without restarting',async({page})=>{
 await page.goto('/');
 await page.getByRole('link',{name:'Open specialist references'}).click();
 await page.getByRole('link',{name:'Review the technical design'}).click();
 await expect(page.getByText('Engineering design',{exact:true})).toBeVisible();
 await page.getByRole('link',{name:'More details',exact:true}).last().click();
 await expect(page.getByRole('heading',{name:'Specialist reference library'})).toBeVisible();
});
