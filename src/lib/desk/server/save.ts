/**
 * Appointment desk (V4) — the booking function (src/pages/api/book.ts) saves each website request as
 * status "requested", source "website", with the service-role key (website visitors have no account).
 * When the phone matches exactly one patient record, the request is linked to it (patient_id); with no
 * match, several (a shared family phone) or a failed lookup, the desk links it by hand.
 */
import { savingConfigured, type DeskEnv } from './env.ts';
import { websiteRequestRow, type WebsiteRequestInput } from './mapping.ts';
import { serviceClient } from './supabase.ts';

/** 'off' = no database configured. Throws (with the Postgres error code only) when saving fails. */
export async function saveWebsiteRequest(env: DeskEnv, input: WebsiteRequestInput, now = new Date()): Promise<'saved' | 'off'> {
  if (!savingConfigured(env)) return 'off';
  const db = await serviceClient(env);
  const phone = websiteRequestRow(input, now).phone;
  const match = await db.from('patients').select('id').eq('phone', phone).limit(2);
  const patientId = !match.error && match.data?.length === 1 ? (match.data[0] as { id: string }).id : null;
  const { error } = await db.from('appointments').insert(websiteRequestRow({ ...input, patientId }, now));
  if (error) throw new Error(`desk save failed: ${error.code || 'unknown'}`);
  return 'saved';
}
