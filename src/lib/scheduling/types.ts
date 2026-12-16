/**
 * Scheduling contract between the website and the clinic's practice-management software (PMS).
 *
 * The site never talks to the PMS from the browser: a Vercel Function (`/api/slots`, V1) owns the PMS credentials and
 * implements this interface server-side; the browser reads availability through `HttpAdapter`.
 * The mock adapter exists for design and tests only.
 *
 * Privacy: availability queries carry no personal data. A hold carries only an opaque request
 * reference — the front desk links it to the patient when they confirm on WhatsApp/phone.
 */

/** "YYYY-MM-DD" in clinic time (Asia/Kolkata). */
export type ClinicDate = string;
/** "HH:MM", 24-hour, clinic time. */
export type ClinicTime = string;

export type ConsultMode = 'clinic' | 'video';
export type Period = 'morning' | 'afternoon' | 'evening';

export interface Slot {
  /** Opaque id the adapter understands. Sent with the booking request as `slot`. */
  id: string;
  time: ClinicTime;
  /** Minutes. */
  duration: number;
  /** Dentist collection id, when the PMS books per dentist. */
  dentistId?: string;
}

export interface DayAvailability {
  date: ClinicDate;
  /** The clinic is closed that day (weekly off or holiday). */
  closed: boolean;
  /** Free slots only, sorted by time. */
  slots: Slot[];
}

export interface AvailabilityQuery {
  /** First day to return (clinic time). */
  from: ClinicDate;
  /** Number of consecutive days, 1–14. */
  days: number;
  dentistId?: string;
  mode?: ConsultMode;
}

export type HoldResult = { ok: true; holdId: string; expiresAt: string } | { ok: false; reason: 'taken' | 'unavailable' };

export interface SchedulingAdapter {
  readonly name: string;
  /** Free slots per day for the range asked. Must not throw for closed days — return `closed: true`. */
  getAvailability(query: AvailabilityQuery, signal?: AbortSignal): Promise<DayAvailability[]>;
  /**
   * Optional, server side only: tentatively hold a slot when a request is submitted, until the
   * front desk confirms. `reference` is the request id — never a name or phone number.
   */
  holdSlot?(input: { slotId: string; mode: ConsultMode; reference: string }): Promise<HoldResult>;
}

export const MAX_DAYS = 14;
export const DATE_RE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
export const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
