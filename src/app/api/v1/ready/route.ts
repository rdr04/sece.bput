import { success, failure } from '../../../../../backend/http/responses';
import { environment } from '../../../../../backend/config/server';
export const dynamic = 'force-dynamic';
export async function GET() {
  try {
    const env = environment();
    if (env.BACKEND_ENABLED !== 'true') return failure('NOT_READY', 503);
    const response = await fetch(`${env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/foundation_ready`, {method: 'POST', headers: {apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, 'Content-Type': 'application/json'}, body: '{}', signal: AbortSignal.timeout(3000), cache: 'no-store'});
    if (!response.ok || await response.json() !== true) return failure('NOT_READY', 503);
    return success({status: 'ready'});
  } catch { return failure('NOT_READY', 503); }
}
