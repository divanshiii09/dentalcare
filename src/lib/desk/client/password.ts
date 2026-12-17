/**
 * The set-password functions of ../auth.ts (completePasswordLink, setPassword, requestPasswordReset,
 * PASSWORD_MIN). The desk backend added them on its branch (commit c72a68a, 2026-12-17). They are
 * read through the module namespace so this branch still builds before that branch is merged; once
 * it is, these are the real functions. After the V4 merge this file can become a plain named import.
 */
import * as auth from '../auth';

export type PasswordLinkType = 'invite' | 'recovery';

interface PasswordApi {
  completePasswordLink(): Promise<PasswordLinkType | null>;
  setPassword(password: string): Promise<void>;
  requestPasswordReset(email: string): Promise<void>;
  PASSWORD_MIN: number;
}

const real: Partial<PasswordApi> = { ...(auth as object) };
const NOT_READY = 'Password changes are not set up yet. Ask the clinic admin.';

/** Minimum length, the same as Supabase's setting (10). */
export const PASSWORD_MIN = real.PASSWORD_MIN ?? 10;

/** Opened from an invite or reset email → 'invite' | 'recovery' (now signed in); no link → null. Throws when the link is used or expired. */
export const completePasswordLink = (): Promise<PasswordLinkType | null> => real.completePasswordLink?.() ?? Promise.resolve(null);

/** Saves a new password for whoever is signed in. Throws Error with a message to show. */
export const setPassword = (password: string): Promise<void> => real.setPassword?.(password) ?? Promise.reject(new Error(NOT_READY));

/** Emails a reset link; resolves whether or not the address is a staff one. Throws on network errors or rate limits. */
export const requestPasswordReset = (email: string): Promise<void> => real.requestPasswordReset?.(email) ?? Promise.reject(new Error(NOT_READY));
