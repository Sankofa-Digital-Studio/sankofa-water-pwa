'use client';

import { useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ResponsiveNavigation } from './sankofa/responsive-navigation';

const links = [
  { href: '/', label: 'Overview' },
  { href: '/demo.html', label: 'Simulation' },
  { href: '/try', label: 'Pilot workbook' },
  { href: '/map', label: 'Demo map' },
  { href: '/architecture', label: 'Technical design' },
  { href: '/economics', label: 'Economics' },
  { href: '/sla', label: 'Service levels' },
  { href: '/critic', label: 'Review findings' },
  { href: '/workspace', label: 'Workspace guide' },
];

export function PublicNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const menu = useRef<HTMLDetailsElement>(null);
  const navigation = (
    <ResponsiveNavigation
      inline
      wrap
      links={links}
      activeHref={pathname ?? undefined}
      onNavigate={(event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
        if (
          href === '/demo.html' ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        )
          return;
        event.preventDefault();
        if (menu.current) menu.current.open = false;
        router.push(href);
      }}
    />
  );
  return (
    <>
      <div className="hidden lg:block">{navigation}</div>
      <div className="lg:hidden">
        <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 pb-2 text-sm font-semibold">
          <a
            className="inline-flex min-h-11 items-center rounded-lg bg-teal-200 px-3 text-slate-950"
            href="/demo.html"
          >
            Simulation
          </a>
          <details ref={menu} className="group">
            <summary className="min-h-11 cursor-pointer px-2 py-3 text-slate-200">Pilot menu</summary>
            {navigation}
          </details>
        </div>
      </div>
    </>
  );
}
