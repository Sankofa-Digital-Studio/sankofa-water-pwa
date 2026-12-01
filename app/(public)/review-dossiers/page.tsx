import Link from 'next/link';
import {FORMAL_DOSSIERS} from '@/lib/constants/dossiers';
import {DossierViewer} from '@/components/dossiers/dossier-viewer';
export const metadata={title:'Draft intervention proposals'};
export default function ReviewDossiers(){
 return <div className="space-y-7"><Link href="/explore" className="inline-flex min-h-11 items-center text-cyan-200 underline">Back to specialist references</Link><header><h1 className="text-3xl font-bold text-white">Detailed intervention proposals</h1><p className="mt-3 max-w-3xl text-slate-300">These existing draft proposals preserve technical scope, risks and financial assumptions for expert critique. Site descriptions, pricing and projected outcomes are not independently verified and may differ from the current example calculator. Read-only: no signatures, work orders or payments can be submitted.</p></header>{FORMAL_DOSSIERS.map(d=><details key={d.code} className="rounded-xl border border-slate-700 bg-slate-900 p-4"><summary className="min-h-11 cursor-pointer font-semibold text-cyan-200">{d.title}</summary><div className="mt-4"><DossierViewer dossier={d}/><Link href="/dashboard#cfo-analysis" className="mt-4 inline-flex min-h-11 items-center text-cyan-200 underline">Challenge the financial assumptions</Link></div></details>)}</div>;
}
