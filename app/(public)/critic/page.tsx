import Link from 'next/link';
import { EvaluationLab } from '@/components/pilot/evaluation-lab';

export const metadata = { title: 'Independent evaluation | Sankofa Water', description: 'Test the proposed municipal water workflow with synthetic data and export an independent critique.' };

const tasks = [
  { title: 'Understand the problem', body: 'Can you explain who buys the product, who uses it and what operational outcome it changes?', href: '/', action: 'Review the pilot overview' },
  { title: 'Investigate an alert', body: 'Try the pressure and irrigation scenarios. Assess whether the information supports a human dispatch decision.', href: '/map', action: 'Open network simulation' },
  { title: 'Test the economics', body: 'Change the assumptions and distinguish modelled water-loss exposure from measured financial savings.', href: '/dashboard', action: 'Review the economics' },
  { title: 'Review evidence requirements', body: 'Inspect baseline, commissioning and repair acceptance requirements. Use synthetic values only.', href: '/pilot-evidence', action: 'Open evidence worksheet' },
  { title: 'Challenge the design', body: 'Identify assumptions about sensors, connectivity, spatial accuracy, security and municipal acceptance.', href: '/architecture', action: 'Review architecture' },
];

export default function CriticPage() {
  return <div className="space-y-8 pb-12">
    <section className="rounded-3xl border border-cyan-800 bg-gradient-to-br from-[#102b35] to-slate-950 p-6 sm:p-10">
      <p className="text-sm font-semibold text-cyan-300">Independent evaluation · synthetic data only</p>
      <h1 className="mt-3 text-3xl sm:text-5xl font-bold text-white tracking-tight">Challenge the pilot.</h1>
      <p className="mt-4 max-w-3xl text-slate-300 leading-relaxed">You do not need a municipal account. Explore the proposed workflow, test its assumptions and record where it succeeds or fails. No live infrastructure is connected by this evaluation; do not enter real personal or municipal information.</p>
      <p className="mt-4 text-sm text-slate-300">Suggested evaluation: 15–25 minutes. Hardware performance, offline field synchronization, real-world savings and municipal approvals remain unverified.</p>
      <a href="#field-demo" className="mt-5 inline-flex min-h-12 items-center rounded-xl bg-cyan-300 px-5 font-bold text-slate-950">Start field evidence demo</a>
    </section>
    <section aria-labelledby="tasks-title">
      <h2 id="tasks-title" className="text-2xl font-bold text-white">Evaluation tasks</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tasks.map((task, i) => <article key={task.href} className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-xs font-semibold text-cyan-300">TASK {i + 1}</p><h3 className="mt-2 font-bold text-white">{task.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">{task.body}</p>
          <Link href={task.href} className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-cyan-200 underline underline-offset-4">{task.action}</Link>
        </article>)}
      </div>
    </section>
    <EvaluationLab />
    <p className="text-sm text-slate-400">For responsible bug reports, see the <a className="text-cyan-200 underline" href="https://github.com/Sankofa-Digital-Studio/sankofa-water-pwa/issues/new/choose">GitHub issue templates</a>. Do not publish sensitive information or security vulnerabilities.</p>
  </div>;
}
