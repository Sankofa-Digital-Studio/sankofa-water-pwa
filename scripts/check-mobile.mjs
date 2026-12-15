import { chromium, webkit } from 'playwright';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const port='38192';
const base='http://localhost:'+port;
const server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p',port],{windowsHide:true,stdio:'inherit',env:{...process.env,NEXT_PUBLIC_SUPABASE_URL:'https://mock.supabase.co',NEXT_PUBLIC_SUPABASE_ANON_KEY:'mock-anon-key',SUPABASE_SERVICE_ROLE_KEY:''}});
try {
  for(let n=0;n<90;n++){
    if(server.exitCode!==null)throw Error('Local server failed');
    if(await fetch(base+'/manifest.json').then(r=>r.ok).catch(()=>false))break;
    await new Promise(resolve=>setTimeout(resolve,1000));
  }
  for(const engine of [chromium,webkit]){
    const browser=await engine.launch();
    try {
      const page=await browser.newPage({reducedMotion:'reduce',serviceWorkers:'block'});
      page.on('pageerror',err=>{console.log(err.message.slice(0,140));process.exitCode=1;});
      page.on('response',res=>{if(res.status()>=400)console.log(res.status(),res.url().slice(0,110));});

      await page.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
      for(const path of ['/field','/dossiers','/map','/']){
        await page.setViewportSize({width:320,height:780});
        await page.goto(base+path,{timeout:90000});
        if(['/field','/dossiers'].includes(path) && !page.url().includes('/auth/login'))throw Error('Route guard '+path);
        await page.locator('h1').first().waitFor({timeout:60000}).catch(async e=>{console.log((await page.locator('body').innerText()).slice(0,250));throw e;});
        for(const width of [320,360,390,768]){
          await page.setViewportSize({width,height:780});
          const extra=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
          if(extra>1){console.log('Overflow',engine.name(),path,width,extra);process.exitCode=1;}
        }
        if(engine===chromium && path!=='/dossiers'){
          await page.evaluate(createRequire(import.meta.url)('axe-core').source);
          const issues=await page.evaluate(async()=> (await window.axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa']})).violations.map(v=>[v.id,v.nodes.length,v.nodes.map(n=>n.html.slice(0,180))]));
          if(issues.length){console.log(path,JSON.stringify(issues));process.exitCode=1;}
        }
        console.log(engine.name(),path,'checked');
      }
    } finally {await browser.close();}
  }
} finally {server.kill();}
