'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { REVIEW_SCENARIO as scenario } from '@/lib/constants/review-scenario';
import { bookingSlots, crew, describeJobAction, fiscalStatus, isDemoJobUpdate, readDemoJobs } from '@/lib/utils/demo-work-orders';

const dateFormat = new Intl.DateTimeFormat('en-ZA', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Johannesburg',
});

export function DemoJobRegister() {
  const [register, setRegister] = useState<ReturnType<typeof readDemoJobs> | null>(null);

  useEffect(() => {
    const refresh = () => setRegister(readDemoJobs());
    const onStorage = (event: StorageEvent) => { if (isDemoJobUpdate(event.key)) refresh(); };
    refresh();
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (register?.jobs.some(job => job.id === id)) document.getElementById(id)?.scrollIntoView();
  }, [register]);

  return (
    <section id="work-order-register" aria-labelledby="work-orders-title" className="scroll-mt-6 space-y-4 rounded-2xl border border-slate-700 bg-slate-900 p-5 sm:p-6">
      <h2 id="work-orders-title" className="text-xl font-bold text-white">Demo work-order register</h2>
      <p className="text-sm text-slate-300">Track crew bookings and decisions by job number. This register contains simulated records from this browser only.</p>
      {register && !register.readable && <p role="status" className="text-amber-200">Browser storage is unavailable. Saved demo jobs cannot be displayed.</p>}
      {register?.readable && !register.jobs.length && <p className="text-sm text-slate-400">No demo jobs booked. <Link href="/try" className="text-cyan-200 underline">Try the example</Link> to create one.</p>}
      {register?.jobs.map(job => {
        const latest = job.events.at(-1);
        return (
          <article key={job.id} id={job.id} className="space-y-3 rounded-xl border border-slate-700 bg-slate-950 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold text-cyan-200">{job.id}</h3>
              {latest && <span className="text-sm text-slate-200">{describeJobAction(latest.action)[0]}</span>}
            </div>
            <dl className="grid gap-2 text-sm sm:grid-cols-2">
              <div><dt className="text-slate-400">Incident and location</dt><dd>{job.incident} · {scenario.location}</dd></div>
              <div><dt className="text-slate-400">Simulated booking</dt><dd>{bookingSlots[job.slot]}</dd></div>
              <div><dt className="text-slate-400">Proposed crew</dt><dd>{crew.map(role => role.split(' · ')[0]).join(', ')}</dd></div>
              <div><dt className="text-slate-400">Payment status</dt><dd>{fiscalStatus}</dd></div>
            </dl>
            <div className="border-t border-slate-700 pt-3">
              <h4 className="text-sm font-semibold">Activity history</h4>
              <ol className="mt-2 space-y-2 text-sm text-slate-300">
                {job.events.map(({ action, at, evidence }, index) => {
                  const [label, role] = describeJobAction(action);
                  return <li key={index}><time dateTime={at}>{dateFormat.format(new Date(at))} SAST</time> · {role} · {label}{evidence && ' · ' + evidence.count + ' evidence items at ' + evidence.distance + ' m'}</li>;
                })}
              </ol>
            </div>
          </article>
        );
      })}
    </section>
  );
}
