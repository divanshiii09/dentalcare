/**
 * Appointment desk (V4) — browser sign-in for staff. CONTRACT STUB.
 * The desk UI session calls only these four functions; the backend session
 * replaces the bodies with Supabase Auth (email + password) and keeps the signatures.
 * Until then `isConfigured()` is false and the UI runs in demo mode.
 */
import type { Staff } from './types';

/** True when PUBLIC_SUPABASE_URL and PUBLIC_SUPABASE_ANON_KEY are set at build time. */
export function isConfigured(): boolean {
  return Boolean(import.meta.env.PUBLIC_SUPABASE_URL && import.meta.env.PUBLIC_SUPABASE_ANON_KEY);
}

/** Signs a staff member in. Throws Error('Wrong email or password') on failure. */
export async function signIn(_email: string, _password: string): Promise<void> {
  throw new Error('The desk is not connected to a database yet');
}

export async function signOut(): Promise<void> {}

/** Current access token for `Authorization: Bearer …`, or null when signed out. */
export async function getToken(): Promise<string | null> {
  return null;
}

export type { Staff };
