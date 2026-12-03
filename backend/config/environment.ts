import { z } from 'zod';

const schema = z.object({
  APP_ENV: z.enum(['local', 'staging', 'production']).default('local'),
  BACKEND_ENABLED: z.enum(['true', 'false']).default('false'),
  APP_BASE_URL: z.url().default('http://localhost:3000'),
  NEXT_PUBLIC_SUPABASE_URL: z.url().optional(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(20).optional(),
  ALLOWED_ORIGINS: z.string().default('http://localhost:3000'),
  LOG_LEVEL: z.enum(['error', 'warn', 'info']).default('info'),
});
export function parseEnvironment(input: Record<string, string | undefined>) {
  const result = schema.safeParse(input);
  if (!result.success) throw new Error(`Invalid environment fields: ${result.error.issues.map(i => i.path.join('.')).join(', ')}`);
  const env = result.data;
  if (env.BACKEND_ENABLED === 'true' && (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)) throw new Error('Backend requires Supabase URL and publishable key');
  const local = (url: string) => ['localhost', '127.0.0.1', '[::1]'].includes(new URL(url).hostname);
  if (env.NEXT_PUBLIC_SUPABASE_URL && (env.APP_ENV === 'local') !== local(env.NEXT_PUBLIC_SUPABASE_URL)) throw new Error('Supabase environment isolation mismatch');
  if (env.APP_ENV !== 'local' && new URL(env.APP_BASE_URL).protocol !== 'https:') throw new Error('Hosted environments require HTTPS');
  if (env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.startsWith('sb_secret_')) throw new Error('Privileged key forbidden in public configuration');
  for (const [name, value] of Object.entries(input)) if (/^(NEXT_PUBLIC_|VITE_).*(SECRET|SERVICE_ROLE|PASSWORD|PRIVATE_KEY)/i.test(name) && value) throw new Error(`Forbidden public variable: ${name}`);
  return env;
}
