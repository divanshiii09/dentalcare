/**
 * Calendar helpers that work in clinic time, whatever the visitor's time zone.
 * Client-safe: imports nothing from site.ts, so browser bundles stay separate from the layout's scripts.
 */
import type { ClinicDate, ClinicTime, Period } from './types';

/** India has one time zone and no daylight saving; mirrors `site.timeZone`. */
export const CLINIC_TZ = 'Asia/Kolkata';

const pad = (n: number) => String(n).padStart(2, '0');

/** Today's date in clinic time, "YYYY-MM-DD". */
export function clinicToday(now = new Date()): ClinicDate {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone: CLINIC_TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

/** Minutes since midnight right now, in clinic time. */
export function clinicMinutesNow(now = new Date()): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: CLINIC_TZ,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return get('hour') * 60 + get('minute');
}

const toUtc = (date: ClinicDate) => {
  const [y, m, d] = date.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};

export function addDays(date: ClinicDate, days: number): ClinicDate {
  const t = new Date(toUtc(date) + days * 86_400_000);
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

/** 0 = Sunday … 6 = Saturday. */
export function weekday(date: ClinicDate): 0 | 1 | 2 | 3 | 4 | 5 | 6 {
  return new Date(toUtc(date)).getUTCDay() as 0 | 1 | 2 | 3 | 4 | 5 | 6;
}

export function daysBetween(a: ClinicDate, b: ClinicDate): number {
  return Math.round((toUtc(b) - toUtc(a)) / 86_400_000);
}

export const toMinutes = (t: ClinicTime) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};

export const fromMinutes = (mins: number): ClinicTime => `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`;

/** Morning before 12:00, afternoon 12:00–16:59, evening from 17:00. */
export function periodOf(t: ClinicTime): Period {
  const m = toMinutes(t);
  if (m < 12 * 60) return 'morning';
  if (m < 17 * 60) return 'afternoon';
  return 'evening';
}

/** The instant a clinic date + time happens, as a Date (IST is a fixed +05:30, no DST). */
export function clinicInstant(date: ClinicDate, time: ClinicTime): Date {
  return new Date(`${date}T${time}:00+05:30`);
}
