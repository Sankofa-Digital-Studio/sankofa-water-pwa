import Link from 'next/link';
import { CapabilityDisclosure } from '@/components/ui/sankofa/capability-disclosure';

const sections = [
  {
    id: 'field',
    title: 'Field workspace',
    detail: 'Technicians review assigned jobs and record arrival, work performed and repair evidence. Supervisors can use the resulting record to review a closeout.',
    sample: 'A crew receives a burst-pipe job, records what it repaired and attaches a photo for supervisor review.',
  },
  {
    id: 'dossiers',
    title: 'Stakeholder dossiers',
    detail: 'Reviewers can open stakeholder briefing packs with proposal figures and review the letter-of-intent workflow.',
    sample: 'A reviewer reads the proposed pilot scope and estimated costs, then identifies what the team must verify before making a decision.',
  },
];

export default function WorkspaceGuide() {
  return (
    <div className="space-y-8 py-6">
      <div className="max-w-3xl space-y-3">
        <h1 className="text-4xl font-bold tracking-tight">Workspace guide</h1>
        <p className="text-lg text-slate-300">See what staff can do in Civic Verify. The examples below use fictional information. Ask your pilot coordinator about a staff account.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {sections.map(({ id, title, detail, sample }) => (
          <section key={id} id={id} className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-2xl font-semibold">{title}</h2>
            <p className="text-slate-300">{detail}</p>
            <CapabilityDisclosure label="See a fictional example" items={[{ title: 'Example workflow', detail: sample }]} />
            <Link className="inline-flex min-h-11 items-center font-semibold text-cyan-200 hover:underline" href={'/auth/login?redirectTo=/' + id}>
              Staff sign in for {id === 'field' ? 'field work' : 'dossiers'}
            </Link>
          </section>
        ))}
      </div>
      <Link className="inline-flex min-h-11 items-center font-semibold text-cyan-200 hover:underline" href="/#pilot-simulator">Try the public repair simulation</Link>
    </div>
  );
}
