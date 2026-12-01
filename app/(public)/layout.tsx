import Link from 'next/link';
import {PublicNavigation, ReviewLocation} from '@/components/pilot/public-navigation';
export default function PublicLayout({children}:{children:React.ReactNode}){
 return <div className="flex min-h-dvh flex-col bg-slate-950 text-slate-100">
  <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-cyan-300 focus:p-3 focus:text-slate-950">Skip to content</a>
  <header className="border-b border-slate-800 bg-slate-950">
   <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
    <Link href="/" className="flex min-w-0 items-center gap-3 text-white hover:text-cyan-200"><span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-cyan-300 font-black text-slate-950">S</span><span><span className="block font-bold sm:text-lg">Sankofa Water</span><span className="block text-xs text-slate-400">Matjhabeng · Pilot demonstration</span></span></Link>
    <Link href="/auth/login" className="inline-flex min-h-11 shrink-0 items-center rounded-lg border border-slate-700 px-3 text-sm font-semibold text-cyan-200">Staff sign in</Link>
   </div>
   <PublicNavigation/>
  </header>
  <div className="mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6"><ReviewLocation/></div>
  <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 pb-10 pt-6 sm:px-6 sm:pt-8">{children}</main>
  <footer className="border-t border-slate-800"><div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-3 px-4 py-5 text-sm text-slate-400 sm:px-6"><span>Prototype · Example data, not live municipal records.</span><Link href="/critic" className="text-slate-300 underline">Tell us what to improve</Link></div></footer>
 </div>;
}
