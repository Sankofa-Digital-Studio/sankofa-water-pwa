import Link from 'next/link';
import { ArrowRight, Droplets } from 'lucide-react';

export const metadata = {title:'Find water leaks sooner | Sankofa Water',description:'Understand how a proposed water monitoring pilot could help Matjhabeng find leaks and check repairs.'};

export default function PilotHome() {
  return <div className="mx-auto max-w-5xl space-y-14 pb-8">
    <section className="grid items-center gap-8 lg:grid-cols-[1.2fr_1fr]">
      <div>
        <p className="mb-4 flex items-center gap-2 text-sm font-semibold text-cyan-300"><Droplets size={18} aria-hidden="true"/> A proposed solution for Matjhabeng</p>
        <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-6xl">Find water leaks sooner. Check that repairs are done.</h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-300">When an underground pipe bursts, water can be lost for hours before anyone finds the problem. Sankofa Water proposes small sensors and a simple repair tracking system to help municipal teams respond sooner.</p>
        <Link href="/try" className="mt-7 inline-flex min-h-12 items-center gap-3 rounded-xl bg-cyan-300 px-6 py-3 text-base font-bold text-slate-950 hover:bg-cyan-200 hover:text-slate-950">Try a burst pipe example <ArrowRight size={20} aria-hidden="true"/></Link>
        <p className="mt-3 text-sm text-slate-400">About 3 minutes · No account needed</p>
      </div>
      <figure className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 p-5 sm:p-7">
        <svg viewBox="0 0 360 220" role="img" aria-label="Water travels through an underground pipe towards homes. A crack leaks water into the ground before it reaches a home." className="w-full">
          <rect width="360" height="220" rx="16" fill="#0b2030"/>
          <path d="M0 88 H360 V220 H0Z" fill="#172a38"/>
          <path d="M18 88 H342" stroke="#64748b" strokeWidth="2"/>
          <path d="M48 88 V47 H100 V88 M40 49 L74 20 108 49" fill="#183a4a" stroke="#7dd3fc" strokeWidth="3"/>
          <path d="M255 88 V46 H312 V88 M245 48 L284 19 322 48" fill="#183a4a" stroke="#7dd3fc" strokeWidth="3"/>
          <path d="M74 88 V132 H284 V88" fill="none" stroke="#475569" strokeWidth="24" strokeLinejoin="round"/>
          <path d="M74 88 V132 H284 V88" fill="none" stroke="#38bdf8" strokeWidth="10" strokeLinejoin="round"/>
          <path d="M174 124 L166 134 180 140 171 151" fill="none" stroke="#fbbf24" strokeWidth="4"/>
          <path d="M174 153 C157 173 157 186 174 188 C191 186 191 173 174 153Z" fill="#38bdf8"/>
          <path d="M190 167 L226 185" stroke="#fbbf24" strokeWidth="2"/>
          <text x="230" y="192" fill="#fde68a" fontSize="13">Hidden leak</text>
          <text x="18" y="207" fill="#cbd5e1" fontSize="12">Underground water pipe</text>
        </svg>
        <figcaption className="mt-4 text-sm leading-relaxed text-slate-300">A leak is not always visible from the road. Pressure changes can provide an early warning, but a crew still needs to investigate.</figcaption>
      </figure>
    </section>
    <section aria-labelledby="why-title" className="border-t border-slate-800 pt-8">
      <h2 id="why-title" className="text-2xl font-bold text-white sm:text-3xl">Why this matters</h2>
      <dl className="mt-6 grid gap-6 sm:grid-cols-3">
        <div><dt className="font-bold text-cyan-200">Residents</dt><dd className="mt-2 leading-relaxed text-slate-300">Less time waiting for a burst pipe to be found and repaired.</dd></div>
        <div><dt className="font-bold text-cyan-200">Municipal teams</dt><dd className="mt-2 leading-relaxed text-slate-300">A clearer place to investigate and a record of the work done.</dd></div>
        <div><dt className="font-bold text-cyan-200">Council</dt><dd className="mt-2 leading-relaxed text-slate-300">Evidence to judge whether the cost of the system is worth the benefit.</dd></div>
      </dl>
      <p className="mt-6 text-sm leading-relaxed text-slate-400">These are intended benefits, not achieved results. A supervised pilot must measure them before any expansion.</p>
    </section>
  </div>;
}
