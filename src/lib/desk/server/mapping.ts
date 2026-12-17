/**
 * Appointment desk (V4) — database row (snake_case, supabase/migrations/0001_desk.sql) ↔ Appointment
 * (src/lib/desk/types.ts). Timestamps go out in clinic time ("…+05:30"). No runtime imports except
 * validate.ts, so `node --test` can load it.
 */
import type { Appointment, Staff, StaffRole } from '../types';
import { concerns, DEFAULT_DURATION, toIstIso } from './validate.ts';

export interface AppointmentRow {
  id: string;
  created_at: string;
  updated_at: string;
  status: Appointment['status'];
  source: Appointment['source'];
  name: string;
  phone: string;
  concern: string | null;
  preferred_day: string | null;
  preferred_time: string | null;
  start: string | null;
  duration_min: number | null;
  dentist_id: string | null;
  reminders_opt_in: boolean | null;
  consent_at: string;
  note: string | null;
  reminder_sent_at: string | null;
  lang: string | null;
}

/** Columns the API reads (never `select *`, so a later column is not sent to the desk by accident). */
export const APPOINTMENT_COLUMNS =
  'id,created_at,updated_at,status,source,name,phone,concern,preferred_day,preferred_time,start,duration_min,dentist_id,reminders_opt_in,consent_at,note,reminder_sent_at,lang';

const ts = (v: string | null): string | null => (v ? toIstIso(v) : null);

export function rowToAppointment(r: AppointmentRow): Appointment {
  return {
    id: r.id,
    createdAt: toIstIso(r.created_at),
    updatedAt: toIstIso(r.updated_at),
    status: r.status,
    source: r.source,
    name: r.name,
    phone: r.phone,
    concern: r.concern && (concerns as readonly string[]).includes(r.concern) ? (r.concern as Appointment['concern']) : null,
    preferredDay: r.preferred_day,
    preferredTime: r.preferred_time,
    start: ts(r.start),
    durationMin: r.duration_min ?? DEFAULT_DURATION,
    dentistId: r.dentist_id,
    remindersOptIn: r.reminders_opt_in === true,
    consentAt: toIstIso(r.consent_at),
    note: r.note,
    reminderSentAt: ts(r.reminder_sent_at),
    lang: r.lang === 'en' || r.lang === 'hi' ? r.lang : null,
  };
}

export interface StaffRow {
  id: string;
  email: string;
  name: string;
  role: StaffRole;
}

export const STAFF_COLUMNS = 'id,email,name,role';

export function rowToStaff(r: StaffRow): Staff {
  return { id: r.id, email: r.email, name: r.name, role: r.role };
}

/** A website request (validated by src/lib/booking.ts) → the row the booking function inserts. */
export interface WebsiteRequestInput {
  name: string;
  /** 10-digit Indian mobile, or E.164 from a V3 video / patients-abroad form. */
  phone: string;
  concern: string | null;
  day: string;
  time: string;
  dentist: string | null;
  reminders: boolean;
  /** Language of the page the patient booked on. */
  lang: 'en' | 'hi';
  /** Short admin note, e.g. "Video consultation". */
  note?: string | null;
}

export function websiteRequestRow(b: WebsiteRequestInput, now = new Date()) {
  return {
    status: 'requested' as const,
    source: 'website' as const,
    name: b.name,
    phone: b.phone.startsWith('+') ? b.phone : `+91${b.phone}`,
    concern: b.concern,
    preferred_day: b.day,
    preferred_time: b.time,
    start: null,
    duration_min: DEFAULT_DURATION,
    dentist_id: b.dentist,
    reminders_opt_in: b.reminders,
    consent_at: now.toISOString(),
    lang: b.lang,
    note: b.note ? b.note.slice(0, 80) : null,
  };
}
