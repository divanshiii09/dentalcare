/**
 * Appointment desk (V4) — server configuration, read at request time from the function's environment
 * (Vercel project → Settings → Environment Variables; docs/desk/setup.md).
 *
 *   PUBLIC_SUPABASE_URL        https://<project-ref>.supabase.co  (also built into the desk pages)
 *   PUBLIC_SUPABASE_ANON_KEY   the project's anon / publishable key (safe in the browser; RLS protects data)
 *   SUPABASE_SERVICE_ROLE_KEY  server only, Sensitive: lets the booking function save website requests.
 *                              Never prefix it with PUBLIC_ and never import this file in browser code.
 *
 * Without the URL and anon key, /api/desk/* answers 503 and the desk UI runs in demo mode.
 */
export interface DeskEnv {
  url: string | null;
  anonKey: string | null;
  serviceRoleKey: string | null;
}

export function readDeskEnv(): DeskEnv {
  const e = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
  const pick = (v: string | undefined) => (v && v.trim() ? v.trim() : null);
  return {
    // Runtime first; PUBLIC_* also fall back to the values inlined at build time.
    url: pick(e.PUBLIC_SUPABASE_URL) ?? pick(import.meta.env.PUBLIC_SUPABASE_URL),
    anonKey: pick(e.PUBLIC_SUPABASE_ANON_KEY) ?? pick(import.meta.env.PUBLIC_SUPABASE_ANON_KEY),
    serviceRoleKey: pick(e.SUPABASE_SERVICE_ROLE_KEY),
  };
}

/** The desk API can run (staff calls use the anon key plus their own token, so RLS applies). */
export function deskConfigured(env: DeskEnv): env is DeskEnv & { url: string; anonKey: string } {
  return Boolean(env.url && env.anonKey);
}

/** The booking function can save website requests. */
export function savingConfigured(env: DeskEnv): env is DeskEnv & { url: string; serviceRoleKey: string } {
  return Boolean(env.url && env.serviceRoleKey);
}
