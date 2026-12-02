import {test,expect} from '@playwright/test';
test('staff login is visible and reviewer can reach expert review without credentials',async({page})=>{
 await page.goto('/');
 await page.getByRole('link',{name:'Staff sign in',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Staff sign in'})).toBeVisible();
 await expect(page.getByLabel('Email address')).toBeVisible();
 await page.getByRole('button',{name:'Email link',exact:true}).click();
 await expect(page.getByRole('button',{name:'Send sign-in link'})).toBeVisible();
 await page.getByRole('link',{name:'Open detailed review'}).click();
 await expect(page.getByRole('link',{name:'Review detailed proposal dossiers'})).toBeVisible();
});
