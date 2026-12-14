'use client';
import {useEffect,useRef,useState} from 'react';
import {calculatePilotCase, type PilotInputs} from '@/lib/utils/pilot-business-case';
import {getCapexTiers,getPilotMarginAnalysis} from '@/lib/services/financial.service';
type Basic = Pick<PilotInputs,'events'|'flow'|'hours'|'tariff'|'fee'>;
const defaults={realization:'50',avoidedRepairs:'0',repairCost:'45000',monthlyOpex:'0',horizon:'3',discount:'10'};
type Key=keyof typeof defaults;
const fields:{key:Key;label:string;help:string;max:number;min:number;step:number}[]=[
 {key:'realization',label:'Avoidable water cost (%)',help:'Share of gross water value assumed to become an avoidable municipal cost. Confirm marginal cost and procurement terms.',min:0,max:100,step:1},
 {key:'avoidedRepairs',label:'Entire repairs avoided per month',help:'Separate incidents that would not require a repair at all. Do not count merely faster repairs here.',min:0,max:1000,step:1},
 {key:'repairCost',label:'Avoidable cost per prevented repair (R)',help:'Existing R45,000 example; replace with documented incremental costs.',min:0,max:100000000,step:1},
 {key:'monthlyOpex',label:'Additional monthly operating costs (R)',help:'Enter costs not already included in the initial fee. Zero is an assumption, not a confirmed cost.',min:0,max:100000000,step:1},
 {key:'horizon',label:'Analysis horizon (months)',help:'The initial pilot is 90 days. Longer periods assume constant performance and require new cost estimates.',min:1,max:120,step:1},
 {key:'discount',label:'Annual discount rate (%)',help:'Illustrative rate for discounted cash flows; use an approved municipal rate.',min:0,max:100,step:0.1},
];
const money=(n:number)=>new Intl.NumberFormat('en-ZA',{style:'currency',currency:'ZAR',maximumFractionDigits:0}).format(n);
const num=(n:number)=>new Intl.NumberFormat('en-ZA',{maximumFractionDigits:1}).format(n);
const valid=(v:string,f:typeof fields[number])=>v.trim()!==''&&Number.isFinite(Number(v))&&Number(v)>=f.min&&Number(v)<=f.max&&(f.step!==1||Number.isInteger(Number(v)));
export function CfoAnalysis({basic,validBasic}:{basic:Basic;validBasic:boolean}){
 const panel=useRef<HTMLDetailsElement>(null);
 useEffect(()=>{const reveal=()=>{if(window.location.hash==='#cfo-analysis'&&panel.current)panel.current.open=true;};reveal();window.addEventListener('hashchange',reveal);return()=>window.removeEventListener('hashchange',reveal);},[]);
 const [values,setValues]=useState(defaults);
 const [status,setStatus]=useState('');
 const validAll=validBasic&&fields.every(f=>valid(values[f.key],f));
 const inputs:PilotInputs={...basic,realization:Number(values.realization),avoidedRepairs:Number(values.avoidedRepairs),repairCost:Number(values.repairCost),monthlyOpex:Number(values.monthlyOpex),horizon:Number(values.horizon),discount:Number(values.discount)};
 const result=validAll?calculatePilotCase(inputs):null;
 const cases=result?[{name:'Downside',factor:0.5},{name:'Base',factor:1},{name:'Upside',factor:1.5}].map(c=>({...c,result:calculatePilotCase(inputs,c.factor)})):[];
 const vendor=getPilotMarginAnalysis();
 const deliveryCost=vendor.costBreakdown.reduce((s,r)=>s+r.costZar,0);
 const contribution=vendor.pilotFeeZar-deliveryCost;
 function download(){
  if(!result)return;
  const report={schema:'sankofa.business-case/v1',status:'illustrative-unverified',createdAt:new Date().toISOString(),inputs,results:result,scenarios:cases,assumptions:['Constant monthly benefits and costs; cash flows at month end; upfront fee at month zero.','Water cost realization is a scenario input; repair prevention is separate from accelerated repairs.','No tax, inflation, financing or residual value modelled.','Expansion prices and pilot scope require reconciliation.'],vendorReference:{fee:vendor.pilotFeeZar,directCosts:vendor.costBreakdown,contribution}};
  const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='sankofa-business-case.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setStatus('Analysis file ready. Nothing was submitted.');
 }
 return <section id="cfo-analysis" aria-labelledby="cfo-title" className="scroll-mt-6 border-t border-slate-700 pt-6">
  <details ref={panel} className="rounded-2xl border border-slate-700 bg-slate-900 p-5 sm:p-7">
   <summary className="min-h-12 cursor-pointer text-lg font-bold text-cyan-200">Detailed financial analysis for CFOs & investors</summary>
   <div className="mt-4 space-y-7">
    <header><h2 id="cfo-title" className="text-2xl font-bold text-white">Municipal investment appraisal</h2><p className="mt-2 leading-relaxed text-slate-300">The water assumptions above feed this model directly. Refine the avoidable costs, time horizon and discount rate. The figures are scenarios, not measured savings, an approved budget or guaranteed returns.</p></header>
    <div className="grid gap-5 sm:grid-cols-2">{fields.map(f=><div key={f.key}><label htmlFor={'cfo-'+f.key} className="block font-semibold">{f.label}</label><p id={'cfo-help-'+f.key} className="mt-1 text-sm text-slate-400">{f.help}</p><input id={'cfo-'+f.key} aria-describedby={'cfo-help-'+f.key} aria-invalid={!valid(values[f.key],f)} type="number" min={f.min} max={f.max} step={f.step} value={values[f.key]} onChange={e=>setValues(v=>({...v,[f.key]:e.target.value}))} className="mt-2 min-h-12 w-full rounded-lg border border-slate-600 bg-slate-950 p-3 text-white"/></div>)}</div>
    {result?<><section aria-label="Investment results" className="space-y-4"><h3 className="text-xl font-bold">Municipal cash-flow estimate</h3><dl aria-live="polite" className="divide-y divide-slate-700 border-y border-slate-700 text-sm">{[
     ['Gross water value / month',money(result.grossWaterValue)],['Avoidable water cost / month',money(result.cashWaterValue)],['Avoided repair cost / month',money(result.repairValue)],['Net monthly benefit after operating costs',money(result.monthlyBenefit)],['Net benefit over selected horizon',money(result.netTotal)],['Net present value (NPV)',money(result.npv)],['Simple payback',result.paybackMonths===null?'Not achieved at this run rate':num(result.paybackMonths)+' months'+(result.paybackMonths>inputs.horizon?' (outside model horizon)':'')],['Net return on initial fee',result.roiPercent===null?'Not applicable (zero fee)':num(result.roiPercent)+'%']
    ].map(([label,value])=><div key={label} className="flex flex-wrap justify-between gap-2 py-3"><dt className="text-slate-300">{label}</dt><dd className="font-semibold text-white">{value}</dd></div>)}</dl>
    <details><summary className="min-h-11 cursor-pointer font-semibold text-cyan-200">Calculation method and limitations</summary><p className="mt-2 text-sm leading-relaxed text-slate-300">Monthly benefit = avoidable water cost + independently avoided repair cost − incremental operating costs. NPV discounts each month at the equivalent monthly discount rate and subtracts the initial fee. ROI = (total net benefit after the initial fee ÷ initial fee) × 100. No inflation, taxes, financing, residual value or changing operating costs are included. Verify measured baseline, attribution, tariff, avoidable cost and all delivery costs before a decision.</p></details></section>
    <section aria-label="Sensitivity analysis"><h3 className="text-xl font-bold">Sensitivity analysis</h3><p className="mt-2 text-sm text-slate-400">Downside and upside vary water and independently avoided repair benefits by ±50%; costs remain fixed. These are not probability forecasts.</p><div className="mt-3 overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b border-slate-600"><th scope="col" className="p-2">Scenario</th><th scope="col" className="p-2">Net / month</th><th scope="col" className="p-2">NPV</th></tr></thead><tbody>{cases.map(c=><tr key={c.name} className="border-b border-slate-800"><th scope="row" className="p-2 font-medium">{c.name}</th><td className="p-2">{money(c.result.monthlyBenefit)}</td><td className="p-2">{money(c.result.npv)}</td></tr>)}</tbody></table></div></section>
    <details><summary className="min-h-11 cursor-pointer font-semibold text-cyan-200">Monthly cash-flow schedule ({inputs.horizon} months)</summary><div className="max-h-80 overflow-auto"><table className="w-full text-left text-sm"><thead><tr><th scope="col" className="p-2">Month</th><th scope="col" className="p-2">Net cash flow</th><th scope="col" className="p-2">Cumulative</th></tr></thead><tbody>{result.cashFlow.map(r=><tr key={r.month} className="border-t border-slate-800"><th scope="row" className="p-2">{r.month}</th><td className="p-2">{money(r.net)}</td><td className="p-2">{money(r.cumulative)}</td></tr>)}</tbody></table></div></details>
    <button type="button" className="min-h-12 rounded-xl bg-cyan-300 px-5 font-bold text-slate-950" onClick={download}>Download financial analysis</button><p role="status" className="text-sm text-cyan-200">{status}</p></>:<p className="text-amber-200" role="status">Check the basic and detailed inputs to calculate the financial case.</p>}
    <details className="border-t border-slate-700 pt-4"><summary className="min-h-11 cursor-pointer text-lg font-semibold text-cyan-200">Provider economics and deployment options</summary><div className="mt-3 space-y-4">
     <p className="text-sm leading-relaxed text-slate-300">Separate from the municipal return: existing Sankofa 90-day direct-cost model. No supplier quotes or actual expenditure have been verified. This reference stays fixed when you edit the municipal scenario.</p>
     <dl className="divide-y divide-slate-700 text-sm">{vendor.costBreakdown.map(r=><div key={r.category} className="py-3"><dt className="font-semibold">{r.category}</dt><dd className="mt-1 text-slate-400">{r.description} · {money(r.costZar)}</dd></div>)}</dl>
     <p>Reference fee: <strong>{money(vendor.pilotFeeZar)}</strong> · Direct cost: <strong>{money(deliveryCost)}</strong> · Contribution: <strong>{money(contribution)} ({num(100*contribution/vendor.pilotFeeZar)}%)</strong>. This is contribution before unallocated overheads and tax, not verified net profit.</p>
     <h3 className="text-lg font-bold">Expansion options (unreconciled estimates)</h3><p className="text-sm text-amber-200">The earlier financial service and selector disagree on district and citywide costs. Do not quote either as approved pricing. The reference below uses the financial service values; earlier selector values were R620,000 and R3,450,000 respectively.</p>
     {getCapexTiers().map(t=><details key={t.id} className="rounded-lg border border-slate-700 p-3"><summary className="min-h-11 cursor-pointer font-semibold">{t.name} · {money(t.capexZar)}</summary><p className="mt-2 text-sm text-slate-300">{t.nodeCount} proposed nodes · {t.targetWards} · Example ongoing cost {money(t.opexZarPerMonth)}/month</p><ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-300">{t.deliverables.map(d=><li key={d}>{d}</li>)}</ul><p className="mt-3 text-xs text-slate-400">Proposed capabilities, not validated performance or compliance.</p></details>)}
    </div></details>
   </div>
  </details>
 </section>;
}
