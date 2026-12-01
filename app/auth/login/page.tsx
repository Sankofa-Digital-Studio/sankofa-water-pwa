import {StaffLogin} from '@/components/auth/staff-login';
import {safeStaffDestination} from '@/lib/auth/access';
export const metadata={title:'Staff sign in'};
export default async function LoginPage({searchParams}:{searchParams:Promise<{redirect?:string;error?:string}>}){
 const query=await searchParams;
 const configured=Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY&&process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!=='your-anon-key-here');
 return <StaffLogin configured={configured} destination={safeStaffDestination(query.redirect)} callbackError={query.error==='callback'} />;
}
