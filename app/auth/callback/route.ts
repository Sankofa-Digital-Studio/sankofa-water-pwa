import {NextRequest,NextResponse} from 'next/server';
import {createServerClient} from '@/lib/supabase/server';
import {safeStaffDestination} from '@/lib/auth/access';
export async function GET(req:NextRequest){
 const destination=safeStaffDestination(req.nextUrl.searchParams.get('redirect'));
 const code=req.nextUrl.searchParams.get('code');
 if(code){try{const client=await createServerClient();const {error}=await client.auth.exchangeCodeForSession(code);if(!error)return NextResponse.redirect(new URL(destination,req.url));}catch{/* fail closed */}}
 const login=new URL('/auth/login',req.url);login.searchParams.set('redirect',destination);login.searchParams.set('error','callback');return NextResponse.redirect(login);
}
