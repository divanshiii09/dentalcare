/**
 * Appointment desk (V4) — browser sign-in for staff, with Supabase Auth (email + password).
 *
 * V4 contract. The first four functions are unchanged; keep their signatures:
 *   isConfigured(), signIn(), signOut(), getToken()
 *
 * Set-password screen (`SET_PASSWORD_PATH`, built by the desk UI). It serves three cases:
 *   1. A new staff member opens the "Invite user" email      → completePasswordLink() → 'invite'
 *   2. Someone opens a "Reset password" email                → completePasswordLink() → 'recovery'
 *   3. A signed-in staff member changes their password       → completePasswordLink() → null
 * Then setPassword(newPassword). requestPasswordReset(email) sends case 2's email ("Forgot password?").
 *
 * supabase-js is loaded on first use (a separate chunk), so demo mode and every patient page never
 * download it. The session lives in this browser's localStorage under "clinic-desk-auth" and is
 * refreshed automatically; signOut() clears it.
 */
import type { AuthError, SupabaseClient } from '@supabase/supabase-js';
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
      // detectSessionInUrl off: only the set-password screen reads email links, via completePasswordLink().
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'clinic-desk-auth' },
    }),
  );
  return client;
}

const NETWORK = 'Could not reach the sign-in service. Check the internet and try again.';
const TOO_MANY = 'Too many attempts. Wait a few minutes and try again.';
const LINK_EXPIRED = 'This link has expired or was already used. Ask the clinic admin to send a new one.';
const SIGNED_OUT = 'Your sign-in has expired. Open the link from your email again, or sign in first.';

/** Network failures and server errors, which are not the user's fault. */
function serviceError(error: AuthError): string | null {
  const status = error.status ?? 0;
  if (status === 0 || status >= 500) return NETWORK;
  if (status === 429) return TOO_MANY;
  return null;
}

/** Signs a staff member in. Throws Error('Wrong email or password') on failure. */
export async function signIn(email: string, password: string): Promise<void> {
  const auth = (await supabase()).auth;
  const { error } = await auth.signInWithPassword({ email: email.trim(), password });
  if (!error) return;
  // 400 = wrong email or password (also: unconfirmed email). Anything else is the network or the server.
  throw new Error(serviceError(error) ?? 'Wrong email or password');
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

// ---------- set-password screen --------------------------------------------------------------

/**
 * Where invite and reset emails send people. The desk UI builds this page; Supabase's Site URL and
 * Redirect URLs must allow it (docs/desk/setup.md).
 */
export const SET_PASSWORD_PATH = '/desk/set-password/';

/** Same as Authentication → Sign In / Providers → minimum password length (docs/desk/setup.md). */
export const PASSWORD_MIN = 10;

export type PasswordLinkType = 'invite' | 'recovery';

export type AuthLink =
  | { kind: 'token_hash'; type: PasswordLinkType; tokenHash: string }
  | { kind: 'session'; type: PasswordLinkType; accessToken: string; refreshToken: string }
  | { kind: 'error'; code: string };

/**
 * Reads an invite / password-reset email link (pure; exported for tests). Two link styles:
 *   default emails:  …/desk/set-password/#access_token=…&refresh_token=…&type=invite
 *   token_hash:      …/desk/set-password/?token_hash=…&type=recovery  (optional email template)
 *   failed link:     …#error=access_denied&error_code=otp_expired&error_description=…
 * null when the address holds no such link.
 */
export function parseAuthLink(href: string): AuthLink | null {
  const url = new URL(href);
  const hash = new URLSearchParams(url.hash.replace(/^#/, ''));
  const query = url.searchParams;
  const get = (k: string) => hash.get(k) ?? query.get(k);
  const error = get('error_code') ?? get('error');
  if (error) return { kind: 'error', code: error };
  const type = get('type');
  if (type !== 'invite' && type !== 'recovery') return null;
  const tokenHash = query.get('token_hash') ?? hash.get('token_hash');
  if (tokenHash) return { kind: 'token_hash', type, tokenHash };
  const accessToken = hash.get('access_token');
  const refreshToken = hash.get('refresh_token');
  if (accessToken && refreshToken) return { kind: 'session', type, accessToken, refreshToken };
  return null;
}

/**
 * Call once when the set-password screen opens. If the page was opened from an invite or reset
 * email, signs in with that link and returns which one ('invite' or 'recovery'); the tokens are then
 * removed from the address bar. Returns null when there is no link: a signed-in staff member changing
 * their password (check getToken() !== null), or someone who should go to the sign-in screen.
 * Throws Error with a message to show when the link has expired or was already used.
 */
export async function completePasswordLink(): Promise<PasswordLinkType | null> {
  const link = parseAuthLink(location.href);
  if (!link) return null;
  // Tokens out of the address bar and the browser history, whatever happens next.
  history.replaceState(history.state, '', location.pathname);
  if (link.kind === 'error') throw new Error(LINK_EXPIRED);
  const auth = (await supabase()).auth;
  const { error } =
    link.kind === 'token_hash'
      ? await auth.verifyOtp({ token_hash: link.tokenHash, type: link.type })
      : await auth.setSession({ access_token: link.accessToken, refresh_token: link.refreshToken });
  if (error) throw new Error(serviceError(error) ?? LINK_EXPIRED);
  return link.type;
}

/**
 * Sets a new password for whoever is signed in (after completePasswordLink(), or a signed-in staff
 * member). Throws Error with a message to show: too short, too easy to guess, same as before, expired.
 */
export async function setPassword(password: string): Promise<void> {
  if (password.length < PASSWORD_MIN) throw new Error(`Use at least ${PASSWORD_MIN} characters`);
  const auth = (await supabase()).auth;
  const { data } = await auth.getSession();
  if (!data.session) throw new Error(SIGNED_OUT);
  const { error } = await auth.updateUser({ password });
  if (!error) return;
  const service = serviceError(error);
  if (service) throw new Error(service);
  switch (error.code) {
    case 'same_password':
      throw new Error('Choose a password different from your old one');
    case 'weak_password':
      throw new Error(`This password is too easy to guess. Use at least ${PASSWORD_MIN} characters, mixing words and numbers.`);
    case 'reauthentication_needed':
      throw new Error('Sign out and sign in again, then change your password');
    case 'session_not_found':
    case 'session_expired':
    case 'bad_jwt':
      throw new Error(SIGNED_OUT);
    default:
      throw new Error(error.status === 401 || error.status === 403 ? SIGNED_OUT : 'Could not save the password. Try again.');
  }
}

/**
 * "Forgot password?": emails a reset link that opens SET_PASSWORD_PATH. Resolves the same way whether
 * or not the address belongs to a staff member (so it reveals nothing); throws only when the service
 * can't be reached or is rate-limited. Needs custom SMTP in Supabase for real staff addresses.
 */
export async function requestPasswordReset(email: string): Promise<void> {
  const auth = (await supabase()).auth;
  const { error } = await auth.resetPasswordForEmail(email.trim(), {
    redirectTo: new URL(SET_PASSWORD_PATH, location.origin).href,
  });
  const service = error ? serviceError(error) : null;
  if (service) throw new Error(service);
}

export type { Staff };
