import {NextRequest,NextResponse} from 'next/server';
import {createServerClient} from '@/lib/supabase/server';
export async function POST(req:NextRequest){
 if(req.headers.get('origin')!==req.nextUrl.origin)return NextResponse.json({error:'Invalid origin'},{status:403});
 try{const client=await createServerClient();const {error}=await client.auth.signOut();if(error)throw error;}catch{return NextResponse.json({error:'Sign-out could not be confirmed. Retry.'},{status:503});}
 return NextResponse.redirect(new URL('/auth/login',req.url),303);
}
