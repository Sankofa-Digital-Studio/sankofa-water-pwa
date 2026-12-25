'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { REVIEW_SCENARIO as sample, avoidedHours } from '@/lib/constants/review-scenario';
import { summaries } from '@/lib/constants/review-briefs';
import { estimate, fields, incident, monthly, readStage } from '@/lib/utils/review-case';

const key = 'civic-verify:synthetic:v1';
const panel = 'min-w-0 space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-6';
const action = 'min-h-11 rounded-xl bg-cyan-300 px-4 py-2 font-semibold text-slate-950 hover:bg-cyan-200';
const input = 'mt-2 block min-h-11 w-full min-w-0 rounded-lg border border-slate-600 bg-slate-950 px-3 text-slate-100';
const questions = ['I understand the problem this solves','I knew what to do next','The repair example made sense','The costs and savings were understandable','I know what has not yet been proven'];
const actions = ['Simulate crew assignment', 'Simulate arrival', ...sample.proofs.map((_, i) => 'Simulate proof ' + (i + 1))];
const money = new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR' });

export default function Review() {
  const [stage, setStage] = useState<number | null>(null);
  const [volatile, setVolatile] = useState(false);
  const [values, setValues] = useState<string[]>(() => fields.map(([, value]) => String(value)));
  const [ratings, setRatings] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const lastAction = useRef(-Infinity);
  const result = estimate(values);

  useEffect(() => {
    function restore() {
      try { setStage(readStage(sessionStorage.getItem(key))); }
      catch { setStage(0); setVolatile(true); }
    }
    restore();
  }, []);

  function record(next: number) {
    const now = performance.now();
    if (next && now - lastAction.current < 550) return;
    lastAction.current = now;
    setStage(next);
    try {
      if (next) sessionStorage.setItem(key, String(next));
      else sessionStorage.removeItem(key);
      setVolatile(false);
    } catch { setVolatile(true); }
  }

  function download() {
    const report = { schema: 'sankofa.evaluation/v2', mode: 'synthetic', createdAt: new Date().toISOString(),
      ratings: Object.fromEntries(questions.map(q => [q, ratings[q] || 'not assessed'])), notes: '' };
    const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'civic-verify-evaluation.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    setMessage('Download requested. Nothing was sent.');
  }

  return <div className="space-y-8 py-6 text-pretty">
    <div className="max-w-3xl space-y-3">
      <p className="font-semibold text-cyan-200">Fictional exercise · {sample.id}</p>
      <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">Pilot review workbook</h1>
      <p className="text-lg text-slate-300">Two sensors show a drop from {sample.beforeBar} to {sample.afterBar} bar on {sample.location}. Test a possible response without dispatching a crew or collecting location data.</p>
    </div>
    <a href="/demo.html" className="inline-flex min-h-12 items-center rounded-xl bg-teal-200 px-4 font-bold text-slate-950">Open guided simulation →</a>
    <div className="grid gap-4 md:grid-cols-2">
      <section className={panel}>
        <h2 className="text-2xl font-semibold">Practice log</h2>
        <p>Use this independent checklist to rehearse the steps. It does not change the guided simulation.</p>
        <p role="status" className="text-cyan-200">{stage === null ? 'Loading…' : [
          'Alert received. Check the pressure readings.',
          'Crew assigned. Assume arrival within 15 metres.',
          'Crew on site. Record three examples of evidence.',
          'First proof recorded. Check the repair.',
          'Second proof recorded. Check the site.',
          'All three proofs recorded. Ready for a simulated supervisor review.'
        ][stage]}</p>
        <ol className="space-y-3">{['Crew assigned', 'Arrival within 15 metres', ...sample.proofs].map((label, i) =>
          <li key={label} className={i < (stage ?? 0) ? 'text-cyan-200' : 'text-slate-300'}>{i < (stage ?? 0) ? '✓ Done · ' : (i + 1) + '. '}{label}</li>)}</ol>
        <div className="flex flex-wrap gap-3">
          {stage !== null && stage < actions.length && <button className={action} onClick={() => record(stage + 1)}>{actions[stage]}</button>}
          <button className="min-h-11 px-2 text-cyan-200 underline" onClick={() => { if (performance.now() - lastAction.current >= 550) record(0); }}>Reset log</button>
        </div>
        <p className="text-sm text-slate-300">{volatile ? 'Storage unavailable. Progress may be lost on reload.' : 'Only the repair step survives a reload in this tab. Reset clears that step.'}</p>
      </section>
      <section className={panel}>
        <h2 className="text-2xl font-semibold">What could change?</h2>
        <p>Assume a constant leak of {sample.flowKlPerHour} kL per hour. Repairing it in {sample.interventionHours} hours instead of {sample.baselineHours} would save {avoidedHours} hours of leakage.</p>
        <p className="text-3xl font-bold text-cyan-200">{incident} kL per leak</p>
        <p>At three comparable incidents a month, that adds up to {monthly} kL. These figures are illustrative.</p>
        <details>
          <summary className="min-h-11 cursor-pointer text-cyan-200">How would engineers verify this?</summary>
          <p>Check sensor calibration and compare nearby readings. Rule out valve changes and scheduled shutdowns. Measure flow independently. Pressure alone cannot establish leak volume. Compare time-stamped repair records and confirm the pressure recovered.</p>
        </details>
        <Link className="inline-flex min-h-11 items-center text-cyan-200 underline" href="/economics">Open the existing pilot worksheet</Link>
      </section>
    </div>
    <section id="costs" className={panel}>
      <h2 className="text-2xl font-semibold">Test the first year</h2>
      <p>Use hypothetical figures. Count only separately avoided repairs, excluding savings already included in water or operating costs. Assume equal month-end cash flows.</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{fields.map(([label, , max], i) =>
        <label key={label} className="min-w-0">{label}
          <input className={input} inputMode="decimal" value={values[i]} onChange={e => setValues(values.map((v, j) => j === i ? e.target.value : v))}/>
          <span className="text-sm text-slate-300">0 to {max}</span>
        </label>)}</div>
      {result ? <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[
        ['Gross monthly value', money.format(result.gross)], ['Avoidable monthly cost', money.format(result.cash)],
        ['Net monthly benefit', money.format(result.net)], ['Net present value', money.format(result.npv)],
        ['Return on setup fee', result.roi === null ? 'No setup fee' : result.roi.toLocaleString('en-ZA', {notation: 'compact', maximumSignificantDigits: 5}) + '%'],
        ['Simple payback', result.roi === null ? 'No setup fee' : result.payback === null ? 'No payback' : result.payback > 12 ? 'Beyond year one' : Math.ceil(result.payback) + ' mo.']
      ].map(([title, value]) => <div key={title} className="min-w-0"><dt>{title}</dt><dd className="text-sm font-semibold text-cyan-200 sm:text-base">{value}</dd></div>)}</dl>
        : <p role="alert">Check each range. Use a decimal point and up to two decimal places.</p>}
    </section>
    <section className={panel}>
      <h2 className="text-2xl font-semibold">Five draft proposals</h2>
      <p>Fictional examples for discussion only. No approval or signature is requested.</p>
      <a className="inline-flex min-h-11 items-center text-cyan-200 underline" href="/civic-review.html" download="stakeholder-demo.html">Download offline presentation (HTML)</a>
      {Object.values(summaries).map(item => <details key={item.title} className="space-y-3 border-t border-slate-700 pt-3">
        <summary className="min-h-11 cursor-pointer font-semibold text-cyan-200">{item.title}</summary>
        <p>{item.problem}</p><p>{item.plan}</p><p><strong>Trial check. </strong>{item.check}</p>
      </details>)}
    </section>
    <section className={panel}>
      <h2 className="text-2xl font-semibold">Review the exercise</h2>
      <div className="grid gap-4 sm:grid-cols-2">{questions.map(q => <label key={q} className="min-w-0">{q}
        <select className={input} value={ratings[q] || 'not assessed'} onChange={e => { setRatings({...ratings, [q]: e.target.value}); setMessage(''); }}>
          {['Not assessed', 'Strongly disagree', 'Disagree', 'Not sure', 'Agree', 'Strongly agree'].map((option, i) => <option key={option} value={i ? String(i) : 'not assessed'}>{option}</option>)}
        </select></label>)}</div>
      <p>Download ratings and the review time to your device. Share the file with the pilot coordinator only if you choose.</p>
      <button className={action} onClick={download}>Download review (JSON)</button>
      <p role="status">{message}</p>
    </section>
  </div>;
}
