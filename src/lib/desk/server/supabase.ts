/**
 * Appointment desk (V4) — Supabase clients for the server. supabase-js is loaded only when the desk is
 * configured, so the booking function's cold start is unchanged without it.
 *
 *   staffClient(env, token)  per request, anon key + the caller's access token → every query runs as
 *                            that staff member, so row-level security applies.
 *   serviceClient(env)       service-role key, bypasses RLS. Used ONLY by /api/book to save website requests.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import type { DeskEnv } from './env.ts';

const DB_TIMEOUT_MS = 8_000;

const timedFetch: typeof fetch = (input, init) =>
  fetch(input, { ...init, signal: init?.signal ?? AbortSignal.timeout(DB_TIMEOUT_MS) });

const serverAuth = { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } as const;

export async function staffClient(env: DeskEnv & { url: string; anonKey: string }, token: string): Promise<SupabaseClient> {
  const { createClient } = await import('@supabase/supabase-js');
  return createClient(env.url, env.anonKey, {
    auth: serverAuth,
    global: { headers: { Authorization: `Bearer ${token}` }, fetch: timedFetch },
  });
}

export async function serviceClient(env: DeskEnv & { url: string; serviceRoleKey: string }): Promise<SupabaseClient> {
  const { createClient } = await import('@supabase/supabase-js');
  return createClient(env.url, env.serviceRoleKey, { auth: serverAuth, global: { fetch: timedFetch } });
}
