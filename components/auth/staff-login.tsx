'use client';
import {useState} from 'react';
import Link from 'next/link';
import {createBrowserClient} from '@/lib/supabase/client';
export function StaffLogin({configured,destination,callbackError}:{configured:boolean;destination:string;callbackError:boolean}){
 const [email,setEmail]=useState('');
 const [password,setPassword]=useState('');
 const [mode,setMode]=useState<'password'|'link'>('password');
 const [busy,setBusy]=useState(false);
 const [notice,setNotice]=useState(callbackError?'The sign-in link could not be verified. Request a new link.':'');
 async function submit(e:React.FormEvent){
  e.preventDefault();if(!configured||busy)return;setBusy(true);setNotice('');
  try{
   const auth=createBrowserClient().auth;
   if(mode==='password'){
    const {error}=await auth.signInWithPassword({email,password});
    if(error)throw error;
    window.location.assign(destination);
   }else{
    const callback=new URL('/auth/callback',window.location.origin);callback.searchParams.set('redirect',destination);
    const {error}=await auth.signInWithOtp({email,options:{emailRedirectTo:callback.toString(),shouldCreateUser:false}});
    if(error)throw error;
    setNotice('If this is an invited account, check your email for the sign-in link.');
   }
  }catch{setNotice('Sign-in could not be completed. Check your invited account details or contact the project administrator.');}finally{setBusy(false);}
 }
 return <main className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center gap-6 p-5 text-slate-100 sm:p-8">
  <Link href="/" className="inline-flex min-h-11 items-center text-cyan-200 underline">Back to public demonstration</Link>
  <header><p className="text-sm font-semibold text-cyan-300">Sankofa Water · Staff workspace</p><h1 className="mt-2 text-3xl font-bold text-white">Staff sign in</h1><p className="mt-3 leading-relaxed text-slate-300">Use your invited account to access the staff workspace. Public and expert demonstrations do not require an account.</p></header>
  <section className="rounded-2xl border border-slate-700 bg-slate-900 p-5 sm:p-7">
   {!configured&&<p role="status" className="mb-5 rounded-lg border border-amber-800 p-3 text-sm text-amber-100">Staff authentication is not connected in this environment. You can still explore the full read-only demonstration below. No real staff session can be issued here until the water project is connected.</p>}
   <div className="mb-5 flex gap-2" aria-label="Sign-in method"><button type="button" aria-pressed={mode==='password'} onClick={()=>{setMode('password');setNotice('');}} className={'min-h-11 flex-1 rounded-lg border p-2 font-semibold '+(mode==='password'?'border-cyan-300 text-cyan-200':'border-slate-600')}>Password</button><button type="button" aria-pressed={mode==='link'} onClick={()=>{setMode('link');setNotice('');}} className={'min-h-11 flex-1 rounded-lg border p-2 font-semibold '+(mode==='link'?'border-cyan-300 text-cyan-200':'border-slate-600')}>Email link</button></div>
   <form onSubmit={submit} className="space-y-4"><fieldset disabled={!configured||busy} className="space-y-4 disabled:opacity-60"><label className="block font-semibold" htmlFor="email">Email address</label><input id="email" autoComplete="email" type="email" required value={email} onChange={e=>setEmail(e.target.value)} className="min-h-12 w-full rounded-lg border border-slate-600 bg-slate-950 p-3 text-white"/>{mode==='password'&&<><label htmlFor="password" className="block font-semibold">Password</label><input id="password" autoComplete="current-password" type="password" required value={password} onChange={e=>setPassword(e.target.value)} className="min-h-12 w-full rounded-lg border border-slate-600 bg-slate-950 p-3 text-white"/></>}<button type="submit" className="min-h-12 w-full rounded-xl bg-cyan-300 font-bold text-slate-950">{busy?'Signing in…':mode==='password'?'Sign in':'Send sign-in link'}</button></fieldset></form>
   <p role="status" className="mt-3 text-sm text-slate-200">{notice}</p>
  </section>
  <section className="border-t border-slate-700 pt-5"><h2 className="text-lg font-bold">Evaluating the product?</h2><p className="mt-2 text-sm leading-relaxed text-slate-300">Inspect the same engineering, financial and governance information without staff privileges or any real data changes.</p><Link href="/explore" className="mt-3 inline-flex min-h-12 items-center rounded-xl border border-cyan-300 px-4 font-semibold text-cyan-200">Open detailed review</Link></section>
 </main>;
}
