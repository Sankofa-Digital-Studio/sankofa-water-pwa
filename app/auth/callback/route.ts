import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { staffDestination } from '@/lib/utils/staff-destination';

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const destination = staffDestination(params.get('redirectTo'));
  const code = params.get('code');
  const redirect = (path: string) => {
    const response = NextResponse.redirect(new URL(path, request.url), 303);
    response.headers.set('Cache-Control', 'private, no-store');
    response.headers.set('Referrer-Policy', 'no-referrer');
    return response;
  };
  if (code && !params.has('error')) {
    try {
      const client = await createServerClient();
      const { data, error } = await client.auth.exchangeCodeForSession(code);
      if (!error && data.session) return redirect(destination);
    } catch {
      // Do not log the single-use code or return provider errors.
    }
  }
  return redirect('/auth/login?error=link&redirectTo=' + encodeURIComponent(destination));
}
