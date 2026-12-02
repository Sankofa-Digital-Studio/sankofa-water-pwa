'use client';
import Link from 'next/link';
import {useState} from 'react';
import { DemoJobRegister } from '@/components/pilot/demo-job-register';
import {CfoAnalysis} from '@/components/pilot/cfo-analysis';
import {WATER_TARIFF_ZAR_PER_KL,MVP_0_PILOT_FEE_ZAR,MVP_0_PILOT_DURATION_DAYS} from '@/lib/constants/config';

import {REVIEW_SCENARIO as scenario,avoidedHours} from '@/lib/constants/review-scenario';
const defaults={events:String(scenario.monthlyIncidents),flow:String(scenario.flowKlPerHour),hours:String(avoidedHours),tariff:String(WATER_TARIFF_ZAR_PER_KL),fee:String(MVP_0_PILOT_FEE_ZAR)};
type Key=keyof typeof defaults;
const mainFields:{key:Key;label:string;help:string;max:number;step:number}[]=[
 {key:'events',label:'Leaks found and stopped sooner each month',help:'Count only leaks where the system could make a difference.',max:1000,step:1},
 {key:'flow',label:'Water lost per hour (kL)',help:'1 kilolitre (kL) equals 1,000 litres.',max:10000,step:0.1},
 {key:'hours',label:'Hours of leaking avoided per incident',help:'For example, stopping a leak after 12 hours instead of 36 saves 24 hours.',max:744,step:1},
];
const money=(v:number)=>new Intl.NumberFormat('en-ZA',{style:'currency',currency:'ZAR',maximumFractionDigits:0}).format(v);
const volume=(v:number)=>new Intl.NumberFormat('en-ZA',{maximumFractionDigits:1}).format(v);
const valid=(s:string,max:number,integer=false)=>s.trim()!==''&&Number.isFinite(Number(s))&&Number(s)>=0&&Number(s)<=max&&(!integer||Number.isInteger(Number(s)));
const primary='inline-flex min-h-12 items-center rounded-xl bg-cyan-300 px-5 py-3 font-bold text-slate-950 hover:text-slate-950';
export default function FinancialDashboardPage(){
 const [values,setValues]=useState(defaults);
 const ok=mainFields.every(f=>valid(values[f.key],f.max,f.step===1))&&valid(values.tariff,10000)&&valid(values.fee,1000000000);
 const monthly=Number(values.events)*Number(values.flow)*Number(values.hours);
 const monthlyValue=monthly*Number(values.tariff);
 const periodValue=monthlyValue*3;
 function field(key:Key,label:string,help:string,max:number,step:number){
  const fieldValid=valid(values[key],max,step===1);
  return <div key={key}><label htmlFor={'cost-'+key} className="block font-semibold text-white">{label}</label><p id={'help-'+key} className="mt-1 text-sm leading-relaxed text-slate-300">{help}</p><input id={'cost-'+key} type="number" min={0} max={max} step={step} aria-describedby={'help-'+key} aria-invalid={!fieldValid} value={values[key]} onChange={e=>setValues(v=>({...v,[key]:e.target.value}))} className="mt-2 block min-h-12 w-full rounded-lg border border-slate-600 bg-slate-950 px-3 text-lg text-white"/>{!fieldValid&&<p className="mt-1 text-sm text-amber-200">Enter a valid number from 0 to {volume(max)}.</p>}</div>;
 }
 return <div className="mx-auto max-w-4xl space-y-8">
  <header><p className="text-sm font-semibold text-cyan-300">Example business case</p><h1 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">What could the system cost and save?</h1><p className="mt-4 text-lg leading-relaxed text-slate-300">If the municipality stops leaks sooner, less water escapes. The starting flow and response time come from the guided example. The monthly incident count is a separate hypothetical scaling assumption. Try changing the assumptions below to see how the estimated value changes.</p></header>
  <div className="grid gap-6 md:grid-cols-2">
   <section aria-labelledby="inputs-title" className="space-y-5 rounded-2xl border border-slate-700 bg-slate-900 p-5 sm:p-6"><h2 id="inputs-title" className="text-xl font-bold">1. Choose your assumptions</h2>{mainFields.map(f=>field(f.key,f.label,f.help,f.max,f.step))}
    <details className="border-t border-slate-700 pt-4"><summary className="min-h-11 cursor-pointer font-semibold text-cyan-200">Change the price assumptions</summary><div className="mt-3 space-y-5">{field('tariff','Example cost per kL (R)','This is an editable example price, not a verified current tariff.',10000,0.01)}{field('fee','Example pilot price (R)','Proposed 90-day pilot fee, not an approved procurement price.',1000000000,1)}</div></details>
    <button type="button" onClick={()=>setValues(defaults)} className="min-h-11 text-sm text-cyan-200 underline">Reset example</button>
   </section>
   <section aria-labelledby="results-title" className="space-y-5 rounded-2xl border border-slate-700 bg-slate-900 p-5 sm:p-6"><h2 id="results-title" className="text-xl font-bold">2. See the estimated result</h2><div aria-live="polite">{ok?<><p className="text-sm text-slate-300">Water that might not be lost each month</p><p data-testid="estimated-water" className="mt-1 break-words text-3xl font-extrabold text-cyan-200">{volume(monthly*1000)} litres</p><dl className="mt-6 divide-y divide-slate-700 text-sm"><div className="flex flex-wrap justify-between gap-2 py-3"><dt>Estimated water value per month</dt><dd data-testid="estimated-value" className="font-bold">{money(monthlyValue)}</dd></div><div className="flex flex-wrap justify-between gap-2 py-3"><dt>Estimated water value over 3 months</dt><dd className="font-bold">{money(periodValue)}</dd></div><div className="flex flex-wrap justify-between gap-2 py-3"><dt>Example {MVP_0_PILOT_DURATION_DAYS}-day pilot price</dt><dd className="font-bold">{money(Number(values.fee))}</dd></div></dl><p className="mt-4 rounded-lg bg-slate-950 p-4 text-sm leading-relaxed text-slate-200">The example water value over three months is {periodValue>=Number(values.fee)?'at least as high as':'below'} the example pilot price. This is not a net profit or cash saving calculation.</p></>:<p role="status" className="text-amber-200">Check the inputs to see an estimate.</p>}</div>
    <p className="text-sm leading-relaxed text-slate-400">Formula: leaks × water lost per hour × hours avoided × example cost per kL. Other costs and the actual amount of water saved must be measured during the trial.</p>
   </section>
  </div>
  <DemoJobRegister />
  <CfoAnalysis basic={{events:Number(values.events),flow:Number(values.flow),hours:Number(values.hours),tariff:Number(values.tariff),fee:Number(values.fee)}} validBasic={ok}/>
  <section className="border-t border-slate-700 pt-6"><h2 className="text-xl font-bold text-white">3. What would council need to decide?</h2><p className="mt-3 leading-relaxed text-slate-300">Agree on the trial area, starting water loss, operating costs, and what results would justify further investment. Do not use an example estimate as proof that the pilot will pay for itself.</p><Link href="/pilot-evidence" className="mt-3 inline-flex min-h-11 items-center text-cyan-200 underline">See what the trial must measure</Link></section>
  <div className="flex flex-wrap gap-4"><Link href="/explore" className="inline-flex min-h-12 items-center text-cyan-200 underline">Explore supporting details</Link><Link href="/critic" className={primary}>Give feedback</Link></div>
 </div>;
}
