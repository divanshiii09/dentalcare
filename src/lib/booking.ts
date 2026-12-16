/**
 * Booking-request rules shared by the form (src/components/booking/BookingForm.astro, in the
 * browser) and the booking endpoint (src/pages/api/book.ts, a Vercel Function on the server), so
 * both validate identically. Plain TypeScript: no Astro imports, so the browser bundle stays small.
 *
 * Fields (report §5): name + mobile required; concern, day, time, dentist optional; consent
 * required (unticked by default); reminders optional (unticked). No email, no medical history.
 */
import { normalizeIntlPhone } from './scheduling/request';

/** "What do you need help with?" values. Treatment pages preselect one via /book/?concern=<key>. */
export const concernKeys = [
  'tooth-pain',
  'check-up',
  'broken-tooth',
  'missing-teeth',
  'braces',
  'gums',
  'child',
  'root-canal',
  'other',
  'not-sure',
] as const;
export type Concern = (typeof concernKeys)[number];

export const concernLabels: Record<'en' | 'hi', Record<Concern, string>> = {
  en: {
    'tooth-pain': 'Tooth pain',
    'check-up': 'Check-up & cleaning',
    'broken-tooth': 'Broken tooth',
    'missing-teeth': 'Missing teeth',
    braces: 'Braces or aligners',
    gums: 'Gums',
    child: "Child's teeth",
    'root-canal': 'Root canal',
    other: 'Other',
    'not-sure': 'Not sure',
  },
  hi: {
    'tooth-pain': 'दांत में दर्द',
    'check-up': 'जाँच और सफ़ाई',
    'broken-tooth': 'टूटा दांत',
    'missing-teeth': 'दांत नहीं हैं',
    braces: 'ब्रेसेस या एलाइनर',
    gums: 'मसूड़े',
    child: 'बच्चे के दांत',
    'root-canal': 'रूट कैनाल',
    other: 'कुछ और',
    'not-sure': 'पक्का नहीं पता',
  },
};

export const timeKeys = ['any', 'morning', 'afternoon', 'evening'] as const;
export type TimeKey = (typeof timeKeys)[number];

export const NAME_MAX = 80;
/** Submissions faster than this after the page loaded are treated as bots (silently dropped). */
export const MIN_FILL_MS = 2500;

/** Accepts "+91 98765 43210", "098765-43210", "9876543210", "(+91) 98765 43210" → "9876543210". */
export function normalizeIndianMobile(input: string): string | null {
  let d = input.replace(/[\s\-().]/g, '');
  if (d.startsWith('+91')) d = d.slice(3);
  else if (d.startsWith('0091')) d = d.slice(4);
  else if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  else if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}

export function cleanName(input: string): string {
  // Strip control characters, collapse whitespace.
  // eslint-disable-next-line no-control-regex
  return input.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
}

export type BookingField = 'name' | 'phone' | 'concern' | 'day' | 'time' | 'dentist' | 'consent';
export type BookingErrorCode = 'required' | 'invalid' | 'tooLong';

export interface BookingRequest {
  name: string;
  /** 10 digits, no country code; or E.164 ("+971501234567") for V3 video / patients-abroad requests only. */
  phone: string;
  concern: Concern | null;
  day: string; // "earliest" or YYYY-MM-DD
  time: TimeKey;
  dentist: string | null;
  reminders: boolean;
  lang: 'en' | 'hi';
}

/**
 * Validate raw form values. `todayIso` is the clinic's date (YYYY-MM-DD); preferred days must
 * fall between yesterday (time-zone slack) and 14 days ahead.
 */
export function validateBooking(
  raw: Record<string, string | undefined>,
  todayIso: string,
  /** `allowInternational`: accept a non-Indian mobile in E.164 (V3 video / patients-abroad forms only). */
  opts: { allowInternational?: boolean } = {},
): { ok: true; data: BookingRequest } | { ok: false; errors: Partial<Record<BookingField, BookingErrorCode>> } {
  const errors: Partial<Record<BookingField, BookingErrorCode>> = {};

  const name = cleanName(raw.name ?? '');
  if (name.length < 2) errors.name = 'required';
  else if (name.length > NAME_MAX) errors.name = 'tooLong';

  const rawPhone = (raw.phone ?? '').trim();
  // Indian mobiles are checked exactly as before; other countries only when the caller allows them.
  const phone = normalizeIndianMobile(rawPhone) ?? (opts.allowInternational ? normalizeIntlPhone(rawPhone) : null);
  if (!rawPhone) errors.phone = 'required';
  else if (!phone) errors.phone = 'invalid';

  const concernRaw = raw.concern ?? '';
  const concern = (concernKeys as readonly string[]).includes(concernRaw) ? (concernRaw as Concern) : null;
  if (concernRaw && !concern) errors.concern = 'invalid';

  const day = raw.day || 'earliest';
  if (day !== 'earliest') {
    const ok = /^\d{4}-\d{2}-\d{2}$/.test(day) && !Number.isNaN(Date.parse(`${day}T00:00:00Z`));
    const diff = ok ? (Date.parse(`${day}T00:00:00Z`) - Date.parse(`${todayIso}T00:00:00Z`)) / 86_400_000 : NaN;
    if (!ok || diff < -1 || diff > 14) errors.day = 'invalid';
  }

  const time = (raw.time || 'any') as TimeKey;
  if (!(timeKeys as readonly string[]).includes(time)) errors.time = 'invalid';

  const dentistRaw = raw.dentist ?? '';
  const dentist = dentistRaw && dentistRaw !== 'any' ? dentistRaw : null;
  if (dentist && !/^[a-z0-9-]{1,60}$/.test(dentist)) errors.dentist = 'invalid';

  if (raw.consent !== 'yes') errors.consent = 'required';

  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    data: {
      name,
      phone: phone!,
      concern,
      day,
      time,
      dentist,
      reminders: raw.reminders === 'yes',
      lang: raw.lang === 'hi' ? 'hi' : 'en',
    },
  };
}
