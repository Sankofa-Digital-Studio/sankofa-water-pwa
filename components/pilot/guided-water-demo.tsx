'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

const steps = ['Spot the warning','Send the crew','Check the work','Review the result'];
import {REVIEW_SCENARIO as scenario, avoidedHours} from '@/lib/constants/review-scenario';
const proofs = scenario.proofs;
const primary = 'inline-flex min-h-12 items-center justify-center rounded-xl bg-cyan-300 px-5 py-3 font-bold text-slate-950 hover:bg-cyan-200 hover:text-slate-950 disabled:cursor-not-allowed disabled:opacity-40';
const secondary = 'inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-600 px-5 py-3 font-semibold text-slate-100 hover:bg-slate-800';

export function GuidedWaterDemo(){
  const [step,setStep]=useState(0);
  const [choice,setChoice]=useState<'watch'|'inspect'|null>(null);
  const [distance,setDistance]=useState(25);
  const [evidence,setEvidence]=useState([false,false,false]);
  const [review,setReview]=useState<'pending'|'accepted'|'returned'>('pending');
  const [finished,setFinished]=useState(false);
  const [detailed,setDetailed]=useState(false);
  const heading=useRef<HTMLHeadingElement>(null);
  const moved=useRef(false);
  useEffect(()=>{if(moved.current) heading.current?.focus();},[step,finished]);
  const eligible=distance<=scenario.proximityMeters && evidence.every(Boolean);
  function go(n:number){moved.current=true;setStep(n);}
  function reset(){setChoice(null);setDistance(25);setEvidence([false,false,false]);setReview('pending');setFinished(false);go(0);}
  function advance(){if(step===2&&!eligible)return;go(Math.min(3,step+1));}
  const title=finished?'You have followed a repair from warning to review.':steps[step];
  return <div className="mx-auto max-w-3xl space-y-6">
    <p className="text-sm text-slate-400">Fictional incident · {scenario.id}</p>
    <h1 className="text-3xl font-extrabold text-white sm:text-4xl">Try a burst pipe example</h1>
    <p className="text-base leading-relaxed text-slate-300">Imagine water pressure suddenly drops in a street. You are helping the municipal team decide what to do.</p>
    <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-slate-400">Follow the incident, or switch on the engineering detail at any point.</p><div aria-label="View depth" className="inline-flex gap-1 rounded-lg border border-slate-700 bg-slate-900 p-1"><button type="button" aria-pressed={!detailed} onClick={()=>setDetailed(false)} className={"min-h-11 rounded-md px-3 text-sm font-semibold "+(!detailed?"bg-cyan-300 text-slate-950":"text-slate-300")}>Simple view</button><button type="button" aria-pressed={detailed} onClick={()=>setDetailed(true)} className={"min-h-11 rounded-md px-3 text-sm font-semibold "+(detailed?"bg-cyan-300 text-slate-950":"text-slate-300")}>Detailed view</button></div></div>
    <div aria-label={'Step '+(step+1)+' of 4'} className="space-y-3">
      <ol className="grid grid-cols-4 gap-2">{steps.map((label,i)=><li key={label} aria-current={step===i&&!finished?'step':undefined} className="min-w-0"><div className={'h-2 rounded-full '+(i<=step?'bg-cyan-300':'bg-slate-700')}/><span className="mt-2 block text-xs leading-tight text-slate-300 sm:text-sm">{i+1}. {label}</span></li>)}</ol>
    </div>
    <section className="rounded-2xl border border-slate-700 bg-slate-900 p-5 sm:p-8">
      <p className="text-sm font-semibold text-cyan-200">{finished?'Example complete':'Step '+(step+1)+' of 4'}</p>
      <h2 ref={heading} tabIndex={-1} className="mt-2 text-2xl font-bold text-white outline-none">{title}</h2>
      {finished?<div className="mt-5 space-y-5">
        <p className="leading-relaxed text-slate-300">In this example, a warning led to a crew visit, three evidence checks and a supervisor decision. It shows the proposed process, not proof of real water savings or a payment approval.</p>
        <Link className={primary+' w-full sm:w-auto'} href="/dashboard">Next: see possible costs and savings</Link>
        <p className="text-sm text-slate-400">You can also <Link className="text-cyan-200 underline" href="/dashboard#cfo-analysis">open the financial model directly</Link> or <Link className="text-cyan-200 underline" href="/critic">give feedback</Link>.</p>
      </div>:<>
        {step===0&&<div className="mt-5 space-y-4">
          <p className="text-slate-200">{scenario.sensors} example sensors notice a sudden drop in water pressure at the same time. That may mean a pipe has burst, but it is not certain.</p>
          <div className="rounded-xl bg-slate-950 p-4"><div className="flex justify-between text-sm text-slate-400"><span>Before: {scenario.beforeBar} bar</span><span>Now: {scenario.afterBar} bar</span></div><svg viewBox="0 0 300 82" role="img" aria-label="Example water pressure falls sharply from four bar to one bar" className="mt-3 w-full"><path d="M0 20 H150 L170 66 H300" fill="none" stroke="#fbbf24" strokeWidth="4"/><path d="M0 75 H300" stroke="#475569"/></svg><p className="text-sm text-slate-300">Pressure is the force pushing water through a pipe.</p></div>
          <fieldset className="space-y-2"><legend className="mb-2 font-bold text-white">What should the team do?</legend>
            {([{value:'inspect',label:'Investigate the warning'},{value:'watch',label:'Ignore the warning'}] as const).map(x=><label key={x.value} className="flex min-h-12 items-center gap-3 rounded-lg border border-slate-600 p-3 text-slate-100"><input name="alert-choice" type="radio" checked={choice===x.value} onChange={()=>setChoice(x.value)} className="size-5 accent-cyan-300"/>{x.label}</label>)}
          </fieldset>
          {choice&&<p role="status" className="text-sm leading-relaxed text-cyan-100">{choice==='inspect'?'Good next step. A person should check the warning before sending a crew.':'Ignoring a possible burst could allow more water to escape. Try investigating the warning instead.'}</p>}
        </div>}
        {step===1&&<div className="mt-5 space-y-4"><p className="leading-relaxed text-slate-200">The operator checks the warning and asks a repair crew to inspect the suspected area. The sensor helps narrow down where to look; it cannot prove exactly where the break is.</p>
          <div className="rounded-xl border border-slate-700 bg-slate-950 p-5"><p className="text-sm font-semibold text-cyan-300">Example work order</p><dl className="mt-3 grid grid-cols-2 gap-3 text-sm"><dt className="text-slate-400">Location</dt><dd>{scenario.location}</dd><dt className="text-slate-400">Problem</dt><dd>Possible burst pipe</dd><dt className="text-slate-400">Assigned to</dt><dd>Municipal repair crew</dd><dt className="text-slate-400">Status</dt><dd>Waiting for inspection</dd></dl></div>
          <p className="text-sm text-slate-400">No real crew or alert is dispatched.</p>
        </div>}
        {step===2&&<div className="mt-5 space-y-5">
          <p className="leading-relaxed text-slate-200">The crew should be near the repair site and show what they did. Move the example distance closer, then tick the three pieces of evidence in order.</p>
          <label htmlFor="demo-distance" className="block font-semibold">Distance from repair site: {distance} metres</label>
          <input id="demo-distance" aria-label="Simulated distance" className="w-full accent-cyan-300" type="range" min="0" max="40" value={distance} onChange={e=>setDistance(Number(e.target.value))}/>
          <p role="status" className="text-sm text-cyan-100">{distance<=15?'Close enough in this example. You can record evidence.':'Too far away. Move to 15 metres or less to continue.'}</p>
          <fieldset disabled={distance>scenario.proximityMeters} className="space-y-2 disabled:opacity-50"><legend className="mb-2 font-semibold">Example proof of work</legend>{proofs.map((proof,i)=><label key={proof} className="flex min-h-12 items-center gap-3 rounded-lg border border-slate-600 p-3"><input type="checkbox" checked={evidence[i]===true} disabled={i>0&&!evidence[i-1]} onChange={e=>setEvidence(prev=>prev.map((v,j)=>j===i?e.target.checked:j>i&&!e.target.checked?false:v))} className="size-5 shrink-0 accent-cyan-300"/>{proof}</label>)}</fieldset>
          {review==='returned'&&<p className="text-sm text-amber-200">The supervisor asked for corrections. Record the evidence again before submitting.</p>}
          <p className="text-sm text-slate-400">This is a simulation, not a real location check or photo capture.</p>
        </div>}
        {step===3&&<div className="mt-5 space-y-5"><p className="leading-relaxed text-slate-200">The supervisor checks whether the crew was at the site and whether the evidence supports the work. The supervisor can return incomplete work instead of accepting it.</p>
          <div className="rounded-xl border border-slate-700 bg-slate-950 p-4 text-sm"><p>Example location: {distance} metres from the site</p><p className="mt-2">{evidence.filter(Boolean).length} of 3 evidence items recorded</p></div>
          <div className="flex flex-wrap gap-3"><button type="button" className={primary} onClick={()=>{setReview('accepted');moved.current=true;setFinished(true);}}>Accept example evidence</button><button type="button" className={secondary} onClick={()=>{setReview('returned');setEvidence([false,false,false]);go(2);}}>Ask for corrections</button></div>
          <p className="text-sm text-slate-400">Acceptance in this demo does not authorize a payment.</p>
        </div>}
        {step<3&&<div className="mt-7 flex flex-wrap justify-between gap-3 border-t border-slate-700 pt-5">
          {step>0?<button type="button" className={secondary} onClick={()=>go(step-1)}>Back</button>:<span/>}
          <button type="button" className={primary} disabled={step===0?choice!=='inspect':step===2?!eligible:false} onClick={advance}>{step===0?'Continue to crew dispatch':step===1?'Continue to repair evidence':'Send to supervisor'}</button>
        </div>}
        <details key={step} open={detailed} onToggle={e=>{if(e.currentTarget.open!==detailed)setDetailed(e.currentTarget.open);}} className="mt-6 border-t border-slate-700 pt-4">
          <summary className="min-h-11 cursor-pointer font-semibold text-cyan-200">How this would work technically</summary>
          <div className="mt-2 space-y-3 text-sm leading-relaxed text-slate-300">
            {step===0?<><dl className="grid grid-cols-2 gap-2 rounded-lg bg-slate-950 p-3"><dt>Incident</dt><dd>{scenario.id}</dd><dt>Pressure differential</dt><dd>{scenario.afterBar-scenario.beforeBar} bar / {(scenario.afterBar-scenario.beforeBar)*100} kPa</dd><dt>Correlated sensors</dt><dd>{scenario.sensors}</dd><dt>Confidence</dt><dd>Requires field confirmation</dd></dl><p>Pressure transducers and time-aligned readings can support multi-node event correlation. Thresholds, sampling rate, clock accuracy and false-alarm rates need field calibration. Detection is not the same as surge suppression.</p><Link href="/map" className="text-cyan-200 underline">Explore the network scenarios</Link></>:step===1?<><dl className="grid grid-cols-2 gap-2 rounded-lg bg-slate-950 p-3"><dt>Assumed flow</dt><dd>{scenario.flowKlPerHour} kL/h</dd><dt>Baseline response</dt><dd>{scenario.baselineHours} h</dd><dt>Improved response</dt><dd>{scenario.interventionHours} h</dd><dt>Hours avoided</dt><dd>{avoidedHours} h</dd></dl><p>The proposed dispatch uses spatial correlation to narrow the search area. Pipe topology, wave speed, timing uncertainty and location accuracy must be checked against known incidents.</p><Link href="/architecture#engineering-validation" className="text-cyan-200 underline">Read the engineering validation requirements</Link></>:step===2?<><dl className="grid grid-cols-2 gap-2 rounded-lg bg-slate-950 p-3"><dt>Simulated distance</dt><dd>{distance} m</dd><dt>Proposed radius</dt><dd>{scenario.proximityMeters} m</dd><dt>Evidence recorded</dt><dd>{evidence.filter(Boolean).length}/3</dd><dt>Submission eligible</dt><dd>{eligible?'Yes':'No'}</dd></dl><p>The illustrative 15-metre geofence is a proposed control, not proof of work. Actual GPS uncertainty, asset identity, timestamp integrity, stage sequence, independent inspection and safe pressure testing all require validation.</p><Link href="/pilot-evidence#contractor-claims" className="text-cyan-200 underline">Inspect contractor evidence criteria</Link></>:<><dl className="grid grid-cols-2 gap-2 rounded-lg bg-slate-950 p-3"><dt>Evidence status</dt><dd>{review}</dd><dt>Estimated water avoided</dt><dd>{scenario.flowKlPerHour*avoidedHours} kL/incident</dd><dt>Payment</dt><dd>Not authorised</dd></dl><p>Supervisor acceptance is distinct from hydraulic return-to-service, municipal payment approval and measured water recovery. Track these decisions independently with attributable evidence.</p><Link href="/pilot-evidence" className="text-cyan-200 underline">Open the pilot evidence worksheet</Link></>}
          </div>
        </details>

      </>}
    </section>
    <div className="flex flex-wrap items-center justify-between gap-3"><button type="button" className="min-h-11 text-sm text-slate-300 underline" onClick={reset}>Restart example</button><Link href="/dashboard" className="inline-flex min-h-11 items-center text-sm text-cyan-200 underline">Skip example and see costs & savings</Link></div>
  </div>;
}
