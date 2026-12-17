/**
 * Desk data layer. Two implementations of one interface:
 *  - ApiClient: the HTTP API in ../types.ts, with the staff member's Supabase token.
 *  - DemoClient: sample data in this browser only (localStorage `desk-demo-v2`). The sample set is
 *    built in memory relative to today and written to storage only after the first change, so
 *    simply opening the desk stores nothing.
 */
import { getToken, isConfigured } from '../auth';
import type { Appointment, AppointmentPatch, AppointmentStatus, NewAppointment, Staff } from '../types';
import { addDays, nextClinicDays, startIso, todayYmd } from './time';

export interface DeskClient {
  readonly mode: 'demo' | 'live';
  me(): Promise<Staff>;
  /** Appointments starting between the two clinic dates (inclusive); with 'requested' in `status`, also the ones with no time. */
  list(from: string, to: string, status?: AppointmentStatus[]): Promise<Appointment[]>;
  create(input: NewAppointment): Promise<Appointment>;
  update(id: string, patch: AppointmentPatch): Promise<Appointment>;
  /** Phone digits or part of a name; newest first, at most 50. */
  search(q: string): Promise<Appointment[]>;
}

export class DeskHttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

// ---------------------------------------------------------------------------------------------
// Live
// ---------------------------------------------------------------------------------------------
export class ApiClient implements DeskClient {
  readonly mode = 'live' as const;

  private async req<T>(path: string, init: RequestInit = {}): Promise<T> {
    const token = await getToken();
    if (!token) throw new DeskHttpError(401, 'Please sign in again');
    const res = await fetch(`/api/desk/${path}`, {
      ...init,
      headers: { Authorization: `Bearer ${token}`, ...(init.body ? { 'Content-Type': 'application/json' } : {}) },
    });
    if (!res.ok) {
      let msg = `Something went wrong (${res.status})`;
      try {
        msg = ((await res.json()) as { error?: string }).error ?? msg;
      } catch {
        /* not JSON */
      }
      throw new DeskHttpError(res.status, msg);
    }
    return (await res.json()) as T;
  }

  me() {
    return this.req<Staff>('me/');
  }
  list(from: string, to: string, status?: AppointmentStatus[]) {
    const q = new URLSearchParams({ from, to });
    if (status?.length) q.set('status', status.join(','));
    return this.req<Appointment[]>(`appointments/?${q}`);
  }
  /**
   * `lang` is newer than the first API: one that doesn't store it yet answers 400 "Unknown field: lang".
   * Then the request goes again without it (the desk falls back to English for that patient).
   */
  private async sendWithLang<T>(body: { lang?: unknown }, send: (b: object) => Promise<T>): Promise<T> {
    try {
      return await send(body);
    } catch (e) {
      if (!(e instanceof DeskHttpError && e.status === 400 && /\blang\b/.test(e.message) && 'lang' in body)) throw e;
      const { lang: _drop, ...rest } = body;
      return send(rest);
    }
  }
  create(input: NewAppointment) {
    return this.sendWithLang(input, (b) => this.req<Appointment>('appointments/', { method: 'POST', body: JSON.stringify(b) }));
  }
  update(id: string, patch: AppointmentPatch) {
    return this.sendWithLang(patch, (b) =>
      this.req<Appointment>(`appointments/${encodeURIComponent(id)}/`, { method: 'PATCH', body: JSON.stringify(b) }),
    );
  }
  search(q: string) {
    return this.req<Appointment[]>(`patients/?${new URLSearchParams({ q })}`);
  }
}

// ---------------------------------------------------------------------------------------------
// Demo
// ---------------------------------------------------------------------------------------------
/** v2: sample set with reminders on/off (2026-12-17). Older saved demo data is dropped. */
const KEY = 'desk-demo-v2';
const OLD_KEYS = ['desk-demo-v1'];

/** About ten clearly fictional appointments around today (names end in "Sample", numbers 90000 000xx). */
export function demoSeed(now = new Date()): Appointment[] {
  const today = todayYmd(now);
  const tomorrow = addDays(today, 1);
  const iso = (minsAgo: number) => new Date(now.getTime() - minsAgo * 60_000).toISOString();
  let n = 0;
  const make = (p: Partial<Appointment> & Pick<Appointment, 'name' | 'status' | 'source'>): Appointment => {
    n += 1;
    const created = p.createdAt ?? iso(60 * 24 * 2);
    return {
      id: `demo-${n}`,
      createdAt: created,
      updatedAt: created,
      phone: `+9190000000${String(n).padStart(2, '0')}`,
      concern: null,
      preferredDay: null,
      preferredTime: null,
      start: null,
      durationMin: 30,
      dentistId: 'dr-lead-dentist',
      remindersOptIn: false,
      consentAt: created,
      note: null,
      reminderSentAt: null,
      lang: 'en',
      ...p,
    };
  };
  return [
    // Website requests waiting for a time
    make({ name: 'Asha Sample', status: 'requested', source: 'website', concern: 'tooth-pain', preferredDay: 'earliest', preferredTime: 'any', createdAt: iso(25), dentistId: null }),
    make({ name: 'Rohan Sample', status: 'requested', source: 'website', concern: 'check-up', preferredDay: tomorrow, preferredTime: 'morning', createdAt: iso(140), remindersOptIn: true, dentistId: null, lang: 'hi' }),
    make({ name: 'Meena Sample', status: 'requested', source: 'website', concern: 'braces', preferredDay: nextClinicDays(4, now)[3] ?? addDays(today, 3), preferredTime: 'evening', createdAt: iso(60 * 20), dentistId: null }),
    // Today
    make({ name: 'Kavita Sample', status: 'done', source: 'phone', concern: 'check-up', start: startIso(today, '10:00') }),
    make({ name: 'Imran Sample', status: 'no_show', source: 'website', concern: 'gums', start: startIso(today, '11:30') }),
    make({ name: 'Simran Sample', status: 'done', source: 'whatsapp', concern: 'root-canal', start: startIso(today, '17:00') }),
    make({ name: 'Arjun Sample', status: 'arrived', source: 'walk_in', concern: 'broken-tooth', start: startIso(today, '18:30'), note: 'Prefers evenings', lang: 'hi' }),
    make({ name: 'Neha Sample', status: 'confirmed', source: 'website', concern: 'child', start: startIso(today, '19:30') }),
    // Tomorrow
    make({ name: 'Vikram Sample', status: 'confirmed', source: 'phone', concern: 'missing-teeth', start: startIso(tomorrow, '10:30'), remindersOptIn: true }),
    make({ name: 'Pooja Sample', status: 'confirmed', source: 'website', concern: 'tooth-pain', start: startIso(tomorrow, '17:30'), remindersOptIn: true, lang: 'hi' }),
    // Reminders off (e.g. replied STOP): no reminder button until staff turn them back on
    make({ name: 'Kiran Sample', status: 'confirmed', source: 'phone', concern: 'gums', start: startIso(tomorrow, '18:30') }),
    // An earlier visit, so "Find" shows a history
    make({ name: 'Arjun Sample', status: 'done', source: 'phone', concern: 'check-up', start: startIso(addDays(today, -21), '11:00'), phone: '+919000000007', lang: 'hi' }),
  ];
}

