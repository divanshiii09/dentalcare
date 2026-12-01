/**
 * Extra request fields sent by V3 features, for V1's booking Pages Function (functions/api/book.ts).
 * Plain TypeScript, no Astro imports, so the function can bundle it. The exact patch for book.ts is in
 * progress.md → Integration requests.
 *
 *   type          "clinic" (default) | "video" (/video-consult/) | "international" (/international/)
 *   slot          slot id from the slot picker, e.g. "2026-12-01T10:30+05:30"
 *   slot_label    readable slot, e.g. "Tuesday, 1 December, 10:30 am IST" (shown to the front desk)
 *   timezone      IANA time zone of a patient abroad, e.g. "Asia/Dubai"
 *   topic         video consultation topic (fixed list)
 *   arrive/leave  dates the patient is in the city (YYYY-MM-DD)
 *   contact_time  when to reach the patient, in their time: any | morning | afternoon | evening
 *
 * Nothing here is health detail beyond the fixed topic list; there is still no free text.
 */

export const requestTypes = ['clinic', 'video', 'international'] as const;
export type RequestType = (typeof requestTypes)[number];

export const videoTopics = ['second-opinion', 'reports', 'follow-up', 'planning-visit', 'other'] as const;
export const videoTopicLabels: Record<(typeof videoTopics)[number], string> = {
  'second-opinion': 'Second opinion on a treatment plan',
  reports: 'X-ray or scan reports',
  'follow-up': 'Follow-up after treatment',
  'planning-visit': 'Planning a visit',
  other: 'Something else',
};
const contactTimes = ['any', 'morning', 'afternoon', 'evening'] as const;

export interface RequestExtras {
  type: RequestType;
  slot: string | null;
  slotLabel: string | null;
  timezone: string | null;
  topic: (typeof videoTopics)[number] | null;
  arrive: string | null;
  leave: string | null;
  contactTime: (typeof contactTimes)[number] | null;
}

export type ExtrasField = 'type' | 'slot' | 'timezone' | 'topic' | 'arrive' | 'leave' | 'contactTime';

const SLOT_RE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])T([01]\d|2[0-3]):[0-5]\d\+05:30$/;
const DATE_RE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
// eslint-disable-next-line no-control-regex
const clean = (s: string, max: number) => s.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

function validTimeZone(tz: string): boolean {
  if (!/^[A-Za-z_]+(\/[A-Za-z0-9_+-]+){0,2}$/.test(tz) || tz.length > 64) return false;
  try {
    new Intl.DateTimeFormat('en', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/** International mobile in E.164 ("+971501234567"), or null. Indian numbers stay with V1's normalizeIndianMobile. */
export function normalizeIntlPhone(input: string): string | null {
  let d = input.replace(/[\s\-().]/g, '');
  if (d.startsWith('00')) d = `+${d.slice(2)}`;
  return /^\+[1-9]\d{7,14}$/.test(d) ? d : null;
}

export function parseRequestExtras(
  raw: Record<string, string | undefined>,
): { ok: true; data: RequestExtras } | { ok: false; errors: Partial<Record<ExtrasField, 'invalid'>> } {
  const errors: Partial<Record<ExtrasField, 'invalid'>> = {};
  const pick = <T extends readonly string[]>(list: T, v: string | undefined, field: ExtrasField): T[number] | null => {
    if (!v) return null;
    if ((list as readonly string[]).includes(v)) return v as T[number];
    errors[field] = 'invalid';
    return null;
  };

  const type = pick(requestTypes, raw.type, 'type') ?? 'clinic';
  const slot = raw.slot ? (SLOT_RE.test(raw.slot) ? raw.slot : ((errors.slot = 'invalid'), null)) : null;
  const slotLabel = slot && raw.slot_label ? clean(raw.slot_label, 80) : null;
  const timezone = raw.timezone ? (validTimeZone(raw.timezone) ? raw.timezone : ((errors.timezone = 'invalid'), null)) : null;
  const topic = pick(videoTopics, raw.topic, 'topic');
  const contactTime = pick(contactTimes, raw.contact_time, 'contactTime');
  const date = (v: string | undefined, field: ExtrasField) =>
    v ? (DATE_RE.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`)) ? v : ((errors[field] = 'invalid'), null)) : null;
  const arrive = date(raw.arrive, 'arrive');
  const leave = date(raw.leave, 'leave');
  if (arrive && leave && leave < arrive) errors.leave = 'invalid';

  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, data: { type, slot, slotLabel, timezone, topic, arrive, leave, contactTime } };
}

/** Lines for the front-desk email (no health details; topic is a fixed label). */
export function extrasEmailLines(x: RequestExtras): string[] {
  const lines: string[] = [];
  if (x.type === 'video') lines.push('Request type:    VIDEO CONSULTATION');
  if (x.type === 'international') lines.push('Request type:    PATIENT ABROAD (plan visits around travel dates)');
  if (x.slotLabel) lines.push(`Chosen slot:     ${x.slotLabel} (check it is still free, then confirm)`);
  if (x.topic) lines.push(`Video topic:     ${videoTopicLabels[x.topic]}`);
  if (x.timezone && x.timezone !== 'Asia/Kolkata') lines.push(`Time zone:       ${x.timezone}`);
  if (x.arrive || x.leave) lines.push(`In the city:     ${x.arrive ?? '?'} to ${x.leave ?? '?'}`);
  if (x.contactTime && x.contactTime !== 'any') lines.push(`Contact time:    ${x.contactTime} (their time)`);
  return lines;
}
