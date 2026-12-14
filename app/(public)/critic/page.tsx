import Link from 'next/link';
import { EvaluationLab } from '@/components/pilot/evaluation-lab';
export const metadata = {title:'Give feedback | Sankofa Water',description:'Tell us what worked and what needs improvement.'};
export default function CriticPage(){
  return <div className="mx-auto max-w-3xl space-y-6">
    <header><p className="text-sm font-semibold text-cyan-300">Your independent opinion</p><h1 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">Help us improve Sankofa Water</h1><p className="mt-4 text-lg leading-relaxed text-slate-300">What made sense? What was confusing? What would you need to see before trusting this system?</p><p className="mt-3 text-sm text-slate-400">If you have not tried the example yet, <Link href="/try" className="text-cyan-200 underline">try it here</Link>. You can still give feedback on any part you have seen.</p></header>
    <nav aria-label="Review tasks" className="rounded-xl border border-slate-700 p-4"><ol className="list-decimal space-y-3 pl-5 text-slate-200"><li><Link href="/try" className="inline-flex min-h-11 items-center text-cyan-200 underline">Try the burst pipe example</Link></li><li><Link href="/review-dossiers" className="inline-flex min-h-11 items-center text-cyan-200 underline">Read the proposed fixes</Link></li><li>Use the form below to tell us what was clear and where you got stuck.</li></ol></nav>
    <EvaluationLab/>
    <p className="text-sm text-slate-400">Do not include personal details or real municipal records. For security concerns, use the repository security policy rather than public issue reports.</p>
  </div>;
}
