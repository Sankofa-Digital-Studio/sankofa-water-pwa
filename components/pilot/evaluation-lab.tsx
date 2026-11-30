'use client';

import { useState } from 'react';

const stages = ['Excavation evidence', 'Repair and pressure-test evidence', 'Site reinstatement evidence'];
const criteria = ['Problem and value clarity', 'Navigation and ease of use', 'Alert triage usefulness', 'Field evidence and accountability', 'Credibility of economics', 'Engineering and pilot feasibility'];

export function EvaluationLab() {
  const [distance, setDistance] = useState(25);
  const [evidence, setEvidence] = useState([false, false, false]);
  const [submitted, setSubmitted] = useState(false);
  const [review, setReview] = useState<'pending' | 'accepted' | 'returned'>('pending');
  const [ratings, setRatings] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('');
  const eligible = distance <= 15 && evidence.every(Boolean);
  function reset() { setDistance(25); setEvidence([false,false,false]); setSubmitted(false); setReview('pending'); }
  function exportReview() {
    const report = { schema: 'sankofa.evaluation/v1', mode: 'synthetic', createdAt: new Date().toISOString(), fieldDemo: { distance, evidence, submitted, review }, ratings: Object.fromEntries(criteria.map(c => [c, ratings[c] || 'not assessed'])), notes };
    const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], {type:'application/json'}));
    const a = document.createElement('a'); a.href = url; a.download = 'sankofa-water-evaluation.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); setStatus('Evaluation file prepared. Share it directly with the project owner.');
  }
  const primary = 'min-h-11 rounded-lg bg-cyan-300 px-4 py-2 font-semibold text-slate-950 disabled:opacity-40 disabled:cursor-not-allowed';
  const secondary = 'min-h-11 rounded-lg border border-slate-600 px-4 py-2 text-slate-100 hover:bg-slate-800';
  return <div className="space-y-8">
    <section id="field-demo" aria-labelledby="field-title" className="scroll-mt-36 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Interactive sandbox · no server writes</p>
      <h2 id="field-title" className="mt-2 text-2xl font-bold text-white">Field evidence demo</h2>
      <p className="mt-2 text-slate-300">Test the proposed geofence and evidence gate on a fictional incident. The slider and checkboxes simulate observations, not GPS or camera verification.</p>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <label htmlFor="demo-distance" className="block font-semibold">Simulated distance: {distance} m</label>
          <input id="demo-distance" aria-label="Simulated distance" type="range" min="0" max="40" value={distance} disabled={submitted} onChange={e=>setDistance(Number(e.target.value))} className="w-full accent-cyan-300"/>
          <p role="status" className="text-sm text-slate-200">{distance <= 15 ? 'Within illustrative 15 m limit' : 'Outside illustrative 15 m limit — submission blocked'}</p>
          <fieldset disabled={submitted || distance > 15} className="space-y-3 disabled:opacity-60"><legend className="mb-2 font-semibold">Simulate evidence collection</legend>
            {stages.map((stage,i)=><label key={stage} className="flex min-h-11 items-center gap-3 rounded-lg border border-slate-700 p-3"><input type="checkbox" checked={evidence[i]} disabled={i>0 && !evidence[i-1]} onChange={e=>setEvidence(prev=>prev.map((v,j)=>j===i?e.target.checked:j>i&&!e.target.checked?false:v))} className="size-5 accent-cyan-300"/>{stage}</label>)}
          </fieldset>
        </div>
        <div className="space-y-4 rounded-xl border border-slate-700 bg-slate-950 p-5">
          <h3 className="font-bold text-white">Supervisor review</h3><p className="text-sm text-slate-300">{evidence.filter(Boolean).length}/3 simulated evidence stages recorded.</p>
          {!submitted ? <button type="button" className={primary} disabled={!eligible} onClick={()=>{setSubmitted(true);setReview('pending');}}>Submit simulated evidence</button> : review==='pending' ? <div className="flex flex-wrap gap-2"><button className={primary} onClick={()=>setReview('accepted')}>Accept demo evidence</button><button className={secondary} onClick={()=>{setReview('returned');setSubmitted(false);setEvidence([false,false,false]);}}>Return for correction</button></div> : null}
          <p aria-live="polite" className="text-sm text-cyan-200">{review==='accepted'?'Demo evidence accepted — no payment authorization.':review==='returned'&&!submitted?'Returned for correction.':submitted?'Awaiting simulated supervisor review.':'Complete all stages within the example geofence.'}</p>
          <button type="button" className={secondary} onClick={reset}>Reset demo</button>
        </div>
      </div>
    </section>
    <section aria-labelledby="rubric-title" className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-8">
      <h2 id="rubric-title" className="text-2xl font-bold text-white">Independent critique</h2><p className="mt-2 text-slate-300">Rate only what you tested. Unrated criteria remain not assessed. Feedback stays in this page until you export it; no account or submission service is required.</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">{criteria.map(c=><label key={c} className="block text-sm font-semibold">{c}<select className="mt-2 block min-h-11 w-full rounded-lg border border-slate-600 bg-slate-950 p-2 text-white" value={ratings[c]||''} onChange={e=>setRatings(prev=>({...prev,[c]:e.target.value}))}><option value="">Not assessed</option><option value="1">1 — Major issues</option><option value="2">2 — Needs improvement</option><option value="3">3 — Adequate</option><option value="4">4 — Good</option><option value="5">5 — Excellent</option></select></label>)}</div>
      <label className="mt-5 block text-sm font-semibold">Observations, failures and suggested improvements<textarea rows={5} maxLength={4000} className="mt-2 block w-full rounded-lg border border-slate-600 bg-slate-950 p-3 text-white" value={notes} onChange={e=>setNotes(e.target.value)} placeholder="What did you expect? What happened? What evidence would change your assessment?"/></label>
      <button type="button" onClick={exportReview} className={primary+' mt-5'}>Export independent evaluation</button><p role="status" className="mt-3 text-sm text-cyan-200">{status}</p>
    </section>
  </div>;
}
