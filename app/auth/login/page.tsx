'use client';

import { useState, Suspense, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createBrowserClient } from '@/lib/supabase/client';
import { staffDestination } from '@/lib/utils/staff-destination';

const configured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== 'your-anon-key-here',
);
const input =
  'mt-2 block min-h-12 w-full rounded-xl border border-slate-600 bg-slate-950 px-3 text-base';

function LoginForm() {
  const params = useSearchParams();
  const target = staffDestination(params?.get('redirectTo') ?? params?.get('redirect'));
  const [magic, setMagic] = useState(false);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState(
    params?.get('error') === 'link'
      ? 'This link could not be verified. Request a fresh link and open it in the same browser.'
      : '',
  );

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !configured) return;
    setError('');
    setMessage('');
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email')).trim();
    if (!navigator.onLine) {
      setError('Staff sign-in needs a connection. Reconnect and try again.');
      return;
    }
    if (email.toLowerCase().endsWith('@civic.example')) {
      setError('Use Open simulation above for the training account.');
      return;
    }
    setBusy(true);
    try {
      const client = createBrowserClient();
      if (magic) {
        const callback = new URL('/auth/callback', window.location.origin);
        callback.searchParams.set('redirectTo', target);
        const result = await client.auth.signInWithOtp({
          email,
          options: { shouldCreateUser: false, emailRedirectTo: callback.href },
        });
        if (result.error) {
          setError('Could not request a link. Check the address or try again later.');
        } else {
          setMessage('If you have a staff account, open the link from your email in this browser.');
        }
      } else {
        const { data, error: signInError } = await client.auth.signInWithPassword({
          email,
          password: String(form.get('password')),
        });
        if (signInError || !data.session) {
          setError('Sign-in failed. Check your staff email and password or try an email link.');
        } else {
          setMessage('Signed in. Opening your workspace…');
          window.location.replace(target);
          return;
        }
      }
    } catch {
      setError('Staff sign-in is unavailable. Check your connection and retry.');
    }
    setBusy(false);
  }

  return (
    <main className="mx-auto grid min-h-dvh w-full max-w-lg content-center gap-5 p-4 sm:p-8">
      <Link href="/" className="inline-flex min-h-11 items-center font-bold text-cyan-200">
        ← Civic Verify
      </Link>
      <aside className="rounded-2xl border border-teal-700 bg-teal-950 p-5">
        <h2 className="text-xl font-bold">Trying the demo?</h2>
        <p className="my-2 text-teal-100">
          Use the sample login on the next screen. No staff account needed.
        </p>
        <a
          className="inline-flex min-h-11 items-center rounded-xl bg-teal-200 px-4 font-bold text-slate-950"
          href="/demo.html"
        >
          Open simulation →
        </a>
      </aside>
      <section className="space-y-4 rounded-2xl border border-slate-700 bg-slate-900 p-5">
        <h1 className="text-2xl font-bold">Staff sign in</h1>
        <p className="text-slate-300">Use your assigned municipal account.</p>
        {error && (
          <p role="alert" className="text-amber-200">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="text-teal-200">
            {message}
          </p>
        )}
        {configured ? (
          <form onSubmit={submit} className="grid gap-4">
            <label>
              Staff email
              <input name="email" type="email" autoComplete="username" required className={input} />
            </label>
            {!magic && (
              <label>
                Password
                <input
                  name="password"
                  type={show ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  className={input}
                />
              </label>
            )}
            {!magic && (
              <button
                type="button"
                className="min-h-11 text-left text-cyan-200"
                onClick={() => setShow(!show)}
              >
                {show ? 'Hide' : 'Show'} password
              </button>
            )}
            <button
              disabled={busy}
              className="min-h-12 rounded-xl bg-cyan-300 px-4 font-bold text-slate-950 disabled:opacity-60"
            >
              {busy ? 'Please wait…' : magic ? 'Send sign-in link' : 'Sign in'}
            </button>
            <button
              type="button"
              disabled={busy}
              className="min-h-11 text-cyan-200"
              onClick={() => {
                setMagic(!magic);
                setShow(false);
                setMessage('');
                setError('');
              }}
            >
              {magic ? 'Use a password' : 'Use an email link'}
            </button>
          </form>
        ) : (
          <p role="status" className="text-amber-200">
            Staff access is not configured on this deployment. Contact the pilot coordinator or open the
            simulation above.
          </p>
        )}
      </section>
      <Link href="/workspace" className="inline-flex min-h-11 items-center text-cyan-200">
        Explore the workspace without an account
      </Link>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="p-6">
          Loading staff access…{' '}
          <a className="underline" href="/demo.html">
            Open simulation
          </a>
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
