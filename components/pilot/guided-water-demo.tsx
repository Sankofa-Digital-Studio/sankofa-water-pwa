'use client';
import { useEffect, useId, useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import { GuidedStepDiagram } from '@/components/pilot/guided-step-diagram';
import { bookingSlots, createDemoJob, crew, fiscalStatus, recordJobAction, type DemoJob, type JobAction } from '@/lib/utils/demo-work-orders';
import { REVIEW_SCENARIO as scenario, avoidedHours } from '@/lib/constants/review-scenario';

const steps = ['Spot the warning','Send the crew','Check the work','Review the result'];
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
  const [viewPending, startViewTransition] = useTransition();
  const [slot, setSlot] = useState(0);
  const [job, setJob] = useState<DemoJob | null>(null);
  const [jobError, setJobError] = useState('');
  const technicalId = useId();
  const heading=useRef<HTMLHeadingElement>(null);
  const moved=useRef(false);
  useEffect(()=>{if(moved.current) heading.current?.focus();},[step,finished]);
  const eligible=distance<=scenario.proximityMeters && evidence.every(Boolean);
  function go(n:number){moved.current=true;setStep(n);}
  function reset(){setChoice(null);setDistance(25);setEvidence([false,false,false]);setReview('pending');setFinished(false);setJob(null);setSlot(0);setJobError('');go(0);}
  function selectView(value: boolean) {
    startViewTransition(() => setDetailed(value));
  }
  function saveJob(action: JobAction) {
    if (action !== 'booked' && !job) return false;
    try {
      const current = job ?? createDemoJob(slot);
      const proof = action === 'booked' ? undefined : { distance, count: evidence.filter(Boolean).length };
      setJob(recordJobAction(current, action, proof));
      setJobError('');
      return true;
    } catch {
      setJobError('The demo job could not be saved. Allow browser storage and try again.');
      return false;
    }
  }
  function advance(){
    if (step === 1 && !job) return;
    if (step === 2 && (!eligible || !saveJob('submitted'))) return;
    go(Math.min(3,step+1));
  }
  const title=finished?'You have followed a repair from warning to review.':steps[step];
  return <div className="mx-auto max-w-3xl space-y-6">
    <p className="text-sm text-slate-400">Fictional incident · {scenario.id}</p>
    <h1 className="text-3xl font-extrabold text-white sm:text-4xl">Try a burst pipe example</h1>
    <p className="text-base leading-relaxed text-slate-300">A warning suggests there might be a broken pipe. Decide how the town should respond, then check what the crew reports. No account is needed. This example does not send a crew or use your location.</p>
    <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-slate-400">Follow four short steps. Open Detailed view any time for the measurements and assumptions.</p><div role="group" aria-label="View depth" className="inline-flex gap-1 rounded-lg border border-slate-700 bg-slate-900 p-1"><button type="button" aria-controls={technicalId} aria-pressed={!detailed} onClick={()=>selectView(false)} className={"min-h-11 rounded-md px-3 text-sm font-semibold "+(!detailed?"bg-cyan-300 text-slate-950":"text-slate-300")}>Simple view</button><button type="button" aria-controls={technicalId} aria-pressed={detailed} onClick={()=>selectView(true)} className={"min-h-11 rounded-md px-3 text-sm font-semibold "+(detailed?"bg-cyan-300 text-slate-950":"text-slate-300")}>Detailed view</button></div></div>
    <span role="status" className="sr-only">{viewPending ? 'Switching view…' : ''}</span>
    <div aria-label={'Step '+(step+1)+' of 4'} className="space-y-3">
      <ol className="grid grid-cols-4 gap-2">{steps.map((label,i)=><li key={label} aria-current={step===i&&!finished?'step':undefined} className="min-w-0"><div className={'h-2 rounded-full '+(i<=step?'bg-cyan-300':'bg-slate-700')}/><span className="mt-2 block text-xs leading-tight text-slate-300 sm:text-sm">{i+1}. {label}</span></li>)}</ol>
    </div>
    <section aria-busy={viewPending} className="relative rounded-2xl border border-slate-700 bg-slate-900 p-5 sm:p-8">
      <p className="text-sm font-semibold text-cyan-200">{finished?'Example complete':'Step '+(step+1)+' of 4'}</p>
      <h2 ref={heading} tabIndex={-1} className="mt-2 text-2xl font-bold text-white outline-none">{title}</h2>
      {viewPending && <span aria-hidden="true" className="absolute right-5 top-5 size-5 rounded-full border-2 border-cyan-200 border-r-transparent motion-safe:animate-spin" />}
      {jobError && <p role="alert" className="mt-3 text-sm text-amber-200">{jobError}</p>}
        <div className="mt-3 border-b border-slate-700 pb-3">
          <button type="button" aria-expanded={detailed} aria-controls={technicalId} onClick={()=>selectView(!detailed)} className="min-h-11 text-left font-semibold text-cyan-200">
            <span aria-hidden="true" className="mr-2">{detailed ? '▾' : '▸'}</span>Technical notes for this step
          </button>
          <div id={technicalId} hidden={!detailed} className="mt-2 space-y-3 text-sm leading-relaxed text-slate-300">
            {step===0?<><dl className="grid grid-cols-2 gap-2 rounded-lg bg-slate-950 p-3"><dt>Incident</dt><dd>{scenario.id}</dd><dt>Pressure differential</dt><dd>{scenario.afterBar-scenario.beforeBar} bar / {(scenario.afterBar-scenario.beforeBar)*100} kPa</dd><dt>Correlated sensors</dt><dd>{scenario.sensors}</dd><dt>Confidence</dt><dd>Requires field confirmation</dd></dl><p>Pressure transducers and time-aligned readings can support multi-node event correlation. Thresholds, sampling rate, clock accuracy and false-alarm rates need field calibration. Detection is not the same as surge suppression.</p><Link href="/map" className="text-cyan-200 underline">Explore the network scenarios</Link></>:step===1?<><dl className="grid grid-cols-2 gap-2 rounded-lg bg-slate-950 p-3"><dt>Assumed flow</dt><dd>{scenario.flowKlPerHour} kL/h</dd><dt>Baseline response</dt><dd>{scenario.baselineHours} h</dd><dt>Improved response</dt><dd>{scenario.interventionHours} h</dd><dt>Hours avoided</dt><dd>{avoidedHours} h</dd></dl><p>The proposed dispatch uses spatial correlation to narrow the search area. Pipe topology, wave speed, timing uncertainty and location accuracy must be checked against known incidents.</p><Link href="/architecture#engineering-validation" className="text-cyan-200 underline">Read the engineering validation requirements</Link></>:step===2?<><dl className="grid grid-cols-2 gap-2 rounded-lg bg-slate-950 p-3"><dt>Simulated distance</dt><dd>{distance} m</dd><dt>Proposed radius</dt><dd>{scenario.proximityMeters} m</dd><dt>Evidence recorded</dt><dd>{evidence.filter(Boolean).length}/3</dd><dt>Submission eligible</dt><dd>{eligible?'Yes':'No'}</dd></dl><p>The illustrative 15-metre geofence is a proposed control, not proof of work. Actual GPS uncertainty, asset identity, timestamp integrity, stage sequence, independent inspection and safe pressure testing all require validation.</p><Link href="/pilot-evidence#contractor-claims" className="text-cyan-200 underline">Inspect contractor evidence criteria</Link></>:<><dl className="grid grid-cols-2 gap-2 rounded-lg bg-slate-950 p-3"><dt>Evidence status</dt><dd>{review}</dd><dt>Estimated water avoided</dt><dd>{scenario.flowKlPerHour*avoidedHours} kL/incident</dd><dt>Payment</dt><dd>Not authorised</dd></dl><p>Supervisor acceptance is distinct from hydraulic return-to-service, municipal payment approval and measured water recovery. Track these decisions independently with attributable evidence.</p><Link href="/pilot-evidence" className="text-cyan-200 underline">Open the pilot evidence worksheet</Link></>}
          </div>
        </div>
      {!finished && <GuidedStepDiagram step={step} />}
      {finished?<div className="mt-5 space-y-5">
        <p className="leading-relaxed text-slate-300">In this example, a warning led to a crew visit, three evidence checks and a supervisor decision. It shows the proposed process, not proof of real water savings or a payment approval.</p>
        <div className="flex flex-wrap gap-3"><Link className={primary+' w-full sm:w-auto'} href="/review-dossiers">Next: read the repair proposals</Link><Link className={secondary+' w-full sm:w-auto'} href="/dashboard">Next: see possible costs and savings</Link></div>
        <p className="text-sm text-slate-400">{job && <><Link className="text-cyan-200 underline" href={'/dashboard#' + job.id}>Track the demo job</Link><span> · </span></>}<Link className="text-cyan-200 underline" href="/dashboard#cfo-analysis">Open the financial model</Link><span> · </span><Link className="text-cyan-200 underline" href="/critic">Give feedback</Link></p>
      </div>:<>
        {step===0&&<div className="mt-5 space-y-4">
          <p className="text-slate-200">{scenario.sensors} example sensors notice a sudden drop in water pressure at the same time. That may mean a pipe has burst, but it is not certain.</p>
          <fieldset className="space-y-2"><legend className="mb-2 font-bold text-white">What should the team do?</legend>
            {([{value:'inspect',label:'Investigate the warning'},{value:'watch',label:'Ignore the warning'}] as const).map(x=><label key={x.value} className="flex min-h-12 items-center gap-3 rounded-lg border border-slate-600 p-3 text-slate-100"><input name="alert-choice" type="radio" checked={choice===x.value} onChange={()=>setChoice(x.value)} className="size-5 accent-cyan-300"/>{x.label}</label>)}
          </fieldset>
          {choice&&<p role="status" className="text-sm leading-relaxed text-cyan-100">{choice==='inspect'?'Good next step. A person should check the warning before sending a crew.':'Ignoring a possible burst could allow more water to escape. Try investigating the warning instead.'}</p>}
        </div>}
        {step===1&&<div className="mt-5 space-y-4"><p className="leading-relaxed text-slate-200">The operator checks the warning and asks a repair crew to inspect the suspected area. The sensor helps narrow down where to look; it cannot prove exactly where the break is.</p>
          <section className="space-y-4 rounded-xl border border-slate-700 bg-slate-950 p-4 sm:p-5" aria-labelledby="demo-work-order">
            <h3 id="demo-work-order" className="font-semibold text-cyan-300">Example work order</h3>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-slate-400">Job number</dt><dd>{job?.id ?? 'Assigned on booking'}</dd></div>
              <div><dt className="text-slate-400">Incident</dt><dd>{scenario.id} · Possible burst pipe</dd></div>
              <div className="sm:col-span-2"><dt className="text-slate-400">Inspection area</dt><dd>{scenario.location}</dd></div>
              <div><dt className="text-slate-400">Proposed equipment</dt><dd>Service vehicle, repair kit and pressure gauge</dd></div>
              <div><dt className="text-slate-400">Payment status</dt><dd>{fiscalStatus}</dd></div>
            </dl>
            <div><h4 className="font-semibold">Proposed crew</h4><ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-200">{crew.map(role => <li key={role}>{role}</li>)}</ul></div>
            {job ? <div className="space-y-2">
              <p role="status" className="text-sm text-cyan-200">Crew booked in this demo · {bookingSlots[job.slot]}</p>
              <Link href={'/dashboard#' + job.id} className="inline-flex min-h-11 items-center text-cyan-200 underline">Track {job.id} on the dashboard</Link>
            </div> : <div className="space-y-3">
              <label htmlFor="crew-slot" className="block text-sm font-semibold">Simulated booking window</label>
              <select id="crew-slot" value={slot} onChange={event => setSlot(Number(event.target.value))} className="block min-h-11 w-full max-w-sm rounded-lg border border-slate-600 bg-slate-900 px-3 text-sm text-white">
                {bookingSlots.map((label, index) => <option value={index} key={label}>{label}</option>)}
              </select>
              <button type="button" className={secondary} onClick={() => saveJob('booked')}>Book demo crew</button>
            </div>}
          </section>
          <p className="text-sm text-slate-400">The landmark is real. The burst, crew and booking are fictional. <a href={scenario.locationSource} className="text-cyan-200 underline">Verify the landmark</a>.</p>
        </div>}
        {step===2&&<div className="mt-5 space-y-5">
          <p className="leading-relaxed text-slate-200">First, choose Move crew near the pipe. Then tick each item as you imagine the crew collecting it. The three items show the damage, the repair and how the site was left.</p>
          <button type="button" className={secondary} onClick={() => setDistance(5)}>Move crew near the pipe</button>
          <label htmlFor="demo-distance" className="block font-semibold">Distance from repair site: {distance} metres</label>
          <input id="demo-distance" aria-label="Simulated distance" className="w-full accent-cyan-300" type="range" min="0" max="40" value={distance} onChange={e=>setDistance(Number(e.target.value))}/>
          <p role="status" className="text-sm text-cyan-100">{distance<=scenario.proximityMeters?'Close enough in this example. You can record evidence.':`Too far away. Move to ${scenario.proximityMeters} metres or less to continue.`}</p>
          <fieldset disabled={distance>scenario.proximityMeters} className="space-y-2 disabled:opacity-50"><legend className="mb-2 font-semibold">What the crew should show</legend>{proofs.map((proof,i)=><label key={proof} className="flex min-h-12 items-center gap-3 rounded-lg border border-slate-600 p-3"><input type="checkbox" checked={evidence[i]===true} disabled={i>0&&!evidence[i-1]} onChange={e=>setEvidence(prev=>prev.map((v,j)=>j===i?e.target.checked:j>i&&!e.target.checked?false:v))} className="size-5 shrink-0 accent-cyan-300"/>{proof}</label>)}</fieldset>
          {review==='returned'&&<p className="text-sm text-amber-200">The supervisor asked for corrections. Record the evidence again before submitting.</p>}
          <p className="text-sm text-slate-400">This is a simulation, not a real location check or photo capture.</p>
        </div>}
        {step===3&&<div className="mt-5 space-y-5"><p className="leading-relaxed text-slate-200">You are now the person checking the repair report. Accept it if the location and all three items make sense. If something needs to be fixed or explained, choose Ask for corrections.</p>
          <div className="rounded-xl border border-slate-700 bg-slate-950 p-4 text-sm"><p>Example location: {distance} metres from the site</p><p className="mt-2">{evidence.filter(Boolean).length} of 3 evidence items recorded</p></div>
          <div className="flex flex-wrap gap-3"><button type="button" className={primary} onClick={()=>{if(saveJob('accepted')){setReview('accepted');moved.current=true;setFinished(true);}}}>Accept example evidence</button><button type="button" className={secondary} onClick={()=>{if(saveJob('returned')){setReview('returned');setEvidence([false,false,false]);go(2);}}}>Ask for corrections</button></div>
          <p className="text-sm text-slate-400">Acceptance in this demo does not authorize a payment.</p>
        </div>}
        {step<3&&<div className="mt-7 flex flex-wrap justify-between gap-3 border-t border-slate-700 pt-5">
          {step>0?<button type="button" className={secondary} onClick={()=>go(step-1)}>Back</button>:<span/>}
          <button type="button" className={primary} disabled={step===0?choice!=='inspect':step===1?!job:!eligible} onClick={advance}>{step===0?'Continue to crew dispatch':step===1?'Continue to repair evidence':'Send to supervisor'}</button>
        </div>}
      </>}
    </section>
    <div className="flex flex-wrap items-center justify-between gap-3"><button type="button" className="min-h-11 text-sm text-slate-300 underline" onClick={reset}>Restart example</button><Link href="/dashboard" className="inline-flex min-h-11 items-center text-sm text-cyan-200 underline">Skip example and see costs & savings</Link></div>
  </div>;
}
