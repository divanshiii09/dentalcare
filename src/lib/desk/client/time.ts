/**
 * Clinic-time helpers for the desk (Asia/Kolkata, UTC+05:30 all year: India has no daylight saving).
 * Dates are "YYYY-MM-DD" strings in clinic time; times are "HH:MM". Plain TypeScript, browser-only.
 */
import { site } from '../../../config/site';

const IST_MS = 330 * 60_000;
const DAY_MS = 86_400_000;
const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** A Date shifted so its UTC getters read clinic wall-clock time. */
const shifted = (d: Date) => new Date(d.getTime() + IST_MS);
const pad = (n: number) => String(n).padStart(2, '0');

export function todayYmd(now = new Date()): string {
  return shifted(now).toISOString().slice(0, 10);
}

export function nowHhmm(now = new Date()): string {
  return shifted(now).toISOString().slice(11, 16);
}

export function addDays(ymd: string, n: number): string {
  return new Date(Date.parse(`${ymd}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);
}

/** 0 = Sunday … 6 = Saturday. */
export function weekdayOf(ymd: string): 0 | 1 | 2 | 3 | 4 | 5 | 6 {
  return new Date(`${ymd}T00:00:00Z`).getUTCDay() as 0 | 1 | 2 | 3 | 4 | 5 | 6;
}

/** Monday of the week that contains `ymd`. */
export function mondayOf(ymd: string): string {
  const wd = weekdayOf(ymd);
  return addDays(ymd, wd === 0 ? -6 : 1 - wd);
}

export const toMin = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));
export const fromMin = (m: number) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;

/** Start ISO in clinic time: "2026-12-18T10:30:00+05:30". */
export const startIso = (ymd: string, hhmm: string) => `${ymd}T${hhmm}:00+05:30`;

/** Clinic date and time of any ISO instant (whatever offset the server used). */
export function partsOf(iso: string): { ymd: string; hhmm: string } {
  const s = shifted(new Date(iso)).toISOString();
  return { ymd: s.slice(0, 10), hhmm: s.slice(11, 16) };
}

export const SLOT_MIN = 30;

/** Every 30-minute slot start within clinic hours on that day ([] on Sunday). */
export function slotsFor(ymd: string): string[] {
  const out: string[] = [];
  for (const [open, close] of site.hours[weekdayOf(ymd)]) {
    for (let m = toMin(open); m + SLOT_MIN <= toMin(close); m += SLOT_MIN) out.push(fromMin(m));
  }
  return out;
}

export const isClinicDay = (ymd: string) => site.hours[weekdayOf(ymd)].length > 0;

/** The next `count` clinic days from today (today only while it still has a slot ahead). */
export function nextClinicDays(count: number, now = new Date()): string[] {
  const today = todayYmd(now);
  const cut = toMin(nowHhmm(now));
  const out: string[] = [];
  for (let i = 0; out.length < count && i < 30; i++) {
    const d = addDays(today, i);
    if (!isClinicDay(d)) continue;
    if (i === 0 && !slotsFor(d).some((s) => toMin(s) > cut)) continue;
    out.push(d);
  }
  return out;
}

/** "10:30 am" */
export function fmtTime(hhmm: string): string {
  const h = Number(hhmm.slice(0, 2));
  return `${h % 12 === 0 ? 12 : h % 12}:${hhmm.slice(3, 5)} ${h < 12 ? 'am' : 'pm'}`;
}

/** "Thu 17 Dec" */
export function fmtDay(ymd: string): string {
  const d = new Date(`${ymd}T00:00:00Z`);
  return `${SHORT_DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

/** "Today", "Tomorrow" or "Thu 17 Dec". */
export function relDay(ymd: string, now = new Date()): string {
  const t = todayYmd(now);
  if (ymd === t) return 'Today';
  if (ymd === addDays(t, 1)) return 'Tomorrow';
  if (ymd === addDays(t, -1)) return 'Yesterday';
  return fmtDay(ymd);
}

/** "Thu, 17 Dec, 5:30 pm" — the format the front-desk templates use. */
export function fmtWhen(iso: string): string {
  const { ymd, hhmm } = partsOf(iso);
  const d = new Date(`${ymd}T00:00:00Z`);
  return `${SHORT_DAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}, ${fmtTime(hhmm)}`;
}

/** "5 min ago", "2 h ago", "Yesterday 8:10 pm", "Tue 15 Dec". */
export function ago(iso: string, now = new Date()): string {
  const mins = Math.round((now.getTime() - Date.parse(iso)) / 60_000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const { ymd, hhmm } = partsOf(iso);
  if (ymd === todayYmd(now)) return `${Math.floor(mins / 60)} h ago`;
  if (ymd === addDays(todayYmd(now), -1)) return `Yesterday ${fmtTime(hhmm)}`;
  return fmtDay(ymd);
}

/** "+919000000001" → "+91 90000 00001" */
export function fmtPhone(e164: string): string {
  const m = /^\+91(\d{5})(\d{5})$/.exec(e164);
  return m ? `+91 ${m[1]} ${m[2]}` : e164;
}
