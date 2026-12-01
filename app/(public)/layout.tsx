import Link from 'next/link';
import { PublicNavigation } from '@/components/pilot/public-navigation';

export default function PublicLayout({children}: {children: React.ReactNode}) {
  return <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
    <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-cyan-300 focus:p-3 focus:text-slate-950">Skip to content</a>
    <header className="border-b border-slate-800 bg-slate-950">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-center gap-3 text-white hover:text-cyan-200">
          <span aria-hidden="true" className="grid size-10 place-items-center rounded-xl bg-cyan-300 font-black text-slate-950">S</span>
          <span><span className="block text-lg font-bold">Sankofa Water</span><span className="block text-xs text-slate-400">Matjhabeng pilot proposal</span></span>
        </Link>
        <PublicNavigation />
        <Link href="/auth/login" className="inline-flex min-h-11 items-center rounded-lg border border-slate-600 px-3 font-semibold text-cyan-200">Staff sign in</Link>
      </div>
    </header>
    <div className="border-b border-cyan-950 bg-cyan-950/30">
      <p className="mx-auto max-w-6xl px-4 py-2 text-sm text-cyan-100 sm:px-6">Demonstration only · Example data, not live municipal records.</p>
    </div>
    <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">{children}</main>
    <footer className="border-t border-slate-800">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-4 py-6 text-sm text-slate-400 sm:px-6">
        <span>Sankofa Digital Water · Free State, South Africa</span>
        <Link href="/explore" className="text-slate-300 underline">Specialist references</Link>
      </div>
    </footer>
  </div>;
}
