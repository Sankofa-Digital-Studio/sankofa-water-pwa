import { REVIEW_SCENARIO as scenario } from '@/lib/constants/review-scenario';

export const crew = [
  'Crew lead · site assessment and handover',
  'Pipe technician · repair and pressure-test evidence',
  'Safety and traffic marshal · work-zone control',
] as const;

export const bookingSlots = ['First response window · 08:00–10:00 SAST', 'Reserve window · 10:00–12:00 SAST'] as const;
export const fiscalStatus = 'On hold · separate municipal authorisation required';

const actionLabels = {
  booked: ['Crew and equipment booked', 'Dispatch operator'],
  submitted: ['Repair evidence submitted', 'Crew lead'],
  returned: ['Evidence returned for correction', 'Supervisor'],
  accepted: ['Example evidence accepted', 'Supervisor'],
} as const;

export type JobAction = keyof typeof actionLabels;
type Evidence = { distance: number; count: number };

export interface DemoJob {
  id: string;
  incident: string;
  slot: number;
  events: Array<{action: JobAction; at: string; evidence?: Evidence}>;
}

const prefix = 'sankofa-water:demo-job:';

export function createDemoJob(slot: number): DemoJob {
  return {
    id: 'DEMO-JOB-' + globalThis.crypto.randomUUID().slice(0, 8).toUpperCase(),
    incident: scenario.id,
    slot,
    events: [],
  };
}

export function recordJobAction(job: DemoJob, action: JobAction, evidence?: Evidence): DemoJob {
  const next = { ...job, events: [...job.events, { action, at: new Date().toISOString(), ...(evidence ? { evidence } : {}) }] };
  window.localStorage.setItem(prefix + next.id, JSON.stringify(next));
  return next;
}

export function readDemoJobs(): { jobs: DemoJob[]; readable: boolean } {
  const jobs: DemoJob[] = [];
  try {
    const storage = window.localStorage;
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (!key?.startsWith(prefix)) continue;
      try {
        const job: DemoJob = JSON.parse(storage.getItem(key) ?? 'null');
        if (job?.id === key.slice(prefix.length) && job.incident === scenario.id && bookingSlots[job.slot] &&
          Array.isArray(job.events) && job.events.length && job.events.every(event =>
            Object.hasOwn(actionLabels, event.action) && Number.isFinite(Date.parse(event.at)) &&
            (!event.evidence || (Number.isFinite(event.evidence.distance) && Number.isInteger(event.evidence.count))))) {
          jobs.push(job);
        }
      } catch {
        // A malformed entry cannot hide other valid bookings.
      }
    }
    return { jobs: jobs.sort((a, b) => (b.events.at(-1)?.at ?? '').localeCompare(a.events.at(-1)?.at ?? '')), readable: true };
  } catch {
    return { jobs: [], readable: false };
  }
}

export const describeJobAction = (action: JobAction) => actionLabels[action];
export const isDemoJobUpdate = (key: string | null) => key === null || key.startsWith(prefix);
