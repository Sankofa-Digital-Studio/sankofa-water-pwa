import Link from 'next/link';
import { EvaluationLab } from '@/components/pilot/evaluation-lab';
export const metadata = {title:'Give feedback | Sankofa Water',description:'Tell us what worked and what needs improvement.'};
export default function CriticPage(){
  return <div className="mx-auto max-w-3xl space-y-6">
    <header><p className="text-sm font-semibold text-cyan-300">Your independent opinion</p><h1 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">Help us improve Sankofa Water</h1><p className="mt-4 text-lg leading-relaxed text-slate-300">What made sense? What was confusing? What would you need to see before trusting this system?</p><p className="mt-3 text-sm text-slate-400">If you have not tried the example yet, <Link href="/try" className="text-cyan-200 underline">try it here</Link>. You can still give feedback on any part you have seen.</p></header>
    <EvaluationLab/>
    <p className="text-sm text-slate-400">Do not include personal details or real municipal records. For security concerns, use the repository security policy rather than public issue reports.</p>
  </div>;
}
