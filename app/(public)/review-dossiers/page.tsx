import Link from 'next/link';
import { FORMAL_DOSSIERS } from '@/lib/constants/dossiers';
import { DossierViewer } from '@/components/dossiers/dossier-viewer';

export const metadata = { title: 'Five proposed fixes | Sankofa Water' };

const summaries: Record<string, { title: string; problem: string; plan: string; check: string }> = {
  'DSR-2024-WW-001': {
    title: 'Welkom town centre: reduce sudden pressure changes',
    problem: 'Sudden changes in water pressure may damage older pipes.',
    plan: 'Use sensors to spot pressure changes and test valves that can steady the pressure.',
    check: 'Compare pressure and reported pipe breaks before and after a trial. Check for false alarms.',
  },
  'DSR-2024-WW-002': {
    title: 'Riebeeckstad: find leaks under the road',
    problem: 'A large pipe could leak underground for a long time before anyone sees water on the road.',
    plan: 'Use satellite images to find unusually wet patches, then send a crew to listen for leaks before deciding where to dig.',
    check: 'Log which wet patches were confirmed as leaks and which had other causes, such as rain or drainage.',
  },
  'DSR-2024-WW-003': {
    title: 'Thabong: improve water flow when demand is high',
    problem: 'Some homes may get weak or no flow at busy times.',
    plan: 'Test dividing the network into smaller sections and adjusting pressure so water reaches more homes.',
    check: 'Measure water flow at the furthest homes at busy times and ask residents whether service improved.',
  },
  'DSR-2024-WW-004': {
    title: 'Virginia: protect pipes when pumps stop suddenly',
    problem: 'A sudden pump stop can send a pressure surge through the pipes.',
    plan: 'Measure the surge and test equipment that cushions it. The municipality and mine would need to agree on access.',
    check: 'Compare pressure recordings for pump stops before and during a controlled trial and confirm who can authorize changes.',
  },
  'DSR-2024-WW-005': {
    title: 'Odendaalsrus: check for hidden leaks across farmland',
    problem: 'A pipe can leak below fields where there is little visible water at the surface.',
    plan: 'Look for unusually green patches from the air and have a crew check likely sites using pipe sensors.',
    check: 'Confirm that land access is agreed and compare the suspected spots with leaks actually found on site.',
  },
};

export default function ReviewDossiers() {
  return <div className="mx-auto max-w-4xl space-y-7">
    <header>
      <h1 className="text-3xl font-bold text-white">Five proposed fixes</h1>
      <p className="mt-3 max-w-3xl leading-relaxed text-slate-300">Each proposal explains a possible water problem, what the team could try and what would show whether it worked. Start with any area. You can open the original technical notes if you want the engineering details or cost estimates.</p>
      <p className="mt-3 text-sm text-slate-400">These are ideas for review. Site conditions, prices and savings need checking. This page cannot authorize work, payments or signatures.</p>
    </header>
    {FORMAL_DOSSIERS.map(dossier => {
      const summary = summaries[dossier.code];
      if (!summary) return null;
      return <article key={dossier.code} className="space-y-4 rounded-xl border border-slate-700 bg-slate-900 p-4 sm:p-6">
        <h2 className="text-xl font-bold text-white">{summary.title}</h2>
        <dl className="space-y-3 leading-relaxed text-slate-300">
          <div><dt className="font-semibold text-white">What could be wrong?</dt><dd>{summary.problem}</dd></div>
          <div><dt className="font-semibold text-white">What could the team try?</dt><dd>{summary.plan}</dd></div>
          <div><dt className="font-semibold text-white">How would we know it worked?</dt><dd>{summary.check}</dd></div>
        </dl>
        <details className="border-t border-slate-700 pt-2">
          <summary className="min-h-11 cursor-pointer py-2 font-semibold text-cyan-200">Original technical notes and cost estimates</summary>
          <div className="mt-3 min-w-0 space-y-3">
            <p className="text-sm text-slate-300">The original draft contains assumptions and claims that need evidence. Its figures may differ from the separate example calculator.</p>
            <DossierViewer dossier={dossier} />
          </div>
        </details>
      </article>;
    })}
    <div className="flex flex-wrap gap-x-6 gap-y-2">
      <Link href="/critic" className="inline-flex min-h-11 items-center font-semibold text-cyan-200 underline">Tell us which proposal was clear or confusing</Link>
      <Link href="/dashboard#cfo-analysis" className="inline-flex min-h-11 items-center text-cyan-200 underline">See the separate cost example</Link>
    </div>
  </div>;
}
