/**
 * Appointment desk (V4) — shared contract. READ-ONLY for the V4 sessions:
 * the desk UI (`src/pages/desk/`, `src/components/desk/`) and the backend
 * (`src/pages/api/desk/`, `src/lib/desk/server/`, `supabase/`) both build on it.
 * Need a change? Ask the coordinating session.
 *
 * Privacy: no medical history, no free-text symptoms. `concern` is the booking
 * form's category key only; `note` is a short admin note ("Prefers evenings").
 */
import type { BookingRequest } from '../booking';

export type AppointmentStatus =
  | 'requested' // came in from the website (or a staff-entered request) — needs a time
  | 'confirmed' // has a time; patient told
  | 'arrived'
  | 'done'
  | 'no_show'
  | 'cancelled';

export type AppointmentSource = 'website' | 'phone' | 'whatsapp' | 'walk_in';

export interface Appointment {
  id: string; // uuid
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  status: AppointmentStatus;
  source: AppointmentSource;
  name: string;
  /** E.164, e.g. "+919876543210". */
  phone: string;
  concern: BookingRequest['concern'] | null;
  /** As the patient asked on the website: "earliest" or "YYYY-MM-DD". */
  preferredDay: string | null;
  /** As the patient asked: "any" | "morning" | "evening" (raw form value). */
  preferredTime: string | null;
  /** Set once confirmed. ISO 8601 with +05:30. */
  start: string | null;
  durationMin: number; // default 30
  /** Content-collection id of the dentist, e.g. "dr-lead-dentist". */
  dentistId: string | null;
  /** Consent to check-up reminders (recalls): the booking form's optional box, or agreed at the desk. Not needed for the 24-hour reminder. */
  remindersOptIn: boolean;
  /** When the patient gave DPDP consent (website) or staff recorded verbal consent. */
  consentAt: string;
  /** Short admin note, ≤ 80 chars, never medical details. */
  note: string | null;
  reminderSentAt: string | null;
  /**
   * Language for this patient's WhatsApp messages: the website page they booked on
   * (`BookingRequest['lang']`) or what the front desk chose. null = not known (the desk uses English).
   * Optional so an API that doesn't store it yet still conforms.
   */
  lang?: BookingRequest['lang'] | null;
  /**
   * When the patient said STOP (WhatsApp, call or email). Set = send no reminders at all, not even the
   * 24-hour one; null = no STOP. It belongs to the mobile number: the database keeps it the same on every
   * appointment and patient record with this phone, so setting or clearing it on one applies to all.
   * New appointments start with the number's STOP, even with the reminders box ticked: only the front
   * desk clears it (PATCH `remindersStoppedAt: null`). Optional so an API that doesn't store it yet still conforms.
   */
  remindersStoppedAt?: string | null;
}

/**
 * Fields the desk may change on an existing appointment. `remindersStoppedAt: <now>` records a STOP
 * (no reminders at all); `null` undoes it. `remindersOptIn` records consent to check-up reminders
 * given (`true`) or withdrawn (`false`) at the desk.
 */
export type AppointmentPatch = Partial<
  Pick<
    Appointment,
    'status' | 'start' | 'durationMin' | 'dentistId' | 'note' | 'reminderSentAt' | 'remindersOptIn' | 'lang' | 'remindersStoppedAt'
  >
>;

/** A booking entered by staff (phone call, WhatsApp, walk-in). */
export type NewAppointment = Pick<Appointment, 'source' | 'name' | 'phone' | 'concern' | 'remindersOptIn'> &
  Partial<Pick<Appointment, 'start' | 'durationMin' | 'dentistId' | 'note' | 'preferredDay' | 'preferredTime' | 'lang'>>;

export type StaffRole = 'front_desk' | 'dentist' | 'admin';

export interface Staff {
  id: string;
  email: string;
  name: string;
  role: StaffRole;
}

/**
 * HTTP API (all under `/api/desk/`, JSON, trailing slash, `Authorization: Bearer <Supabase access token>`).
 *   GET    /api/desk/me/                                  → Staff
 *   GET    /api/desk/appointments/?from=YYYY-MM-DD&to=YYYY-MM-DD&status=requested,confirmed
 *                                                         → Appointment[]  (status filter optional; requested ones
 *                                                           with no `start` are returned when `status` includes them)
 *   POST   /api/desk/appointments/        body NewAppointment → Appointment (201)
 *   PATCH  /api/desk/appointments/<id>/   body AppointmentPatch → Appointment
 *   GET    /api/desk/patients/?q=<phone digits or name>   → Appointment[] (newest first, max 50)
 * Errors: { error: string } with 400 / 401 (no or bad token) / 403 (not staff) / 404 / 409 (that time is already taken: double booking) / 503 (desk not configured).
 * 503 from /api/desk/me/ means "no database yet": the UI switches to demo mode.
 */
export interface DeskError {
  error: string;
}
