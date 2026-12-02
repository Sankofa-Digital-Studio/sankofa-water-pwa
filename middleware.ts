import {type NextRequest,NextResponse} from 'next/server';
import {createServerClient,type CookieOptions} from '@supabase/ssr';
import {isLocalDemo,isStaff,safeStaffDestination} from '@/lib/auth/access';
const protectedPaths=['/protected','/field','/dossiers','/admin'];
export async function middleware(request:NextRequest){
 let response=NextResponse.next({request});
 const pathname=request.nextUrl.pathname;
 const restricted=protectedPaths.some(p=>pathname===p||pathname.startsWith(p+'/'));
 function login(){
  const url=request.nextUrl.clone();url.pathname='/auth/login';url.search='';url.searchParams.set('redirect',safeStaffDestination(pathname));return NextResponse.redirect(url);
 }
 if(!restricted)return response;
 if(isLocalDemo())return response;
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key||key==='your-anon-key-here')return login();
 try{
  const supabase=createServerClient(url,key,{cookies:{getAll:()=>request.cookies.getAll(),setAll(items:{name:string;value:string;options:CookieOptions}[]){items.forEach(({name,value})=>request.cookies.set(name,value));response=NextResponse.next({request});items.forEach(({name,value,options})=>response.cookies.set(name,value,options));}}});
  const {data:{user},error}=await supabase.auth.getUser();
  if(error||!user||!isStaff(user.app_metadata?.role))return login();
  return response;
 }catch{return login();}
}
export const config={matcher:['/field/:path*','/dossiers/:path*','/admin/:path*','/protected/:path*']};
