/**
 * Appointment desk (V4) — browser sign-in for staff, with Supabase Auth (email + password).
 * The desk UI calls only these four functions. Signatures are the V4 contract: keep them.
 *
 * supabase-js is loaded on first use (a separate chunk), so demo mode and every patient page never
 * download it. The session lives in this browser's localStorage under "clinic-desk-auth" and is
 * refreshed automatically; signOut() clears it.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Staff } from './types';

/** True when PUBLIC_SUPABASE_URL and PUBLIC_SUPABASE_ANON_KEY are set at build time. */
export function isConfigured(): boolean {
  return Boolean(import.meta.env.PUBLIC_SUPABASE_URL && import.meta.env.PUBLIC_SUPABASE_ANON_KEY);
}

let client: Promise<SupabaseClient> | null = null;

function supabase(): Promise<SupabaseClient> {
  if (!isConfigured()) return Promise.reject(new Error('The desk is not connected to a database yet'));
  client ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(import.meta.env.PUBLIC_SUPABASE_URL, import.meta.env.PUBLIC_SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'clinic-desk-auth' },
    }),
  );
  return client;
}

/** Signs a staff member in. Throws Error('Wrong email or password') on failure. */
export async function signIn(email: string, password: string): Promise<void> {
  const auth = (await supabase()).auth;
  const { error } = await auth.signInWithPassword({ email: email.trim(), password });
  if (!error) return;
  // 400 = wrong email or password (also: unconfirmed email). Anything else is the network or the server.
  if (error.status === 0 || (error.status ?? 0) >= 500) throw new Error('Could not reach the sign-in service. Check the internet and try again.');
  if (error.status === 429) throw new Error('Too many sign-in attempts. Wait a few minutes and try again.');
  throw new Error('Wrong email or password');
}

export async function signOut(): Promise<void> {
  if (!isConfigured()) return;
  // 'local': this browser only, so signing out at the front desk does not sign out the dentist's phone.
  await (await supabase()).auth.signOut({ scope: 'local' });
}

/** Current access token for `Authorization: Bearer …`, or null when signed out. */
export async function getToken(): Promise<string | null> {
  if (!isConfigured()) return null;
  // getSession() refreshes an expired token before returning it.
  const { data } = await (await supabase()).auth.getSession();
  return data.session?.access_token ?? null;
}

export type { Staff };
