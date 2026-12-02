'use client';
import {useState} from 'react';
const criteria=['I understand the problem this solves','I knew what to do next','The repair example made sense','The costs and savings were understandable','I know what has not yet been proven'];
export function EvaluationLab(){
 const [ratings,setRatings]=useState<Record<string,string>>({});
 const [notes,setNotes]=useState('');
 const [status,setStatus]=useState('');
 function exportReview(){
  const report={schema:'sankofa.evaluation/v2',mode:'synthetic',createdAt:new Date().toISOString(),ratings:Object.fromEntries(criteria.map(c=>[c,ratings[c]||'not assessed'])),notes};
  const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='sankofa-water-evaluation.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setStatus('File ready to share with the project owner. Nothing was sent automatically.');
 }
 return <section aria-labelledby="feedback-title" className="rounded-2xl border border-slate-700 bg-slate-900 p-5 sm:p-8">
  <h2 id="feedback-title" className="text-xl font-bold text-white">Tell us about your experience</h2>
  <p className="mt-2 text-sm leading-relaxed text-slate-300">Choose an answer only for things you have seen. No account is needed.</p>
  <div className="mt-6 space-y-5">{criteria.map(c=><label key={c} className="block font-semibold text-slate-100">{c}<select value={ratings[c]||''} onChange={e=>setRatings(prev=>({...prev,[c]:e.target.value}))} className="mt-2 block min-h-12 w-full rounded-lg border border-slate-600 bg-slate-950 p-3 text-base text-white"><option value="">Not assessed</option><option value="1">Strongly disagree</option><option value="2">Disagree</option><option value="3">Not sure</option><option value="4">Agree</option><option value="5">Strongly agree</option></select></label>)}</div>
  <label className="mt-6 block font-semibold">What should we change?<textarea rows={5} maxLength={4000} className="mt-2 block w-full rounded-lg border border-slate-600 bg-slate-950 p-3 text-base text-white" placeholder="Tell us what confused you, or what was missing." value={notes} onChange={e=>setNotes(e.target.value)}/></label>
  <button type="button" onClick={exportReview} className="mt-6 min-h-12 rounded-xl bg-cyan-300 px-5 py-3 font-bold text-slate-950 hover:bg-cyan-200">Download my feedback</button>
  <p className="mt-3 text-sm text-slate-400">Your feedback stays on this page until you download it. Send the file to the person who invited you.</p><p role="status" className="mt-2 text-sm text-cyan-200">{status}</p>
 </section>;
}
