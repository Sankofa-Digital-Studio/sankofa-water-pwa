import type { ReactNode } from 'react';
import Link from 'next/link';
import { PublicNavigation } from '@/components/ui/public-navigation';

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
            <Link href="/" className="inline-flex min-h-11 items-center gap-3 font-bold">
              <span aria-hidden="true" className="grid size-8 place-items-center rounded-lg bg-cyan-300 text-sm text-slate-950">CV</span>
              Civic Verify
            </Link>
            <Link href="/auth/login" className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-cyan-200 hover:bg-slate-900">
              Staff sign in
            </Link>
          </div>
          <PublicNavigation />
        </div>
      </header>
      <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>
      <footer className="border-t border-slate-800 py-6 text-sm text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <span>Civic Verify · Matjhabeng water pilot proposal</span>
          <Link className="text-cyan-200 hover:underline" href="/workspace">Workspace guide</Link>
        </div>
      </footer>
    </div>
  );
}
