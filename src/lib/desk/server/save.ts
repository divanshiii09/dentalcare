/**
 * Appointment desk (V4) — the booking function (src/pages/api/book.ts) saves each website request as
 * status "requested", source "website", with the service-role key (website visitors have no account).
 */
import { savingConfigured, type DeskEnv } from './env.ts';
import { websiteRequestRow, type WebsiteRequestInput } from './mapping.ts';
import { serviceClient } from './supabase.ts';

/** 'off' = no database configured. Throws (with the Postgres error code only) when saving fails. */
export async function saveWebsiteRequest(env: DeskEnv, input: WebsiteRequestInput, now = new Date()): Promise<'saved' | 'off'> {
  if (!savingConfigured(env)) return 'off';
  const db = await serviceClient(env);
  const { error } = await db.from('appointments').insert(websiteRequestRow(input, now));
  if (error) throw new Error(`desk save failed: ${error.code || 'unknown'}`);
  return 'saved';
}
