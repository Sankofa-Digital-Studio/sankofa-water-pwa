import { Camera, CheckCircle2, ClipboardCheck, MapPin, Search, Truck, Undo2, Wallet, Wrench, type LucideIcon } from 'lucide-react';
import { REVIEW_SCENARIO as scenario } from '@/lib/constants/review-scenario';

interface Symbol {
  label: string;
  meaning: string;
  icon: LucideIcon;
}

const flows: { title: string; symbols: Symbol[] }[] = [
  {
    title: 'Dispatch workflow',
    symbols: [
      { label: 'Check warning', meaning: 'Operator reviews the sensor alert.', icon: Search },
      { label: 'Book crew', meaning: 'Reserve the crew and equipment against the job number.', icon: Truck },
      { label: 'Inspect site', meaning: 'Crew checks the suspected area in person.', icon: MapPin },
    ],
  },
  {
    title: 'Repair evidence sequence',
    symbols: [
      { label: 'Expose pipe', meaning: 'Record the exposed damage.', icon: Camera },
      { label: 'Repair and test', meaning: 'Record the repair and pressure-test result.', icon: Wrench },
      { label: 'Restore ground', meaning: 'Record the restored surface.', icon: CheckCircle2 },
    ],
  },
];

const reviewSymbols: Symbol[] = [
  { label: 'Supervisor review', meaning: 'Check location and evidence against the job.', icon: ClipboardCheck },
  { label: 'Return or accept', meaning: 'Return for correction or accept the evidence.', icon: Undo2 },
  { label: 'Payment stays on hold', meaning: 'Payment requires separate authorisation.', icon: Wallet },
];

export function GuidedStepDiagram({ step }: { step: number }) {
  if (step === 0) {
    return (
      <figure aria-label="Example pressure trace" className="mt-5 space-y-3 rounded-xl border border-slate-700 bg-slate-950 p-4">
        <figcaption className="font-semibold text-white">Example pressure trace</figcaption>
        <svg viewBox="0 0 320 124" role="img" aria-label={`Pressure falls from ${scenario.beforeBar} bar before the warning to ${scenario.afterBar} bar after the warning. The timeline is schematic.`} className="w-full max-w-md">
          <g fill="none" stroke="#64748b">
            <path d="M48 18 V96 H306" />
            <path d="M48 38 H300 M48 81 H300" strokeDasharray="3 5" />
          </g>
          <path d="M48 38 H152 L174 81 H300" fill="none" stroke="#fbbf24" strokeWidth="3" />
          <path d="M163 49 L173 59 L163 69 L153 59 Z" fill="#67e8f9" stroke="#020617" strokeWidth="2" />
          <g fill="#e2e8f0" fontSize="13">
            <text x="4" y="42">{scenario.beforeBar} bar</text>
            <text x="4" y="85">{scenario.afterBar} bar</text>
            <text x="53" y="113">Before</text>
            <text x="146" y="113">Time</text>
            <text x="270" y="113">After</text>
          </g>
        </svg>
        <div className="space-y-1 text-sm text-slate-300">
          <p className="font-semibold text-slate-100">Legend</p>
          <p className="flex items-center gap-2"><span aria-hidden="true" className="h-0.5 w-4 bg-amber-400" />Simulated pressure (bar)</p>
          <p className="flex items-center gap-2"><span aria-hidden="true" className="ml-1 mr-1 size-2 rotate-45 bg-cyan-300" />Warning point</p>
        </div>
      </figure>
    );
  }

  const flow = step === 3 ? { title: 'Evidence review and payment control', symbols: reviewSymbols } : flows[step - 1];
  if (!flow) return null;
  return (
    <figure aria-label={flow.title} className="mt-5 space-y-3 rounded-xl border border-slate-700 bg-slate-950 p-4">
      <figcaption className="font-semibold text-white">{flow.title}</figcaption>
      <ol className="grid gap-2 sm:grid-cols-3">
        {flow.symbols.map(({ label, icon: Icon }) => (
          <li key={label} className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm font-semibold">
            <Icon aria-hidden="true" className="size-5 shrink-0 text-cyan-300" />{label}
          </li>
        ))}
      </ol>
      <div className="space-y-1 text-sm text-slate-300">
        <p className="font-semibold text-slate-100">Legend</p>
        <ul className="space-y-1">{flow.symbols.map(({ label, meaning, icon: Icon }) => (
          <li key={label} className="flex items-start gap-2"><Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-cyan-300" />{meaning}</li>
        ))}</ul>
      </div>
    </figure>
  );
}