export class DemoClient implements DeskClient {
  readonly mode = 'demo' as const;
  private rows: Appointment[];

  constructor() {
    this.rows = DemoClient.load() ?? demoSeed();
  }

  private static load(): Appointment[] | null {
    try {
      for (const k of OLD_KEYS) if (localStorage.getItem(k) !== null) localStorage.removeItem(k);
      const raw = localStorage.getItem(KEY);
      const data = raw ? (JSON.parse(raw) as { appointments?: Appointment[] }) : null;
      return Array.isArray(data?.appointments) ? data.appointments : null;
    } catch {
      return null;
    }
  }

  private save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ appointments: this.rows }));
    } catch {
      /* private mode or full: keep working in memory */
    }
  }

  /** Forget changes and start again from fresh sample data. */
  reset() {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
    this.rows = demoSeed();
  }

  async me(): Promise<Staff> {
    return { id: 'demo', email: 'demo@example.com', name: 'Demo front desk', role: 'front_desk' };
  }

  async list(from: string, to: string, status?: AppointmentStatus[]) {
    const lo = Date.parse(`${from}T00:00:00+05:30`);
    const hi = Date.parse(`${addDays(to, 1)}T00:00:00+05:30`);
    return this.rows
      .filter((a) => !status || status.includes(a.status))
      .filter((a) => (a.start ? Date.parse(a.start) >= lo && Date.parse(a.start) < hi : a.status === 'requested'))
      .map((a) => ({ ...a }));
  }

  async create(input: NewAppointment) {
    const now = new Date().toISOString();
    const a: Appointment = {
      id: `demo-${crypto.randomUUID()}`,
      createdAt: now,
      updatedAt: now,
      status: input.start ? 'confirmed' : 'requested',
      source: input.source,
      name: input.name,
      phone: input.phone,
      concern: input.concern,
      preferredDay: input.preferredDay ?? null,
      preferredTime: input.preferredTime ?? null,
      start: input.start ?? null,
      durationMin: input.durationMin ?? 30,
      dentistId: input.dentistId ?? null,
      remindersOptIn: input.remindersOptIn,
      consentAt: now,
      note: input.note ?? null,
      reminderSentAt: null,
      lang: input.lang ?? null,
    };
    this.rows.push(a);
    this.save();
    return { ...a };
  }

  async update(id: string, patch: AppointmentPatch) {
    const a = this.rows.find((r) => r.id === id);
    if (!a) throw new DeskHttpError(404, 'Appointment not found');
    Object.assign(a, patch, { updatedAt: new Date().toISOString() });
    this.save();
    return { ...a };
  }

  async search(q: string) {
    const digits = q.replace(/\D/g, '');
    const text = q.trim().toLowerCase();
    return this.rows
      .filter((a) => (digits.length >= 3 ? a.phone.includes(digits) : text.length >= 2 && a.name.toLowerCase().includes(text)))
      .sort((a, b) => (b.start ?? b.createdAt).localeCompare(a.start ?? a.createdAt))
      .slice(0, 50)
      .map((a) => ({ ...a }));
  }
}

// ---------------------------------------------------------------------------------------------
// Which one
// ---------------------------------------------------------------------------------------------
export type Connection = { client: DeskClient; staff: Staff } | { signIn: true };

/**
 * Demo when the database isn't configured (or the API says 503). With a database: no token or a
 * 401/403 → the sign-in page.
 */
export async function connect(): Promise<Connection> {
  if (!isConfigured()) {
    const client = new DemoClient();
    return { client, staff: await client.me() };
  }
  const api = new ApiClient();
  try {
    return { client: api, staff: await api.me() };
  } catch (e) {
    if (e instanceof DeskHttpError && e.status === 503) {
      const client = new DemoClient();
      return { client, staff: await client.me() };
    }
    if (e instanceof DeskHttpError && (e.status === 401 || e.status === 403)) return { signIn: true };
    throw e;
  }
}
