import { createServer } from 'node:http';
import { readFileSync as read } from 'node:fs';

import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import ts from 'typescript';


const modules = {
  scheduler: 'scheduler/cjs/scheduler.production.js',
  react: 'react/cjs/react.production.js',
  'react/jsx-runtime': 'react/cjs/react-jsx-runtime.production.js',
  'react-dom': 'react-dom/cjs/react-dom.production.js',
  'react-dom/client': 'react-dom/cjs/react-dom-client.production.js',
};
let bundle = 'const exports={}, modules={},require=k=>modules[k];';
for (const [name, file] of Object.entries(modules)) {
  bundle += 'modules['+JSON.stringify(name)+']={};(function(exports){'+read('node_modules/'+file,'utf8')+'\n})(modules['+JSON.stringify(name)+']);';
}
for (const file of ['components/field/field-work.tsx','components/pwa/service-worker-register.tsx']) {
  bundle += '(function(){'+ts.transpileModule(read(file,'utf8').replaceAll('process.env.NODE_ENV','"production"'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}}).outputText+'})();';
}
bundle += 'const h=require("react").createElement;require("react-dom/client").createRoot(document.querySelector("main")).render(h("div",null,h(exports.FieldWork),h(exports.ServiceWorkerRegister)));';
let version=1,hold=true;
const events = new Set();
const ticket = {id:'c76150b4-de02-4213-b002-ffd1245b53b1',suburb:'Synthetic ward',assigned_to:'test',status:'OPEN'};
const server=createServer(async (req,res)=>{
  res.setHeader('Cache-Control','no-store');
  if(req.url==='/sw.js'){res.setHeader('Content-Type','application/javascript');return res.end(read('public/sw.js','utf8')+'\n// test '+version);}
  if(req.url==='/test.js'){res.setHeader('Content-Type','application/javascript');return res.end(bundle);}
  if(req.url==='/offline')return res.end('Offline fallback');
  if(req.url==='/api/v1/tickets'){
    res.setHeader('Content-Type','application/json');
    if(req.method==='GET')return res.end(JSON.stringify({actor:'test',role:'contractor',tickets:[ticket]}));
    let body='';for await(const chunk of req)body+=chunk;
    const event=JSON.parse(body);
    assert.equal(req.method,'PATCH');assert.equal(event.ticketId,ticket.id);assert.equal(req.headers['x-field-actor'],'test');
    if(hold){res.statusCode=503;return res.end('{}');}
    events.add(event.eventId); ticket.status='STAGE_1_EXCAVATED';
    return res.end(JSON.stringify({ticket,eventId:event.eventId}));
  }
  res.setHeader('Content-Type','text/html');
  res.end('<!doctype html><html lang="en"><title>Field test</title><main></main><script src="/test.js"></script></html>');
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try {
  browser=await chromium.launch();
  const context=await browser.newContext({geolocation:{latitude:-27,longitude:26,accuracy:3},permissions:['geolocation']});
  const page=await context.newPage();
  page.setDefaultTimeout(15000);
  page.on('pageerror',error=>console.error(error.message));
  const url='http://127.0.0.1:'+server.address().port+'/field';
  await page.goto(url);
  await page.getByText('Record excavation').waitFor();
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  await context.setOffline(true);
  await page.getByText('Record excavation').click();
  await page.getByText(/Saved on this device/).waitFor();
  assert.equal(events.size,0);
  await page.reload();
  await page.getByText('Offline fallback').waitFor();
  version++;
  await context.setOffline(false);
  await page.goto(url);
  await page.getByText(/Evidence still pending/).waitFor();
  await page.evaluate(async()=>{const reg=await navigator.serviceWorker.ready;await reg.update();});
  await page.getByText('Update and reload').waitFor();
  hold=false;
  await page.getByText('Update and reload').click();
  await page.getByText(/Receipt /).waitFor();
  await page.getByText('Record repair').waitFor();
  await context.setOffline(true);await context.setOffline(false);
  await page.getByText('Sync now').click();
  await page.getByText('Up to date').waitFor();
  assert.equal(events.size,1);
  console.log('PASS offline save, reopen, receipt, update and reconnect. Synthetic event count',events.size);
} finally { await browser?.close();server.closeAllConnections();server.close(); }
