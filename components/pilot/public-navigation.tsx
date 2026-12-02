'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
const primary=[{href:'/',label:'Start',number:1},{href:'/try',label:'Try it',number:2},{href:'/dashboard',label:'Costs & savings',number:3}];
const secondary=[{href:'/explore',label:'More details'},{href:'/critic',label:'Feedback'}];
const names:Record<string,string>={'/architecture':'Engineering design','/map':'Network scenarios','/sla':'Service report','/pilot-evidence':'Pilot evidence','/review-dossiers':'Intervention proposals'};
export function PublicNavigation(){
 const path=usePathname()??'/';
 const isActive=(href:string)=>path===href||(href==='/explore'&&Boolean(names[path]));
 const cls=(href:string)=>'flex min-h-11 items-center justify-center gap-2 rounded-lg px-2 py-2 text-center text-sm font-semibold '+(isActive(href)?'bg-cyan-300 text-slate-950 hover:text-slate-950':'text-slate-300 hover:bg-slate-800 hover:text-white');
 return <nav aria-label="Public navigation" className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 pb-3 sm:px-6">
  <div className="grid w-full grid-cols-[1fr_1fr_1.45fr] gap-1 rounded-xl border border-slate-800 bg-slate-900 p-1 sm:w-auto sm:min-w-[360px]">{primary.map(l=><Link key={l.href} href={l.href} aria-current={isActive(l.href)?'page':undefined} className={cls(l.href)}><span>{l.label}</span></Link>)}</div>
  <div className="flex w-full items-center justify-end gap-2 sm:w-auto">{secondary.map(l=><Link key={l.href} href={l.href} aria-current={isActive(l.href)?'page':undefined} className={cls(l.href)}>{l.label}</Link>)}</div>
 </nav>;
}
export function ReviewLocation(){
 const path=usePathname()??'/';
 if(path==='/')return <p className="text-sm font-medium text-cyan-200">Start here · No account required</p>;
 const primaryStep=primary.find(x=>x.href===path);
 return <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-400"><Link href="/" className="inline-flex min-h-10 items-center text-cyan-200 underline">Start</Link><span aria-hidden="true">/</span>{names[path]?<><Link href="/explore" className="inline-flex min-h-10 items-center text-cyan-200 underline">More details</Link><span aria-hidden="true">/</span><span aria-current="location">{names[path]}</span></>:<span aria-current="location">{primaryStep?'Step '+primaryStep.number+' of 3 · '+primaryStep.label:path==='/critic'?'Feedback':'Specialist reference library'}</span>}</div>;
}
