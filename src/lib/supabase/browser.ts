'use client';
import { createClient } from '@supabase/supabase-js';
let client: ReturnType<typeof createClient> | undefined;
export function browserSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key || key.startsWith('sb_secret_')) throw new Error('Browser backend is not configured');
  return client ??= createClient(url, key);
}
