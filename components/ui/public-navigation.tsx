'use client';

import { usePathname, useRouter } from 'next/navigation';
import { ResponsiveNavigation } from './sankofa/responsive-navigation';

const links = [
  { href: '/', label: 'Overview' },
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
  return (
    <ResponsiveNavigation
      inline
      wrap
      links={links}
      activeHref={pathname ?? undefined}
      onNavigate={(event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        router.push(href);
      }}
    />
  );
}
