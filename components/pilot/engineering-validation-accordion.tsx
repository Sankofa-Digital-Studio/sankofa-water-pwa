'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface ValidationItem {
  name: string;
  body: string;
  proof: string;
}

export function EngineeringValidationAccordion({ items }: { items: ValidationItem[] }) {
  const id = useId();
  const [active, setActive] = useState<number | null>(0);
  const headers = useRef<Array<HTMLButtonElement | null>>([]);
  const navigation = useRef<number | null>(null);

  useEffect(() => {
    if (active === null || navigation.current !== active) return;
    const header = headers.current[active];
    header?.focus({ preventScroll: true });
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      header?.scrollIntoView({ block: 'start' });
      return;
    }
    // Wait for the previous panel to collapse before scrolling to the new header.
    const timer = window.setTimeout(() => {
      header?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [active]);

  function navigate(index: number) {
    navigation.current = index;
    setActive(index);
  }

  return (
    <div className="space-y-3">
      {items.map((item, index) => {
        const expanded = active === index;
        const hasContent = Boolean(item.body.trim() || item.proof.trim());
        const panelId = id + '-panel-' + index;
        const headerId = id + '-header-' + index;
        return (
          <div key={item.name} className="overflow-hidden rounded-xl border border-slate-700 bg-slate-900">
            <h3>
              <button
                ref={node => { headers.current[index] = node; }}
                type="button"
                id={headerId}
                aria-controls={panelId}
                aria-expanded={expanded}
                onClick={() => { navigation.current = null; setActive(expanded ? null : index); }}
                className="flex min-h-14 w-full scroll-mt-6 items-center gap-3 px-4 py-3 text-left font-semibold text-cyan-200 hover:bg-slate-800 focus-visible:outline focus-visible:-outline-offset-2 focus-visible:outline-cyan-200"
              >
                <span aria-hidden="true" className={'grid size-8 shrink-0 place-items-center rounded-full border ' + (hasContent ? 'border-cyan-300/60 bg-cyan-400/15 text-cyan-200 shadow-[0_0_12px_#22d3ee50]' : 'border-slate-600 text-slate-400')}>
                  <ChevronDown className={'size-5 transition-transform duration-200 motion-reduce:transition-none ' + (expanded ? 'rotate-180' : '')} />
                </span>
                {item.name}
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={headerId}
              aria-hidden={!expanded}
              inert={!expanded}
              className={'grid transition-[grid-template-rows,opacity] duration-[240ms] ease-in-out motion-reduce:transition-none ' + (expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')}
            >
              <div className="min-h-0 overflow-hidden">
                <div className="space-y-3 px-4 pb-4 pt-2 text-sm leading-relaxed text-slate-300">
                  <p>{item.body}</p>
                  <p><strong className="text-slate-100">Evidence required</strong> · {item.proof}</p>
                  <div className="mt-2 flex items-center justify-between gap-2 border-t border-slate-700 pt-3">
                    {index > 0 ? (
                      <button type="button" onClick={() => navigate(index - 1)} className="min-h-11 rounded-lg border border-slate-600 px-3 font-semibold text-slate-100 hover:bg-slate-800">
                        Previous<span className="sr-only"> · {items[index - 1]?.name}</span>
                      </button>
                    ) : <span />}
                    {index < items.length - 1 && (
                      <button type="button" onClick={() => navigate(index + 1)} className="ml-auto min-h-11 rounded-lg bg-cyan-300 px-3 font-semibold text-slate-950 hover:bg-cyan-200">
                        Next<span className="sr-only"> · {items[index + 1]?.name}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
