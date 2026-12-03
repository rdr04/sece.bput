import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { environment } from '../../config/server';
export async function authenticationContext(request: Request) {
  const env = environment();
  if (env.BACKEND_ENABLED !== 'true') throw new Error('UNAVAILABLE');
  const match = /^Bearer ([A-Za-z0-9_.-]+)$/.exec(request.headers.get('authorization') || '');
  if (!match) throw new Error('UNAUTHENTICATED');
  const client = createClient(env.NEXT_PUBLIC_SUPABASE_URL!, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {global: {headers: {Authorization: `Bearer ${match[1]}`}}, auth: {persistSession: false, autoRefreshToken: false}});
  const {data, error} = await client.auth.getUser(match[1]);
  if (error || !data.user) throw new Error('UNAUTHENTICATED');
  const {data: profile} = await client.from('profiles').select('id,status,department').eq('id', data.user.id).single();
  if (!profile || profile.status !== 'active') throw new Error('FORBIDDEN');
  return {userId: data.user.id, department: profile.department as string, client};
}
