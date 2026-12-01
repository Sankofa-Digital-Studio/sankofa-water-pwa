'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  {href:'/',label:'Start'},
  {href:'/try',label:'Try it'},
  {href:'/dashboard',label:'Costs & savings'},
  {href:'/explore',label:'More details'},
  {href:'/critic',label:'Feedback'},
];
const detailRoutes = ['/architecture','/map','/sla','/pilot-evidence','/review-dossiers'];

export function PublicNavigation() {
  const path = usePathname();
  return <nav aria-label="Public navigation" className="grid w-full grid-cols-3 gap-1 sm:flex sm:w-auto sm:flex-wrap">
    {links.map(link=>{
      const active = path === link.href || (link.href === '/explore' && detailRoutes.includes(path ?? ''));
      return <Link key={link.href} href={link.href} aria-current={active?'page':undefined} className={'flex min-h-11 items-center justify-center rounded-lg px-2 py-2 text-center text-sm font-semibold sm:px-3 '+(active?'bg-cyan-300 text-slate-950 hover:text-slate-950':'text-slate-200 hover:bg-slate-800 hover:text-white')}>{link.label}</Link>;
    })}
  </nav>;
}
