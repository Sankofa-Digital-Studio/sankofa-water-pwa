import { PilotEvidenceForm } from '@/components/pilot/pilot-evidence-form';
import { PILOT_WORKSTREAMS } from '@/lib/constants/pilot-evidence';

export const metadata = {
  title: 'Pilot evidence worksheet',
  description: 'Plan and review district water loss, surge commissioning, contractor claims and repair outcomes.',
};

export default function PilotEvidencePage() {
  return (
    <div className="space-y-7 pb-10">
      <header>
        <h1 className="text-3xl font-extrabold text-white sm:text-4xl">Pilot evidence worksheet</h1>
        <p className="mt-3 max-w-3xl text-slate-300">Record aggregate measurements and evidence checks for a supervised municipal water pilot. Save a draft on this device or download it for review.</p>
        <p className="mt-2 max-w-3xl text-sm text-slate-400">Keep personal data, invoice details and evidence attachments in your approved municipal system. Official sign-off and payment approval remain with authorised staff.</p>
        <nav aria-label="Pilot evidence sections" className="mt-4 flex flex-wrap gap-x-5 gap-y-1">
          {PILOT_WORKSTREAMS.map(({ id, title }) => (
            <a key={id} href={`#${id}`} className="inline-flex min-h-11 items-center text-sm font-semibold text-cyan-200 underline">{title}</a>
          ))}
        </nav>
      </header>
      <PilotEvidenceForm />
    </div>
  );
}
