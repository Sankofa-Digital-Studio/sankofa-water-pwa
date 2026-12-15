'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { PILOT_WORKSTREAMS } from '@/lib/constants/pilot-evidence';
import { summarisePilotReadings, type PilotReadings } from '@/lib/utils/pilot-evidence.utils';

type Draft = { readings: PilotReadings; checks: Record<string, boolean> };

const STORAGE_KEY = 'sankofa-water:pilot-evidence:v1';
const EMPTY_DRAFT: Draft = { readings: {}, checks: {} };

function loadDraft(): Draft {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return EMPTY_DRAFT;

  const parsed = JSON.parse(raw) as Partial<Draft> | null;
  const readings: PilotReadings = {};
  const checks: Draft['checks'] = {};
  for (const workstream of PILOT_WORKSTREAMS) {
    for (const metric of workstream.metrics) {
      const value = parsed?.readings?.[metric.id];
      if (typeof value === 'string') readings[metric.id] = value;
    }
    for (const check of workstream.checks) {
      checks[check.id] = parsed?.checks?.[check.id] === true;
    }
  }
  return { readings, checks };
}

export function PilotEvidenceForm() {
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [message, setMessage] = useState('');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const restore = window.setTimeout(() => {
      try {
        setDraft(loadDraft());
      } catch {
        setMessage('The device draft could not be loaded. You can still enter and download a worksheet.');
      } finally {
        setReady(true);
      }
    }, 0);
    return () => window.clearTimeout(restore);
  }, []);

  function saveDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
      setMessage('Draft saved on this device.');
    } catch {
      setMessage('Device storage is unavailable. Download a copy to retain your entries.');
    }
  }

  function downloadDraft(form: HTMLFormElement | null) {
    if (!form?.reportValidity()) return;

    const worksheet = {
      type: 'Sankofa Water pilot worksheet draft',
      exportedAt: new Date().toISOString(),
      workstreams: PILOT_WORKSTREAMS.map((workstream) => ({
        title: workstream.title,
        sources: workstream.sources,
        checkpoints: workstream.checks.map(({ id, label }) => ({
          label,
          recorded: draft.checks[id] === true,
        })),
        measurements: workstream.metrics.map(({ id, label, unit }) => ({
          label,
          unit,
          value: draft.readings[id]?.trim() ? Number(draft.readings[id]) : null,
        })),
      })),
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(worksheet, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sankofa-water-pilot-evidence.json';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <form onSubmit={saveDraft} className="space-y-6">
      <fieldset disabled={!ready} className="space-y-6">
        <legend className="sr-only">Pilot evidence worksheet</legend>
        {PILOT_WORKSTREAMS.map((workstream, index) => {
          const readings = Object.fromEntries(workstream.metrics.map(({ id }) => [id, draft.readings[id] ?? '']));
          const valid = workstream.metrics.every(({ id, min, max, whole }) => {
            if (!readings[id]) return true;
            const value = Number(readings[id]);
            return Number.isFinite(value)
              && (min === undefined || value >= min)
              && (max === undefined || value <= max)
              && (!whole || Number.isInteger(value));
          });
          const summaries = valid ? summarisePilotReadings(workstream.id, readings) : [];
          return (
            <section key={workstream.id} id={workstream.id} aria-labelledby={`${workstream.id}-heading`} className="scroll-mt-36 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-7">
              <h2 id={`${workstream.id}-heading`} className="text-xl font-bold text-white">{workstream.title}</h2>
              <p className="mt-2 max-w-4xl text-sm leading-relaxed text-slate-300">{workstream.evidence}</p>
              <p className="mt-2 max-w-4xl text-sm leading-relaxed text-slate-300">{workstream.commercial}</p>
              <ul className="mt-2 flex flex-wrap gap-x-5 text-sm">
                {workstream.sources.map((source) => (
                  <li key={source.href}><a href={source.href} className="inline-flex min-h-11 items-center text-cyan-200 underline">{source.label}</a></li>
                ))}
              </ul>
              <details className="mt-2 border-t border-slate-800 pt-3" open={index === 0 || undefined}>
                <summary className="min-h-11 cursor-pointer py-2 font-semibold text-cyan-200">Checklist and measurements</summary>
                <fieldset className="mb-5">
                  <legend className="mb-2 text-sm font-semibold text-white">Evidence recorded</legend>
                  {workstream.checks.map(({ id, label }) => (
                    <label key={id} className="flex min-h-11 items-center gap-3 py-1 text-sm text-slate-200">
                      <input type="checkbox" checked={draft.checks[id] === true} className="h-5 w-5 shrink-0 accent-cyan-400"
                        onChange={({ target }) => {
                          const checked = target.checked;
                          setDraft((current) => ({ ...current, checks: { ...current.checks, [id]: checked } }));
                          setMessage('');
                        }}
                      />
                      {label}
                    </label>
                  ))}
                </fieldset>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {workstream.metrics.map(({ id, label, unit, min, max, whole }) => (
                    <label key={id} className="grid content-end gap-2 text-sm text-slate-200">
                      <span>{label} <span className="text-slate-400">({unit})</span></span>
                      <input type="number" inputMode={whole ? 'numeric' : 'decimal'} min={min} max={max} step={whole ? 1 : 'any'}
                        className="min-h-11 w-full rounded-lg border border-slate-600 bg-slate-950 px-3 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
                        value={readings[id]}
                        onChange={({ target }) => {
                          const value = target.value;
                          setDraft((current) => ({ ...current, readings: { ...current.readings, [id]: value } }));
                          setMessage('');
                        }}
                        onInvalid={(event) => {
                          const details = event.currentTarget.closest('details');
                          if (details) details.open = true;
                        }}
                      />
                    </label>
                  ))}
                </div>
                <div aria-live="polite">
                  {summaries.map((summary) => <p key={summary} className="mt-3 text-sm text-cyan-100">{summary}</p>)}
                </div>
              </details>
            </section>
          );
        })}
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className="min-h-11 rounded-lg bg-cyan-300 px-4 font-semibold text-slate-950 hover:bg-cyan-200">Save device draft</button>
          <button type="button" onClick={(event) => downloadDraft(event.currentTarget.form)} className="min-h-11 rounded-lg border border-slate-600 px-4 font-semibold text-white hover:bg-slate-800">Download draft</button>
        </div>
      </fieldset>
      <p role="status" className="text-sm text-cyan-200">{message}</p>
    </form>
  );
}
