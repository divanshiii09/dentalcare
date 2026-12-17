/**
 * The appointment desk (/desk/): one page, five views switched by the URL hash
 * (#today, #requests, #week, #add, #find). The static shell is in src/pages/desk/index.astro;
 * this script fills the lists and handles every action. No framework.
 *
 * Privacy: shows only name, mobile, the booking form's concern category, times and a short admin
 * note. WhatsApp texts never mention the concern (see ./messages.ts).
 */
import { cleanName, concernKeys, concernLabels, normalizeIndianMobile, type Concern } from '../../booking';
import { signOut } from '../auth';
import { medicalAlerts, treatmentIds, type MedicalAlert, type NewPatient, type Patient, type PatientRecord, type TreatmentCourse, type TreatmentId } from '../records';
import type { AppointmentSource, AppointmentStatus } from '../types';
import { connect, DemoClient, DeskHttpError, type Appt as Appointment, type ApptPatch as AppointmentPatch, type DeskClient, type NewAppt as NewAppointment } from './data';
import { icon, type IconName } from './icons';
import { messages, msgLangLabel, msgLangs, waTo, type MsgLang } from './messages';
import * as t from './time';

type View = 'today' | 'requests' | 'week' | 'add' | 'patients' | 'patient';
type Ctx = 'today' | 'requests' | 'reminders' | 'find' | 'dialog' | 'patient';
const VIEWS: View[] = ['today', 'requests', 'week', 'add', 'patients', 'patient'];
const TITLES: Record<View, string> = { today: 'Today', requests: 'Requests', week: 'Week', add: 'Add booking', patients: 'Patients', patient: 'Patient' };

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel)!;
const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ESC[c]);

// ---------------------------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------------------------
let client: DeskClient;
const appts = new Map<string, Appointment>();
let weekStart = t.mondayOf(t.todayYmd());
const loadedWeeks = new Set<string>();
let found: Appointment[] | null = null;
let foundQuery = '';
/** The open time picker on a row (Set time / Reschedule) or a course card (Book next sitting; id = course id). */
let picker: { id: string; ctx: Ctx; mode: 'confirm' | 'reschedule' | 'sitting'; day: string; time: string | null; lang: MsgLang } | null = null;
// Patient records (src/lib/desk/records.ts)
const patients = new Map<string, Patient>();
const courses = new Map<string, TreatmentCourse>();
const records = new Map<string, PatientRecord>();
let patientResults: Patient[] | null = null;
/** "Link to patient" panel on a request: patients with the same phone. */
let linker: { id: string; matches: Patient[] } | null = null;
/** New patient form: the request it will be linked to, if it came from "Link to patient". */
let newPatientFor: string | null = null;
/** The Add booking form's picker; day '' = no time yet. */
const addPick = { day: '', time: null as string | null };
let dialogId: string | null = null;
let undoFn: (() => Promise<void>) | null = null;

/** The patient's language for WhatsApp messages (`Appointment.lang`; not known → English). */
const langOf = (a: Pick<Appointment, 'lang'>): MsgLang => (a.lang === 'hi' ? 'hi' : 'en');
/** The given language first, then the other one. */
const langOrder = (first: MsgLang): MsgLang[] => [first, ...msgLangs.filter((l) => l !== first)];
let toastAt = 0;

// ---------------------------------------------------------------------------------------------
// Labels and small pieces of markup
// ---------------------------------------------------------------------------------------------
const STATUS: Record<AppointmentStatus, { label: string; cls: string }> = {
  requested: { label: 'New request', cls: 'border-brand bg-brand-tint text-brand-hover' },
  confirmed: { label: 'Booked', cls: 'border-line-strong bg-white text-ink' },
  arrived: { label: 'Arrived', cls: 'border-brand bg-brand-tint text-brand-hover' },
  done: { label: 'Done', cls: 'border-success bg-success-tint text-success' },
  no_show: { label: 'No-show', cls: 'border-line-strong bg-mist text-copy' },
  cancelled: { label: 'Cancelled', cls: 'border-line-strong bg-mist text-copy' },
};
const SOURCE: Record<AppointmentSource, string> = { website: 'Website', phone: 'Phone call', whatsapp: 'WhatsApp', walk_in: 'Walk-in' };
const PREF_TIME: Record<string, string> = { any: 'Any time', morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening' };
/** Name, short label for chips, usual number of sittings (a starting point; staff change it). */
const TREATMENT: Record<TreatmentId, [string, string, number]> = {
  'checkup-cleaning': ['Check-up & cleaning', 'Cleaning', 1],
  fillings: ['Filling', 'Filling', 1],
  'root-canal-treatment': ['Root canal', 'RCT', 3],
  'extraction-wisdom-teeth': ['Extraction', 'Extraction', 1],
  'dental-implants': ['Implant', 'Implant', 4],
  'crowns-bridges': ['Crown or bridge', 'Crown', 2],
  dentures: ['Dentures', 'Dentures', 4],
  'braces-aligners': ['Braces or aligners', 'Braces', 12],
  'gum-treatment': ['Gum treatment', 'Gums', 2],
  'childrens-dentistry': ["Children's dentistry", 'Child', 1],
  'teeth-whitening': ['Whitening', 'Whitening', 1],
};
const ALERT: Record<MedicalAlert, string> = {
  diabetes: 'Diabetes',
  blood_thinners: 'Blood thinners',
  heart_condition: 'Heart condition',
  high_blood_pressure: 'High blood pressure',
  pregnancy: 'Pregnant',
  allergy_local_anaesthetic: 'Allergy: local anaesthetic',
  allergy_penicillin: 'Allergy: penicillin',
};
const SEX: Record<string, string> = { female: 'Female', male: 'Male', other: 'Other' };
const concernLabel = (c: string | null) => (c && (concernKeys as readonly string[]).includes(c) ? concernLabels.en[c as Concern] : null);

const BTN =
  'inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-2 text-btn font-semibold no-underline transition-colors duration-150 ease-out disabled:cursor-not-allowed disabled:opacity-60';
const PRI = `${BTN} border-brand bg-brand text-white hover:border-brand-hover hover:bg-brand-hover hover:text-white`;
const OUT = `${BTN} border-brand bg-white text-brand hover:bg-brand-tint hover:text-brand-hover`;
const ITEM =
  'flex min-h-12 w-full cursor-pointer items-center gap-2 rounded-lg px-3 text-left text-btn font-semibold text-ink no-underline hover:bg-mist hover:text-ink';

const badge = (label: string, cls: string) =>
  `<span class="inline-flex items-center rounded-lg border px-2 text-sm py-0.5 font-semibold ${cls}">${esc(label)}</span>`;
const statusBadge = (s: AppointmentStatus) => badge(STATUS[s].label, STATUS[s].cls);
/** Shown only for Hindi: English is the default. */
const langBadge = (a: Pick<Appointment, 'lang'>) =>
  langOf(a) === 'hi'
    ? `<span class="inline-flex items-center gap-1 rounded-lg border border-line-strong bg-white px-2 py-0.5 text-sm font-semibold text-ink">${icon('message', 16)}<span lang="hi">हिंदी</span></span>`
    : '';
/** Safety alerts: the only red on the desk besides errors. */
const alertChips = (p: Pick<Patient, 'alerts'>) =>
  p.alerts.map((x) => `<span class="inline-flex items-center gap-1 rounded-lg border border-emergency bg-emergency-tint px-2 py-0.5 text-sm font-semibold text-emergency">${icon('alert', 16)}${esc(ALERT[x] ?? x)}</span>`).join('');
/** "RCT 2/3" on a visit that is a sitting of a course. */
const courseChip = (a: Appointment) => {
  const c = a.courseId ? courses.get(a.courseId) : undefined;
  return c ? badge(`${TREATMENT[c.treatment]?.[1] ?? c.treatment} ${a.sittingNo ?? '?'}/${c.sittingsPlanned}`, 'border-brand bg-white text-brand-hover') : '';
};
const ageOf = (p: Pick<Patient, 'birthYear'>) => (p.birthYear ? Number(t.todayYmd().slice(0, 4)) - p.birthYear : null);
const activeCourse = (patientId: string) =>
  [...courses.values()].find((c) => c.patientId === patientId && (c.status === 'in_progress' || c.status === 'planned'));
const courseLabel = (c: TreatmentCourse) => `${TREATMENT[c.treatment]?.[0] ?? c.treatment} ${c.sittingsDone}/${c.sittingsPlanned}`;
const concernBadge = (c: string | null) => {
  const l = concernLabel(c);
  return l ? badge(l, 'border-line bg-mist text-ink') : '';
};

const button = (act: string, a: Appointment | null, label: string, cls = PRI, ic?: IconName, extra = '') =>
  `<button type="button" class="${cls}" data-act="${act}"${a ? ` data-id="${esc(a.id)}"` : ''}${
    a && act !== 'pick-save' ? ` aria-label="${esc(`${label}: ${a.name}`)}"` : ''
  } ${extra}>${ic ? icon(ic) : ''}${esc(label)}</button>`;
const callLink = (a: Appointment, cls = OUT) =>
  `<a class="${cls}" href="tel:${esc(a.phone)}" aria-label="${esc(`Call ${a.name}`)}">${icon('phone')}Call</a>`;

/** "More" menu: a native disclosure, closed by default. In the dialog everything is shown flat. */
function more(a: Appointment, ctx: Ctx, items: string[]): string {
  if (!items.length) return '';
  if (ctx === 'dialog') return items.join('');
  return `<details class="relative" data-more><summary class="${OUT} list-none [&::-webkit-details-marker]:hidden" aria-label="${esc(
    `More for ${a.name}`,
  )}">More${icon('chevronDown', 18)}</summary><div class="absolute right-0 z-20 mt-1 flex w-56 flex-col rounded-lg border border-line-strong bg-white p-1">${items.join('')}</div></details>`;
}
const item = (act: string, a: Appointment, label: string, ctx: Ctx) =>
  ctx === 'dialog' ? button(act, a, label, OUT) : `<button type="button" class="${ITEM}" data-act="${act}" data-id="${esc(a.id)}">${esc(label)}</button>`;
const callItem = (a: Appointment, ctx: Ctx) =>
  ctx === 'dialog' ? callLink(a) : `<a class="${ITEM}" href="tel:${esc(a.phone)}">${icon('phone')}Call</a>`;
/** WhatsApp reminders for this patient: off records a STOP, on records consent given at the desk. */
/** True when the patient said STOP (`remindersStoppedAt`): no reminders at all, not even the 24-hour one. */
const stopped = (a: Pick<Appointment, 'remindersStoppedAt'>) => Boolean(a.remindersStoppedAt);
const remindersItem = (a: Appointment, ctx: Ctx) =>
  stopped(a) ? item('reminders-on', a, 'Turn reminders on', ctx) : item('reminders-off', a, 'Turn reminders off', ctx);
const remindersOffBadge = (a: Pick<Appointment, 'remindersStoppedAt'>) => (stopped(a) ? badge('Reminders off', 'border-line-strong bg-mist text-copy') : '');

// ---------------------------------------------------------------------------------------------
// Appointment helpers
// ---------------------------------------------------------------------------------------------
const all = () => [...appts.values()];
const ymdOf = (a: Appointment) => (a.start ? t.partsOf(a.start).ymd : null);
const byStart = (a: Appointment, b: Appointment) => Date.parse(a.start!) - Date.parse(b.start!);
const onDay = (ymd: string) => all().filter((a) => a.start && ymdOf(a) === ymd).sort(byStart);
const BUSY: AppointmentStatus[] = ['confirmed', 'arrived', 'done'];

/** True when a booked appointment overlaps the 30-minute slot. */
function isTaken(ymd: string, hhmm: string, exceptId?: string): boolean {
  const s = t.toMin(hhmm);
  return onDay(ymd).some((a) => {
    if (a.id === exceptId || !BUSY.includes(a.status)) return false;
    const m = t.toMin(t.partsOf(a.start!).hhmm);
    return m < s + t.SLOT_MIN && s < m + (a.durationMin || t.SLOT_MIN);
  });
}

/** Slots still ahead (today: after now), grouped by shift. */
function slotGroups(ymd: string): { label: string; slots: string[] }[] {
  const nowMin = ymd === t.todayYmd() ? t.toMin(t.nowHhmm()) : -1;
  const all = t.slotsFor(ymd).filter((s) => t.toMin(s) > nowMin);
  const groups = [
    { label: 'Morning', slots: all.filter((s) => t.toMin(s) < 14 * 60) },
    { label: 'Evening', slots: all.filter((s) => t.toMin(s) >= 14 * 60) },
  ];
  return groups.filter((g) => g.slots.length);
}

const slotsLeft = (ymd: string) => slotGroups(ymd).flatMap((g) => g.slots).filter((s) => !isTaken(ymd, s)).length;

function preferred(a: Appointment): string {
  const day = !a.preferredDay ? 'Any day' : a.preferredDay === 'earliest' ? 'Earliest' : t.relDay(a.preferredDay);
  return `${day} · ${PREF_TIME[a.preferredTime ?? 'any'] ?? 'Any time'}`;
}

// ---------------------------------------------------------------------------------------------
// Time picker (rows and the Add booking form)
// ---------------------------------------------------------------------------------------------
function dayChip(name: string, value: string, checked: boolean, title: string, sub: string) {
  return `<label class="chip"><input type="radio" name="${name}" value="${value}"${checked ? ' checked' : ''}><span class="w-full flex-col gap-0 px-1 text-sm">${esc(title)}${
    sub ? `<small>${esc(sub)}</small>` : ''
  }</span></label>`;
}

function pickerFields(name: string, day: string, time: string | null, exceptId: string | undefined, allowNone: boolean): string {
  const days = t.nextClinicDays(7);
  const dayChips = [
    allowNone ? dayChip(`${name}-day`, '', day === '', 'No time', 'yet') : '',
    ...days.map((d) => {
      const rel = t.relDay(d);
      const [wd, dd, mon] = t.fmtDay(d).split(' ');
      return dayChip(`${name}-day`, d, d === day, rel === 'Today' || rel === 'Tomorrow' ? rel : wd, `${dd} ${mon}`);
    }),
  ].join('');
  let times = '';
  if (day) {
    const groups = slotGroups(day);
    times = groups.length
      ? groups
          .map(
            (g) =>
              `<p class="mt-3 text-sm font-semibold text-copy">${g.label}</p><div class="mt-1 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">${g.slots
                .map((s) => {
                  const taken = isTaken(day, s, exceptId);
                  return `<label class="chip"><input type="radio" name="${name}-time" value="${s}"${s === time ? ' checked' : ''}${
                    taken ? ' disabled' : ''
                  }><span class="w-full flex-col gap-0 whitespace-nowrap px-1">${t.fmtTime(s)}${taken ? '<small>Taken</small>' : ''}</span></label>`;
                })
                .join('')}</div>`,
          )
          .join('')
      : '<p class="mt-2 text-sm text-copy">No times left on this day.</p>';
  }
  return `<fieldset><legend class="font-semibold text-ink">Day</legend><div class="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-8">${dayChips}</div></fieldset>${
    day
      ? `<fieldset class="mt-4"><legend class="font-semibold text-ink">Time · ${esc(t.fmtDay(day))}</legend>${times}</fieldset>`
      : allowNone
        ? '<p class="mt-3 text-sm text-copy">Without a time it waits in Requests.</p>'
        : ''
  }`;
}

/** "WhatsApp in: English | हिंदी" for one patient (preselected from their language). */
function langSwitch(name: string, current: MsgLang): string {
  return `<div class="flex flex-wrap items-center gap-2" role="radiogroup" aria-labelledby="${name}-label" data-lang-switch><span id="${name}-label" class="basis-full font-semibold text-ink">WhatsApp in</span>${msgLangs
    .map(
      (l) =>
        `<label class="chip"><input type="radio" name="${name}" value="${l}"${l === current ? ' checked' : ''}><span class="min-w-28"${
          l === 'hi' ? ' lang="hi"' : ''
        }>${msgLangLabel[l]}</span></label>`,
    )
    .join('')}</div>`;
}

function rowPicker(a: Appointment): string {
  const p = picker!;
  const label = p.time ? `${p.mode === 'confirm' ? 'Confirm' : 'Move to'} ${t.fmtDay(p.day)}, ${t.fmtTime(p.time)}` : 'Pick a time';
  return `<div class="mt-4 w-full rounded-lg border border-line bg-mist p-3 sm:p-4" data-picker>${pickerFields(
    'pk',
    p.day,
    p.time,
    a.id,
    false,
  )}<div class="mt-4">${langSwitch('pk-lang', p.lang)}</div><div class="mt-3 flex flex-wrap gap-2">${button('pick-save', a, label, PRI, 'message', p.time ? '' : 'disabled')}${button(
    'pick-close',
    null,
    'Close',
    OUT,
  )}</div><p class="mt-2 text-sm text-copy">Saves the time and opens WhatsApp with the message.</p></div>`;
}

function sittingPicker(c: TreatmentCourse): string {
  const p = picker!;
  const no = Math.min(c.sittingsDone + 1, c.sittingsPlanned);
  const label = p.time ? `Book ${t.fmtDay(p.day)}, ${t.fmtTime(p.time)}` : 'Pick a time';
  return `<div class="mt-4 w-full rounded-lg border border-line bg-mist p-3 sm:p-4" data-picker><p class="mb-3 font-semibold text-ink">Sitting ${no} of ${c.sittingsPlanned}</p>${pickerFields('pk', p.day, p.time, undefined, false)}<div class="mt-4">${langSwitch(
    'pk-lang',
    p.lang,
  )}</div><div class="mt-3 flex flex-wrap gap-2"><button type="button" class="${PRI}" data-act="pick-save" data-course="${esc(c.id)}"${p.time ? '' : ' disabled'}>${icon('calendar')}${esc(label)}</button>${button('pick-close', null, 'Close', OUT)}</div></div>`;
}

function defaultDay(a: Appointment): string {
  const days = t.nextClinicDays(7);
  const want = a.start ? ymdOf(a)! : a.preferredDay && a.preferredDay !== 'earliest' ? a.preferredDay : '';
  return days.includes(want) ? want : days[0];
}

// ---------------------------------------------------------------------------------------------
// Rows
// ---------------------------------------------------------------------------------------------
function actions(a: Appointment, ctx: Ctx): string[] {
  if (ctx === 'reminders') {
    // No reminder for a patient whose reminders are off (STOP, or never agreed): staff can turn them on.
    if (stopped(a)) return [callLink(a), more(a, ctx, [remindersItem(a, ctx)])];
    return [
      a.reminderSentAt ? button('remind', a, 'Send again', OUT, 'message') : button('remind', a, 'Send reminder', PRI, 'message'),
      more(a, ctx, [callItem(a, ctx), remindersItem(a, ctx)]),
    ];
  }
  const today = t.todayYmd();
  const day = ymdOf(a);
  switch (a.status) {
    case 'requested':
      return [button('set-time', a, 'Set time', PRI, 'calendar'), callLink(a), more(a, ctx, [item('cancel', a, 'Cancel request', ctx), remindersItem(a, ctx)])];
    case 'confirmed':
      if (day && day <= today)
        return [
          button('arrived', a, 'Arrived', PRI, 'check'),
          // Reminders for a visit that is today are moot: the switch is only in the dialog here.
          more(a, ctx, [
            callItem(a, ctx),
            item('no-show', a, 'No-show', ctx),
            item('reschedule', a, 'Reschedule', ctx),
            item('cancel', a, 'Cancel', ctx),
            ctx === 'dialog' ? remindersItem(a, ctx) : '',
          ]),
        ];
      return [
        callLink(a),
        more(a, ctx, [
          item('resend', a, 'Send confirmation again', ctx),
          item('reschedule', a, 'Reschedule', ctx),
          item('cancel', a, 'Cancel', ctx),
          remindersItem(a, ctx),
        ]),
      ];
    case 'arrived':
      return [button('done', a, 'Done', PRI, 'check'), callLink(a), ...(ctx === 'dialog' ? [remindersItem(a, ctx)] : [])];
    default:
      return ctx === 'dialog' ? [callLink(a), remindersItem(a, ctx)] : [];
  }
}

function row(a: Appointment, ctx: Ctx): string {
  const p = a.start ? t.partsOf(a.start) : null;
  const timeCol =
    (ctx === 'today' || ctx === 'reminders') && p
      ? `<p class="w-16 shrink-0 text-h3 font-bold [line-height:1.2] text-ink sm:w-20">${t.fmtTime(p.hhmm).replace(' ', '<span class="block text-sm font-semibold text-muted">')}</span></p>`
      : '';
  const lines: string[] = [];
  if (ctx === 'requests') {
    lines.push(`<p class="text-sm text-ink"><span class="font-semibold">Asked for:</span> ${esc(preferred(a))}</p>`);
    lines.push(`<p class="text-sm text-copy">Came in ${esc(t.ago(a.createdAt))} · ${SOURCE[a.source]}</p>`);
  } else if (ctx === 'find' || ctx === 'dialog') {
    lines.push(
      `<p class="font-semibold text-ink">${p ? `${esc(t.fmtDay(p.ymd))} · ${t.fmtTime(p.hhmm)}` : 'No time yet'} <span class="font-normal text-copy">· ${SOURCE[a.source]}</span></p>`,
    );
  } else {
    lines.push(`<p class="text-sm text-copy">${esc(t.fmtPhone(a.phone))} · ${SOURCE[a.source]}</p>`);
  }
  if (a.note) lines.push(`<p class="text-sm text-copy">Note: ${esc(a.note)}</p>`);
  if (ctx === 'dialog' && a.patientId) lines.push(`<p><a href="#patient/${esc(a.patientId)}" class="inline-flex min-h-12 items-center font-semibold text-brand">Open patient record</a></p>`);
  if ((ctx === 'requests' || ctx === 'dialog') && !a.patientId && (a.status === 'requested' || a.status === 'confirmed'))
    lines.push(
      `<p><button type="button" class="inline-flex min-h-12 cursor-pointer items-center gap-1 font-semibold text-brand underline" data-act="link" data-id="${esc(a.id)}">${icon('user', 20)}Link to patient</button></p>`,
    );
  const sent =
    ctx === 'reminders' && !stopped(a) && a.reminderSentAt
      ? badge(`Sent ${t.fmtTime(t.partsOf(a.reminderSentAt).hhmm)}`, 'border-success bg-success-tint text-success')
      : '';
  const badges = [
    ctx === 'requests' || ctx === 'reminders' ? '' : statusBadge(a.status),
    sent,
    ctx === 'reminders' || ctx === 'dialog' ? remindersOffBadge(a) : '',
    courseChip(a),
    a.courseId ? '' : concernBadge(a.concern),
    langBadge(a),
  ].join('');
  const showName = ctx !== 'find' && ctx !== 'dialog';
  if (ctx === 'dialog') lines.unshift(`<p class="text-copy">${esc(t.fmtPhone(a.phone))}</p>`);
  const acts = actions(a, ctx).filter(Boolean);
  // Phone: one or two buttons share a line (the first one widest); with three, the first gets its own line.
  const actsCls =
    ctx === 'dialog'
      ? 'grid w-full grid-cols-2 gap-2 [&>*]:w-full'
      : acts.length >= 3
        ? 'flex w-full flex-wrap gap-2 sm:w-auto [&>*:first-child]:basis-full [&>*:not(:first-child)]:flex-1 [&_summary]:w-full sm:[&>*:first-child]:basis-auto sm:[&>*:not(:first-child)]:flex-none'
        : 'flex w-full flex-wrap justify-end gap-2 sm:w-auto [&>button:first-child]:flex-1 sm:[&>button:first-child]:flex-none';
  const muted = a.status === 'no_show' || a.status === 'cancelled' || (a.status === 'done' && ctx === 'today');
  return `<li class="rounded-lg border ${a.status === 'arrived' && ctx === 'today' ? 'border-brand' : 'border-line'} ${muted ? 'bg-mist' : 'bg-white'} p-3 sm:p-4" data-row data-ctx="${ctx}">
  <div class="flex flex-wrap items-start gap-x-4 gap-y-3">
    ${timeCol}
    <div class="min-w-0 flex-1 basis-40">
      ${
        showName
          ? `<p class="text-h3 font-semibold text-ink">${
              a.patientId ? `<a href="#patient/${esc(a.patientId)}" class="text-ink underline decoration-line-strong underline-offset-4 hover:text-brand">${esc(a.name)}</a>` : esc(a.name)
            }</p>`
          : ''
      }
      ${ctx === 'requests' ? `<p class="text-copy">${esc(t.fmtPhone(a.phone))}</p>` : ''}
      ${badges ? `<div class="mt-1 flex flex-wrap gap-2">${badges}</div>` : ''}
      <div class="mt-1 space-y-0.5">${lines.join('')}</div>
    </div>
    ${acts.length ? `<div class="${actsCls}">${acts.join('')}</div>` : ''}
  </div>
  ${picker && picker.id === a.id && picker.ctx === ctx ? rowPicker(a) : ''}
  ${linker && linker.id === a.id && (ctx === 'requests' || ctx === 'dialog') ? linkPanel(a) : ''}
</li>`;
}

/** Under a request: same-phone patients to link, or a new patient from the request. */
function linkPanel(a: Appointment): string {
  const ms = linker!.matches;
  return `<div class="mt-4 w-full rounded-lg border border-line bg-mist p-3 sm:p-4" data-link-panel>
  <p class="font-semibold text-ink">${ms.length ? `Same phone (${esc(t.fmtPhone(a.phone))})` : `No patient with ${esc(t.fmtPhone(a.phone))} yet.`}</p>
  <div class="mt-2 flex flex-wrap gap-2">${ms
    .map((p) => {
      const age = ageOf(p);
      return `<button type="button" class="${OUT}" data-act="link-to" data-id="${esc(a.id)}" data-patient="${esc(p.id)}">${icon('user')}${esc(p.name)}${age ? ` · ${age} yrs` : ''}</button>`;
    })
    .join('')}<button type="button" class="${ms.length ? OUT : PRI}" data-act="link-new" data-id="${esc(a.id)}">${icon('plus')}New patient: ${esc(a.name)}</button>${button('link-close', null, 'Close', OUT)}</div>
</div>`;
}

const empty = (ic: IconName, text: string) =>
  `<div class="flex items-center gap-3 rounded-lg border border-line bg-mist p-4 text-copy"><span class="text-brand">${icon(ic, 24)}</span><p>${esc(text)}</p></div>`;

const countChip = (n: number | string, label: string) =>
  `<li class="rounded-lg border border-line bg-mist px-3 py-2"><span class="block text-h3 font-bold [line-height:1.2] text-ink sm:inline">${n}</span> <span class="text-sm text-copy sm:text-base">${esc(label)}</span></li>`;

// ---------------------------------------------------------------------------------------------
// Views
// ---------------------------------------------------------------------------------------------
function renderNav() {
  const n = all().filter((a) => a.status === 'requested').length;
  for (const el of document.querySelectorAll<HTMLElement>('[data-request-count]')) {
    el.textContent = String(n);
    el.hidden = n === 0;
  }
}

function renderToday() {
  const today = t.todayYmd();
  const closed = !t.isClinicDay(today);
  $('[data-today-date]').textContent = `${t.fmtDay(today)}${closed ? ' · Clinic closed' : ''}`;
  const list = onDay(today).filter((a) => a.status !== 'cancelled');
  const count = (s: AppointmentStatus) => list.filter((a) => a.status === s).length;
  const left = closed ? 0 : slotsLeft(today);
  $('[data-today-counts]').innerHTML = [
    countChip(list.length, 'booked'),
    countChip(count('arrived'), 'arrived'),
    countChip(count('done'), 'done'),
    countChip(left, left === 1 ? 'slot left' : 'slots left'),
  ].join('');
  const now = Date.now();
  let nowShown = false;
  const items: string[] = [];
  for (const a of list) {
    if (!nowShown && Date.parse(a.start!) > now) {
      items.push(nowLine());
      nowShown = true;
    }
    items.push(row(a, 'today'));
  }
  if (!nowShown && list.length && !closed) items.push(nowLine());
  $('[data-today-list]').innerHTML = list.length ? `<ol class="space-y-3">${items.join('')}</ol>` : empty('calendar', closed ? 'The clinic is closed today.' : 'No appointments today yet.');

  // Reminders: the next clinic day after today.
  const rday = t.nextClinicDays(8).find((d) => d > today) ?? t.addDays(today, 1);
  const rlist = onDay(rday).filter((a) => a.status === 'confirmed');
  const toSend = rlist.filter((a) => !stopped(a) && !a.reminderSentAt).length;
  $('[data-reminders-title]').textContent = rday === t.addDays(today, 1) ? "Tomorrow's reminders" : `Reminders · ${t.fmtDay(rday)}`;
  $('[data-reminders-count]').innerHTML = rlist.length ? badge(`${toSend} to send`, toSend ? 'border-brand bg-brand-tint text-brand-hover' : 'border-success bg-success-tint text-success') : '';
  $('[data-reminders-list]').innerHTML = rlist.length
    ? `<ul class="space-y-3">${rlist.map((a) => row(a, 'reminders')).join('')}</ul>`
    : empty('bell', `No booked appointments on ${t.fmtDay(rday)}.`);
}

function nowLine() {
  return `<li class="flex items-center gap-3 text-sm font-semibold text-brand"><span class="h-0.5 flex-1 bg-brand"></span>Now · ${t.fmtTime(t.nowHhmm())}<span class="h-0.5 flex-1 bg-brand"></span></li>`;
}

function renderRequests() {
  const list = all()
    .filter((a) => a.status === 'requested')
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  $('[data-requests-count]').innerHTML = list.length ? badge(`${list.length} waiting`, 'border-brand bg-brand-tint text-brand-hover') : '';
  $('[data-requests-list]').innerHTML = list.length
    ? `<ul class="space-y-3">${list.map((a) => row(a, 'requests')).join('')}</ul>`
    : empty('inbox', 'No new requests. Website requests show up here.');
}

function renderWeek() {
  const today = t.todayYmd();
  const days = [0, 1, 2, 3, 4, 5].map((i) => t.addDays(weekStart, i));
  $('[data-week-range]').textContent = `${t.fmtDay(days[0])} – ${t.fmtDay(days[5])}`;
  const thisWeek = weekStart === t.mondayOf(today);
  $<HTMLButtonElement>('[data-act="week-this"]').hidden = thisWeek;
  if (!loadedWeeks.has(weekStart)) {
    $('[data-week-grid]').innerHTML = '<p class="text-copy">Loading…</p>';
    const ws = weekStart;
    loadRange(ws, t.addDays(ws, 6))
      .then(() => {
        loadedWeeks.add(ws);
        if (ws === weekStart) renderWeek();
      })
      .catch(fail);
    return;
  }
  $('[data-week-grid]').innerHTML = days
    .map((d) => {
      const list = onDay(d).filter((a) => a.status !== 'cancelled');
      const isToday = d === today;
      const closed = !t.isClinicDay(d);
      const head = `<h2 class="text-base font-semibold ${isToday ? 'text-brand-hover' : 'text-ink'}" id="wk-${d}">${esc(
        isToday ? `Today · ${t.fmtDay(d)}` : t.fmtDay(d),
      )}<span class="block text-sm font-normal text-copy">${closed ? 'Closed' : `${list.length} booked`}</span></h2>`;
      const body = list.length
        ? `<ul class="mt-2 space-y-2">${list
            .map((a) => {
              const p = t.partsOf(a.start!);
              const tone = a.status === 'done' ? 'bg-success-tint' : a.status === 'arrived' ? 'bg-brand-tint' : a.status === 'no_show' ? 'bg-mist' : 'bg-white';
              return `<li><button type="button" class="flex min-h-12 w-full cursor-pointer flex-col items-start rounded-lg border border-line-strong ${tone} px-3 py-1.5 text-left hover:border-brand" data-act="open" data-id="${esc(
                a.id,
              )}"><span class="text-sm font-semibold text-ink">${t.fmtTime(p.hhmm)}${a.status === 'confirmed' ? '' : ` · ${STATUS[a.status].label}`}</span><span class="w-full truncate text-sm text-copy">${esc(a.name)}</span></button></li>`;
            })
            .join('')}</ul>`
        : `<p class="mt-2 text-sm text-copy">${closed ? '' : 'Nothing booked'}</p>`;
      return `<section class="rounded-lg border ${isToday ? 'border-brand' : 'border-line'} bg-white p-3" aria-labelledby="wk-${d}">${head}${body}</section>`;
    })
    .join('');
}

function patientCard(p: Patient): string {
  const age = ageOf(p);
  const c = activeCourse(p.id);
  return `<li><a href="#patient/${esc(p.id)}" class="block rounded-lg border border-line bg-white p-3 text-copy no-underline hover:border-brand sm:p-4">
  <span class="flex flex-wrap items-baseline justify-between gap-x-3"><span class="text-h3 font-semibold text-ink">${esc(p.name)}</span><span>${esc(t.fmtPhone(p.phone))}${age ? ` · ${age} yrs` : ''}</span></span>
  ${c || p.alerts.length ? `<span class="mt-2 flex flex-wrap gap-2">${c ? badge(courseLabel(c), 'border-brand bg-brand-tint text-brand-hover') : ''}${alertChips(p)}</span>` : ''}
</a></li>`;
}

function renderPatients() {
  const out = $('[data-patient-results]');
  let list = patientResults;
  if (!list) {
    // Before a search: today's patients with a record.
    const ids = [...new Set(onDay(t.todayYmd()).map((a) => a.patientId).filter((x): x is string => !!x))];
    list = ids.map((id) => patients.get(id)).filter((p): p is Patient => !!p);
  }
  $('[data-patients-title]').textContent = patientResults ? `Results for "${foundQuery}"` : "Today's patients";
  out.innerHTML = list.length
    ? `<ul class="space-y-3">${list.map(patientCard).join('')}</ul>`
    : empty('user', patientResults ? `No one found for "${foundQuery}". Check the number, try part of the name, or add a new patient.` : 'No patients with a record today yet.');
}

/** Fields shared by New patient and Edit details. `prefix` keeps ids unique. */
function patientFields(prefix: string, p: Partial<Patient>): string {
  const L = 'block font-semibold text-ink';
  const C = 'mt-2 block min-h-12 w-full rounded-lg border border-line-strong bg-white px-4 text-base text-ink aria-[invalid=true]:border-2 aria-[invalid=true]:border-emergency';
  const E = 'mt-2 text-sm font-semibold text-emergency';
  const opt = '<span class="ml-2 text-sm font-normal text-muted">(Optional)</span>';
  const chips = (name: string, items: [string, string][], current: string | null | undefined, type = 'radio') =>
    items
      .map(
        ([v, l]) =>
          `<label class="chip"><input type="${type}" name="${name}" value="${v}"${current === v ? ' checked' : ''}><span class="w-full"${v === 'hi' ? ' lang="hi"' : ''}>${esc(l)}</span></label>`,
      )
      .join('');
  const alerts = medicalAlerts
    .map(
      (x) =>
        `<label class="chip"><input type="checkbox" name="alerts" value="${x}"${p.alerts?.includes(x) ? ' checked' : ''}><span class="w-full">${esc(ALERT[x])}</span></label>`,
    )
    .join('');
  return `<div class="space-y-5">
  <div><label for="${prefix}-name" class="${L}">Name</label><input id="${prefix}-name" name="name" type="text" autocomplete="off" maxlength="100" value="${esc(p.name ?? '')}" data-field="name" aria-describedby="${prefix}-name-error" class="${C}"><p id="${prefix}-name-error" data-error-for="name" class="${E}" hidden></p></div>
  <div><label for="${prefix}-phone" class="${L}">Mobile</label><div class="mt-2 flex items-stretch"><span class="inline-flex items-center rounded-l-lg border border-r-0 border-line-strong bg-mist px-3 text-ink">+91</span><input id="${prefix}-phone" name="phone" type="tel" inputmode="tel" autocomplete="off" value="${esc(p.phone ? t.fmtPhone(p.phone).replace(/^\+91 /, '') : '')}" data-field="phone" aria-describedby="${prefix}-phone-error" class="${C} mt-0 rounded-l-none"></div><p id="${prefix}-phone-error" data-error-for="phone" class="${E}" hidden></p></div>
  <div class="grid gap-5 sm:grid-cols-2">
    <div><label for="${prefix}-birth" class="${L}">Birth year${opt}</label><input id="${prefix}-birth" name="birthYear" type="text" inputmode="numeric" maxlength="4" autocomplete="off" value="${p.birthYear ?? ''}" data-field="birthYear" aria-describedby="${prefix}-birth-error" class="${C}"><p id="${prefix}-birth-error" data-error-for="birthYear" class="${E}" hidden></p></div>
    <fieldset><legend class="${L}">Sex${opt}</legend><div class="mt-2 grid grid-cols-3 gap-2">${chips('sex', Object.entries(SEX), p.sex)}</div></fieldset>
  </div>
  <fieldset><legend class="${L}">WhatsApp language</legend><div class="mt-2 grid max-w-xs grid-cols-2 gap-2">${chips('lang', [['en', 'English'], ['hi', 'हिंदी']], p.lang === 'hi' ? 'hi' : 'en')}</div></fieldset>
  <fieldset><legend class="${L}">Medical alerts${opt}</legend><p class="text-sm text-copy">Only what the dentist must know first.</p><div class="mt-2 flex flex-wrap gap-2">${alerts}</div></fieldset>
  <label class="flex cursor-pointer items-start gap-3 text-ink"><input type="checkbox" name="reminders" value="yes"${p.remindersOptIn ? ' checked' : ''} class="mt-0.5 size-6 shrink-0 cursor-pointer accent-brand"><span>Patient wants check-up reminders on WhatsApp${opt}</span></label>
</div>`;
}

function newPatientForm(prefill: Partial<Patient>): string {
  return `<form data-patient-form="new" novalidate>
  <h2 class="text-h3">New patient</h2>
  <div class="mt-4">${patientFields('np', prefill)}</div>
  <div class="mt-5"><label class="flex cursor-pointer items-start gap-3 font-semibold text-ink"><input type="checkbox" name="consent" value="yes" data-field="consent" aria-describedby="np-consent-error" class="mt-0.5 size-6 shrink-0 cursor-pointer accent-brand"><span>Patient agreed to us keeping their record</span></label><p id="np-consent-error" data-error-for="consent" class="mt-2 text-sm font-semibold text-emergency" hidden></p></div>
  <div class="mt-5 flex flex-wrap gap-2"><button type="submit" class="${PRI}">${icon('check')}Save patient</button>${button('new-patient-close', null, 'Close', OUT)}</div>
</form>`;
}

function courseCard(c: TreatmentCourse, p: Patient, visits: Appointment[]): string {
  const [name] = TREATMENT[c.treatment] ?? [c.treatment];
  const done = c.status === 'completed';
  const next = visits
    .filter((a) => a.courseId === c.id && (a.status === 'confirmed' || a.status === 'arrived') && a.start)
    .sort(byStart)[0];
  const dots = Array.from({ length: c.sittingsPlanned }, (_, i) =>
    `<span class="size-3 rounded-full border-2 ${i < c.sittingsDone ? 'border-brand bg-brand' : 'border-line-strong bg-white'}"></span>`,
  ).join('');
  const sittingNo = Math.min(c.sittingsDone + 1, c.sittingsPlanned);
  return `<li class="rounded-lg border ${done ? 'border-line bg-mist' : 'border-brand bg-white'} p-3 sm:p-4" data-row data-ctx="patient">
  <div class="flex flex-wrap items-start gap-x-4 gap-y-3">
    <span class="mt-1 text-brand">${icon('tooth', 28)}</span>
    <div class="min-w-0 flex-1 basis-48">
      <p class="text-h3 font-semibold text-ink">${esc(name)}${c.area ? ` <span class="font-normal text-copy">· ${/^\d+$/.test(c.area) ? 'Tooth ' : ''}${esc(c.area)}</span>` : ''}</p>
      <div class="mt-2 flex items-center gap-1.5" aria-hidden="true">${dots}</div>
      <p class="mt-1 font-semibold text-ink">${done ? `Completed · ${c.sittingsPlanned} of ${c.sittingsPlanned} sittings` : `${c.sittingsDone} of ${c.sittingsPlanned} sittings done`}</p>
      ${next ? `<p class="text-copy">Next: sitting ${next.sittingNo ?? '?'} · ${esc(t.fmtWhen(next.start!))}</p>` : ''}
    </div>
    ${
      done || next
        ? ''
        : `<div class="flex w-full sm:w-auto [&>button]:flex-1">${button('book-sitting', null, `Book sitting ${sittingNo}`, PRI, 'calendar', `data-course="${esc(c.id)}" aria-label="${esc(`Book sitting ${sittingNo} of ${name} for ${p.name}`)}"`)}</div>`
    }
  </div>
  ${picker && picker.id === c.id && picker.ctx === 'patient' ? sittingPicker(c) : ''}
</li>`;
}

function renderPatient() {
  const box = $('[data-patient-page]');
  const id = currentPatientId();
  if (!id) return;
  const r = records.get(id);
  if (!r) {
    box.innerHTML = '<p class="text-copy">Loading…</p>';
    refreshRecord(id)
      .then(() => currentPatientId() === id && renderPatient())
      .catch((e) => {
        box.innerHTML = empty('user', 'Patient not found.');
        if (!(e instanceof DeskHttpError && e.status === 404)) fail(e);
      });
    return;
  }
  const p = r.patient;
  const age = ageOf(p);
  const visits = r.appointments.map((a) => appts.get(a.id) ?? a);
  const active = r.courses.filter((c) => c.status === 'in_progress' || c.status === 'planned');
  const other = r.courses.filter((c) => !active.includes(c));
  const facts = [t.fmtPhone(p.phone), age ? `${age} yrs` : '', p.sex ? SEX[p.sex] : ''].filter(Boolean).join(' · ');
  const options = treatmentIds.map((x) => `<option value="${x}">${esc(TREATMENT[x][0])}</option>`).join('');
  const sittings = Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}"${i === 0 ? ' selected' : ''}>${i + 1}</option>`).join('');
  const history = visits.filter((a) => a.start || a.status === 'requested');
  // The patient record has no STOP field: the newest visit's says it (the server carries it to new ones).
  const stop = [...visits].sort((x, y) => y.updatedAt.localeCompare(x.updatedAt))[0]?.remindersStoppedAt ?? null;
  box.innerHTML = `<h1 id="h-patient" tabindex="-1" class="focus:outline-none">${esc(p.name)}</h1>
  <p class="mt-1 text-copy">${esc(facts)}</p>
  ${p.alerts.length || p.lang === 'hi' || stop ? `<div class="mt-3 flex flex-wrap gap-2">${alertChips(p)}${langBadge(p)}${remindersOffBadge({ remindersStoppedAt: stop })}</div>` : ''}
  <div class="mt-4 grid grid-cols-2 gap-2 sm:flex">${callLink({ ...visits[0], id: '', phone: p.phone, name: p.name } as Appointment)}<a class="${OUT}" href="https://wa.me/${esc(p.phone.replace(/\D/g, ''))}" target="_blank" rel="noopener" aria-label="${esc(`WhatsApp ${p.name}`)}">${icon('message')}WhatsApp</a><button type="button" class="${PRI} col-span-2" data-act="book-visit" data-patient="${esc(p.id)}">${icon('plus')}Book a visit</button></div>

  <section class="mt-8" aria-labelledby="h-courses"><h2 id="h-courses" class="text-h3 md:text-h3-lg">Treatments</h2>
  ${active.length || other.length ? `<ul class="mt-3 space-y-3">${[...active, ...other].map((c) => courseCard(c, p, visits)).join('')}</ul>` : empty('calendar', 'No treatments yet.')}
  <details class="mt-3" data-add-course><summary class="${OUT} list-none [&::-webkit-details-marker]:hidden">${icon('plus')}Add treatment</summary>
  <form data-course-form novalidate class="mt-3 max-w-xl space-y-4 rounded-lg border border-line bg-mist p-3 sm:p-4">
    <div><label for="course-treatment" class="block font-semibold text-ink">Treatment</label><select id="course-treatment" name="treatment" class="mt-2 block min-h-12 w-full rounded-lg border border-line-strong bg-white px-3 text-base text-ink">${options}</select></div>
    <div class="grid grid-cols-2 gap-3"><div><label for="course-area" class="block font-semibold text-ink">Tooth or area<span class="ml-1 text-sm font-normal text-muted">(Optional)</span></label><input id="course-area" name="area" type="text" maxlength="40" autocomplete="off" placeholder="e.g. 36" class="mt-2 block min-h-12 w-full rounded-lg border border-line-strong bg-white px-3 text-base text-ink placeholder:text-muted"></div>
    <div><label for="course-sittings" class="block font-semibold text-ink">Sittings</label><select id="course-sittings" name="sittings" class="mt-2 block min-h-12 w-full rounded-lg border border-line-strong bg-white px-3 text-base text-ink">${sittings}</select></div></div>
    <button type="submit" class="${PRI}">${icon('check')}Save treatment</button>
  </form></details></section>

  <section class="mt-8" aria-labelledby="h-visits"><h2 id="h-visits" class="text-h3 md:text-h3-lg">Visits</h2>
  ${
    history.length
      ? `<ol class="mt-3 divide-y divide-line rounded-lg border border-line bg-white">${history
          .map((a) => {
            const pp = a.start ? t.partsOf(a.start) : null;
            return `<li class="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2"><span class="min-w-40 font-semibold text-ink">${pp ? `${esc(t.fmtDay(pp.ymd))} · ${t.fmtTime(pp.hhmm)}` : 'No time yet'}</span>${statusBadge(a.status)}${courseChip(a)}</li>`;
          })
          .join('')}</ol>`
      : empty('calendar', 'No visits yet.')
  }</section>

  <details class="mt-8" data-edit-patient><summary class="${OUT} list-none [&::-webkit-details-marker]:hidden">More${icon('chevronDown', 18)}</summary>
  <form data-patient-form="edit" data-patient-id="${esc(p.id)}" novalidate class="mt-3 max-w-3xl rounded-lg border border-line bg-mist p-3 sm:p-4">
    <h2 class="text-h3">Edit details</h2><div class="mt-4">${patientFields('ep', p)}</div>
    <button type="submit" class="${PRI} mt-5">${icon('check')}Save details</button>
  </form></details>`;
  const sel = box.querySelector<HTMLSelectElement>('#course-treatment');
  if (sel) setSittingsDefault(sel);
}

function setSittingsDefault(sel: HTMLSelectElement) {
  const n = TREATMENT[sel.value as TreatmentId]?.[2] ?? 1;
  const s = document.querySelector<HTMLSelectElement>('#course-sittings');
  if (s) s.value = String(n);
}

function renderDialog() {
  const dlg = $<HTMLDialogElement>('[data-dialog]');
  const a = dialogId ? appts.get(dialogId) : null;
  if (!a) {
    if (dlg.open) dlg.close();
    return;
  }
  $('[data-dialog-title]').textContent = a.name;
  $('[data-dialog-body]').innerHTML = `<ul>${row(a, 'dialog')}</ul>`;
}

function renderAll() {
  renderNav();
  renderToday();
  renderRequests();
  renderWeek();
  renderPatients();
  if (currentView() === 'patient') renderPatient();
  renderDialog();
}

// ---------------------------------------------------------------------------------------------
// Routing
// ---------------------------------------------------------------------------------------------
const currentView = (): View => {
  const h = location.hash.slice(1);
  if (h.startsWith('patient/')) return 'patient';
  if (h === 'find') return 'patients';
  return VIEWS.includes(h as View) && h !== 'patient' ? (h as View) : 'today';
};
const currentPatientId = () => (location.hash.startsWith('#patient/') ? decodeURIComponent(location.hash.slice(9)) : null);

function show(focus: boolean) {
  const v = currentView();
  for (const name of VIEWS) $(`#view-${name}`).hidden = name !== v;
  for (const a of document.querySelectorAll<HTMLAnchorElement>('[data-nav]')) {
    if (a.dataset.nav === v || (v === 'patient' && a.dataset.nav === 'patients')) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  const pid = currentPatientId();
  document.title = `${v === 'patient' && pid && records.get(pid) ? records.get(pid)!.patient.name : TITLES[v]} · Appointment desk`;
  if (focus) {
    window.scrollTo(0, 0);
    document.querySelector<HTMLElement>(`#view-${v} h1`)?.focus({ preventScroll: true });
  }
}

// ---------------------------------------------------------------------------------------------
// Toast (one at a time, polite live region)
// ---------------------------------------------------------------------------------------------
function toast(text: string, opts: { wa?: (l: MsgLang) => string; waFirst?: MsgLang; waLabel?: string; undo?: () => Promise<void>; error?: boolean } = {}) {
  undoFn = opts.undo ?? null;
  toastAt = Date.now();
  const box = $('[data-toast]');
  box.innerHTML = `<div class="mb-4 flex flex-wrap items-center gap-3 rounded-lg border ${
    opts.error ? 'border-emergency bg-emergency-tint' : 'border-success bg-success-tint'
  } p-3"><p class="min-w-0 flex-1 basis-56 font-semibold text-ink">${esc(text)}</p><div class="flex flex-wrap gap-2">${
    opts.wa
      ? langOrder(opts.waFirst ?? 'en')
          .map(
            (l) =>
              `<a class="${OUT}" href="${esc(opts.wa!(l))}" target="_blank" rel="noopener" aria-label="${esc(`${opts.waLabel ?? 'WhatsApp message'}: ${msgLangLabel[l]}`)}">${icon('message')}<span${
                l === 'hi' ? ' lang="hi"' : ''
              }>${msgLangLabel[l]}</span></a>`,
          )
          .join('')
      : ''
  }${opts.undo ? button('undo', null, 'Undo', OUT, 'undo') : ''}<button type="button" class="${OUT} px-3" data-act="toast-close" aria-label="Close message">${icon('close')}</button></div></div>`;
}

function fail(e: unknown) {
  if (e instanceof DeskHttpError && e.status === 401) {
    location.replace('/desk/login/');
    return;
  }
  toast(e instanceof Error ? `Not saved: ${e.message}. Please try again.` : 'Not saved. Please try again.', { error: true });
}

// ---------------------------------------------------------------------------------------------
// Changes
// ---------------------------------------------------------------------------------------------
function remember(a: Appointment) {
  appts.set(a.id, a);
  if (found) found = found.map((f) => (f.id === a.id ? a : f));
}

/**
 * Saves a patch. A WhatsApp message (when given) opens straight away, inside the tap, so browsers
 * don't block it; the toast keeps a link to it and an Undo.
 */
async function change(a: Appointment, patch: AppointmentPatch, text: string, wa?: { text: (l: MsgLang) => string; lang: MsgLang; open: boolean; label?: string }) {
  const prev: AppointmentPatch = {};
  for (const k of Object.keys(patch) as (keyof AppointmentPatch)[]) (prev as Record<string, unknown>)[k] = a[k];
  const link = wa ? (l: MsgLang) => waTo(a.phone, wa.text(l)) : undefined;
  if (link && wa?.open) window.open(link(wa.lang), '_blank', 'noopener');
  try {
    const u = await client.update(a.id, patch);
    remember(u);
    picker = null;
    if (u.patientId) await refreshRecord(u.patientId).catch(() => undefined);
    renderAll();
    toast(text, {
      wa: link,
      waFirst: wa?.lang,
      waLabel: wa?.label,
      undo: async () => {
        const back = await client.update(a.id, prev);
        remember(back);
        if (back.patientId) await refreshRecord(back.patientId).catch(() => undefined);
        renderAll();
        toast(`Undone: ${a.name} is back as it was.`);
      },
    });
  } catch (e) {
    fail(e);
  }
}

/** Fetches a patient's record and keeps the patient, course and visit caches in step. */
async function refreshRecord(id: string) {
  const r = await client.record(id);
  records.set(id, r);
  patients.set(id, r.patient);
  for (const c of r.courses) courses.set(c.id, c);
}

/** Puts a patient into the Add booking form (name, mobile, language, link). */
function fillAddForm(p: Pick<Patient, 'name' | 'phone' | 'lang'> & { id?: string }) {
  const form = $<HTMLFormElement>('[data-add-form]');
  (form.elements.namedItem('name') as HTMLInputElement).value = p.name;
  (form.elements.namedItem('phone') as HTMLInputElement).value = t.fmtPhone(p.phone).replace(/^\+91 /, '');
  (form.elements.namedItem('patientId') as HTMLInputElement).value = p.id ?? '';
  for (const r of form.querySelectorAll<HTMLInputElement>('input[name="lang"]')) r.checked = r.value === (p.lang === 'hi' ? 'hi' : 'en');
  const note = $('[data-add-patient]');
  note.textContent = p.id ? `For ${p.name}'s record` : '';
  note.hidden = !p.id;
}

function openNewPatient(prefill: Partial<Patient>, forRequest: string | null) {
  newPatientFor = forRequest;
  const box = $('[data-new-patient]');
  box.innerHTML = newPatientForm(prefill);
  box.hidden = false;
  if (location.hash !== '#patients') location.hash = '#patients';
  setTimeout(() => {
    box.scrollIntoView({ block: 'start' });
    box.querySelector<HTMLInputElement>('input[name="name"]')?.focus({ preventScroll: true });
  }, 0);
}

/**
 * Turns WhatsApp reminders on or off for the patient, i.e. on every appointment with this mobile
 * number (searched, so older visits change too). Off records a STOP (`remindersStoppedAt`), which also
 * stops the 24-hour reminder; the toast offers the opt-out reply. `remindersOptIn` (check-up reminders) stays as it is.
 */
async function setReminders(a: Appointment, on: boolean) {
  const done: { id: string; prev: string | null }[] = [];
  const at = new Date().toISOString();
  try {
    const visits = (await client.search(a.phone.slice(-10))).filter((r) => r.phone === a.phone);
    const rows = new Map<string, Appointment>([[a.id, a]]);
    for (const r of [...visits, ...all()]) if (r.phone === a.phone) rows.set(r.id, appts.get(r.id) ?? r);
    for (const r of rows.values()) {
      if (stopped(r) === !on) continue;
      const u = await client.update(r.id, { remindersStoppedAt: on ? null : at });
      if (on ? stopped(u) : !stopped(u)) throw new DeskHttpError(400, 'the desk server does not record STOP yet');
      remember(u);
      done.push({ id: r.id, prev: r.remindersStoppedAt ?? null });
    }
  } catch (e) {
    renderAll();
    return fail(e);
  }
  renderAll();
  toast(on ? `Reminders on: ${a.name}.` : `Reminders off: ${a.name}. Opt-out reply on WhatsApp:`, {
    wa: on ? undefined : (l) => waTo(a.phone, messages[l].stop()),
    waFirst: langOf(a),
    waLabel: 'Opt-out reply',
    undo: async () => {
      for (const r of done) remember(await client.update(r.id, { remindersStoppedAt: r.prev }));
      renderAll();
      toast(`Undone: ${a.name} is back as it was.`);
    },
  });
}

async function onAction(act: string, el: HTMLElement) {
  const a = el.dataset.id ? appts.get(el.dataset.id) : undefined;
  const ctx = (el.closest<HTMLElement>('[data-row]')?.dataset.ctx ?? 'today') as Ctx;
  switch (act) {
    case 'set-time':
    case 'reschedule':
      if (!a) return;
      picker = picker?.id === a.id && picker.ctx === ctx ? null : { id: a.id, ctx, mode: act === 'set-time' ? 'confirm' : 'reschedule', day: defaultDay(a), time: null, lang: langOf(a) };
      renderAll();
      if (picker) document.querySelector<HTMLInputElement>('[data-picker] input[name="pk-day"]:checked')?.focus();
      return;
    case 'pick-close':
      picker = null;
      renderAll();
      return;
    case 'book-sitting': {
      const c = courses.get(el.dataset.course ?? '');
      const p = c && patients.get(c.patientId);
      if (!c || !p) return;
      picker = picker?.id === c.id ? null : { id: c.id, ctx: 'patient', mode: 'sitting', day: t.nextClinicDays(7)[0], time: null, lang: langOf(p) };
      renderAll();
      if (picker) document.querySelector<HTMLInputElement>('[data-picker] input[name="pk-day"]:checked')?.focus();
      return;
    }
    case 'pick-save': {
      if (picker?.mode === 'sitting' && picker.time) {
        const c = courses.get(picker.id);
        const p = c && patients.get(c.patientId);
        if (!c || !p) return;
        const start = t.startIso(picker.day, picker.time);
        const lang = picker.lang;
        try {
          const made = await client.create({
            source: 'walk_in',
            name: p.name,
            phone: p.phone,
            concern: null,
            remindersOptIn: p.remindersOptIn,
            lang,
            durationMin: t.SLOT_MIN,
            start,
            patientId: p.id,
            courseId: c.id,
            sittingNo: Math.min(c.sittingsDone + 1, c.sittingsPlanned),
          });
          remember(made);
          picker = null;
          await refreshRecord(p.id);
          renderAll();
          toast(`Booked: ${p.name}, sitting ${made.sittingNo} of ${c.sittingsPlanned}, ${t.fmtWhen(start)}.`, {
            wa: (l) => waTo(p.phone, messages[l].confirm(made)),
            waFirst: lang,
            waLabel: 'Send confirmation',
          });
        } catch (e) {
          fail(e);
        }
        return;
      }
      if (!a || !picker?.time) return;
      const start = t.startIso(picker.day, picker.time);
      const lang = picker.lang;
      // A language staff changed here is saved, so reminders later go out in it too.
      const patch: AppointmentPatch = { status: 'confirmed', start, ...(lang !== a.lang ? { lang } : {}) };
      const next = { ...a, start, status: 'confirmed' as const, lang };
      if (picker.mode === 'confirm')
        return change(a, patch, `Confirmed: ${a.name}, ${t.fmtWhen(start)}.`, { text: (l) => messages[l].confirm(next), lang, open: true });
      return change(a, patch, `Moved: ${a.name} to ${t.fmtWhen(start)}.`, { text: (l) => messages[l].reschedule(next, a.start!), lang, open: true });
    }
    case 'arrived':
      return a && change(a, { status: 'arrived' }, `${a.name} has arrived.`);
    case 'done':
      return a && change(a, { status: 'done' }, `${a.name}: visit done.`);
    case 'no-show':
      return a && change(a, { status: 'no_show' }, `${a.name} marked as no-show.`);
    case 'cancel':
      return (
        a &&
        change(a, { status: 'cancelled' }, `Cancelled: ${a.name}.`, {
          text: (l) => messages[l].cancel(a),
          lang: langOf(a),
          open: false,
          label: 'Send cancellation',
        })
      );
    case 'resend':
      if (a?.start) window.open(waTo(a.phone, messages[langOf(a)].confirm(a)), '_blank', 'noopener');
      return;
    case 'reminders-off':
    case 'reminders-on':
      return a && setReminders(a, act === 'reminders-on');
    case 'remind':
      return (
        a &&
        !stopped(a) &&
        change(a, { reminderSentAt: new Date().toISOString() }, `Reminder opened in WhatsApp for ${a.name}.`, {
          text: (l) => messages[l].remind(a),
          lang: langOf(a),
          open: true,
        })
      );
    case 'open': {
      if (!a) return;
      dialogId = a.id;
      renderDialog();
      $<HTMLDialogElement>('[data-dialog]').showModal();
      return;
    }
    case 'dialog-close':
      $<HTMLDialogElement>('[data-dialog]').close();
      return;
    case 'book-visit': {
      const p = patients.get(el.dataset.patient ?? '');
      if (!p) return;
      fillAddForm(p);
      location.hash = '#add';
      return;
    }
    case 'link': {
      if (!a) return;
      if (linker?.id === a.id) {
        linker = null;
        renderAll();
        return;
      }
      try {
        const ms = (await client.searchPatients(a.phone.slice(-10))).filter((p) => p.phone === a.phone);
        for (const p of ms) patients.set(p.id, p);
        linker = { id: a.id, matches: ms };
        renderAll();
        document.querySelector<HTMLElement>('[data-link-panel] button')?.focus();
      } catch (e) {
        fail(e);
      }
      return;
    }
    case 'link-close':
      linker = null;
      renderAll();
      return;
    case 'link-to': {
      const p = patients.get(el.dataset.patient ?? '');
      if (!a || !p) return;
      linker = null;
      return change(a, { patientId: p.id }, `Linked: ${a.name}'s request to ${p.name}'s record.`);
    }
    case 'link-new':
      if (!a) return;
      linker = null;
      if ($<HTMLDialogElement>('[data-dialog]').open) $<HTMLDialogElement>('[data-dialog]').close();
      openNewPatient({ name: a.name, phone: a.phone, lang: a.lang ?? 'en', remindersOptIn: a.remindersOptIn }, a.id);
      return;
    case 'new-patient':
      openNewPatient({}, null);
      return;
    case 'new-patient-close':
      newPatientFor = null;
      $('[data-new-patient]').hidden = true;
      $('[data-new-patient]').innerHTML = '';
      return;
    case 'week-prev':
    case 'week-next':
    case 'week-this':
      weekStart = act === 'week-this' ? t.mondayOf(t.todayYmd()) : t.addDays(weekStart, act === 'week-prev' ? -7 : 7);
      renderWeek();
      return;
    case 'undo': {
      const fn = undoFn;
      undoFn = null;
      if (fn) await fn().catch(fail);
      return;
    }
    case 'toast-close':
      undoFn = null;
      $('[data-toast]').innerHTML = '';
      return;
    case 'reset-demo':
      if (client instanceof DemoClient) {
        client.reset();
        picker = null;
        found = null;
        await reload();
        toast('Demo data reset.');
      }
      return;
    case 'sign-out':
      await signOut();
      location.replace('/desk/login/');
      return;
  }
}

// ---------------------------------------------------------------------------------------------
// Forms
// ---------------------------------------------------------------------------------------------
function renderAddPicker() {
  $('[data-add-picker]').innerHTML = pickerFields('add', addPick.day, addPick.time, undefined, true);
}

function fieldError(form: HTMLFormElement, name: string, message: string | null) {
  const p = form.querySelector<HTMLElement>(`[data-error-for="${name}"]`);
  if (p) {
    p.textContent = message ?? '';
    p.hidden = !message;
  }
  const ctl = form.querySelector<HTMLElement>(`[data-field="${name}"]`);
  if (ctl) {
    if (message) ctl.setAttribute('aria-invalid', 'true');
    else ctl.removeAttribute('aria-invalid');
  }
}

async function onAddSubmit(form: HTMLFormElement) {
  const fd = new FormData(form);
  const get = (k: string) => String(fd.get(k) ?? '');
  const name = cleanName(get('name'));
  const digits = normalizeIndianMobile(get('phone'));
  const note = get('note').trim();
  const errors: [string, string | null][] = [
    ['name', !name ? "Enter the patient's name." : name.length > 80 ? 'Keep the name under 80 characters.' : null],
    ['phone', !digits ? 'Enter a 10-digit Indian mobile number, e.g. 98765 43210.' : null],
    ['when', addPick.day && !addPick.time ? 'Pick a time, or choose "No time yet".' : null],
    ['note', note.length > 80 ? 'Keep the note under 80 characters.' : null],
    ['consent', fd.get('consent') ? null : 'Tick this once the patient agrees. We can’t save the booking without it.'],
  ];
  for (const [k, m] of errors) fieldError(form, k, m);
  const firstBad = errors.find(([, m]) => m);
  if (firstBad) {
    const k = firstBad[0];
    form.querySelector<HTMLElement>(k === 'when' ? '[data-add-picker] input:checked' : `[data-field="${k}"]`)?.focus();
    return;
  }
  const start = addPick.day && addPick.time ? t.startIso(addPick.day, addPick.time) : undefined;
  const concern = get('concern');
  const input: NewAppointment = {
    source: (get('source') || 'phone') as AppointmentSource,
    name,
    phone: `+91${digits}`,
    concern: concern ? (concern as Concern) : null,
    remindersOptIn: fd.get('reminders') === 'yes',
    lang: get('lang') === 'hi' ? 'hi' : 'en',
    durationMin: t.SLOT_MIN,
    ...(start ? { start } : {}),
    ...(note ? { note } : {}),
    ...(get('patientId') ? { patientId: get('patientId') } : {}),
  };
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  submit.disabled = true;
  try {
    const a = await client.create(input);
    remember(a);
    if (a.patientId) await refreshRecord(a.patientId).catch(() => undefined);
    form.reset();
    fillAddForm({ name: '', phone: '', lang: 'en' });
    addPick.day = '';
    addPick.time = null;
    renderAddPicker();
    const day = ymdOf(a);
    if (day && day !== t.todayYmd()) weekStart = t.mondayOf(day);
    renderAll();
    location.hash = !day ? '#requests' : day === t.todayYmd() ? '#today' : '#week';
    toast(`Saved: ${a.name}${a.start ? `, ${t.fmtWhen(a.start)}` : '. It waits in Requests for a time'}.`, {
      wa: a.start ? (l) => waTo(a.phone, messages[l].confirm(a)) : undefined,
      waFirst: langOf(a),
      waLabel: 'Send confirmation',
    });
  } catch (e) {
    fail(e);
  } finally {
    submit.disabled = false;
  }
}

async function onFindSubmit(form: HTMLFormElement) {
  const q = String(new FormData(form).get('q') ?? '').trim();
  const ok = q.replace(/\D/g, '').length >= 3 || q.replace(/[^\p{L}]/gu, '').length >= 2;
  fieldError(form, 'q', ok ? null : 'Type at least 3 digits of the number or 2 letters of the name.');
  if (!ok) return;
  try {
    foundQuery = q;
    patientResults = await client.searchPatients(q);
    for (const p of patientResults) patients.set(p.id, p);
    // Course chips for the first few results.
    await Promise.all(patientResults.slice(0, 10).map((p) => refreshRecord(p.id).catch(() => undefined)));
    renderPatients();
  } catch (e) {
    fail(e);
  }
}

/** New patient and Edit details. */
async function onPatientSubmit(form: HTMLFormElement) {
  const fd = new FormData(form);
  const get = (k: string) => String(fd.get(k) ?? '');
  const isNew = form.dataset.patientForm === 'new';
  const name = cleanName(get('name'));
  const digits = normalizeIndianMobile(get('phone'));
  const by = get('birthYear').trim();
  const year = Number(t.todayYmd().slice(0, 4));
  const birthYear = by ? Number(by) : null;
  const errors: [string, string | null][] = [
    ['name', !name ? "Enter the patient's name." : name.length > 80 ? 'Keep the name under 80 characters.' : null],
    ['phone', !digits ? 'Enter a 10-digit Indian mobile number, e.g. 98765 43210.' : null],
    ['birthYear', by && !(Number.isInteger(birthYear) && birthYear! >= year - 110 && birthYear! <= year) ? `Enter a year like 1980, or leave it empty.` : null],
    ['consent', !isNew || fd.get('consent') ? null : 'Tick this once the patient agrees. We can’t save the record without it.'],
  ];
  for (const [k, m] of errors) fieldError(form, k, m);
  const firstBad = errors.find(([, m]) => m);
  if (firstBad) {
    form.querySelector<HTMLElement>(`[data-field="${firstBad[0]}"]`)?.focus();
    return;
  }
  const sex = get('sex');
  const input: NewPatient = {
    name,
    phone: `+91${digits}`,
    birthYear,
    sex: sex === 'female' || sex === 'male' || sex === 'other' ? sex : null,
    lang: get('lang') === 'hi' ? 'hi' : 'en',
    alerts: fd.getAll('alerts').map(String).filter((x): x is MedicalAlert => (medicalAlerts as readonly string[]).includes(x)),
    remindersOptIn: fd.get('reminders') === 'yes',
  };
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  submit.disabled = true;
  try {
    if (isNew) {
      const p = await client.createPatient(input);
      patients.set(p.id, p);
      const req = newPatientFor ? appts.get(newPatientFor) : undefined;
      newPatientFor = null;
      if (req) remember(await client.update(req.id, { patientId: p.id }));
      await refreshRecord(p.id);
      $('[data-new-patient]').hidden = true;
      $('[data-new-patient]').innerHTML = '';
      location.hash = `#patient/${encodeURIComponent(p.id)}`;
      toast(req ? `Saved: ${p.name}, and linked the request.` : `Saved: ${p.name}.`);
    } else {
      const id = form.dataset.patientId!;
      await client.updatePatient(id, input);
      await refreshRecord(id);
      renderAll();
      toast(`Saved: ${input.name}'s details.`);
    }
  } catch (e) {
    fail(e);
  } finally {
    submit.disabled = false;
  }
}

async function onCourseSubmit(form: HTMLFormElement) {
  const id = currentPatientId();
  if (!id) return;
  const fd = new FormData(form);
  const treatment = String(fd.get('treatment')) as TreatmentId;
  const area = String(fd.get('area') ?? '').trim().slice(0, 40);
  const sittingsPlanned = Math.min(12, Math.max(1, Number(fd.get('sittings')) || 1));
  try {
    await client.createCourse(id, { treatment, sittingsPlanned, ...(area ? { area } : {}) });
    await refreshRecord(id);
    renderAll();
    toast(`Added: ${TREATMENT[treatment][0]}, ${sittingsPlanned} ${sittingsPlanned === 1 ? 'sitting' : 'sittings'}.`);
  } catch (e) {
    fail(e);
  }
}

// ---------------------------------------------------------------------------------------------
// Loading
// ---------------------------------------------------------------------------------------------
async function loadRange(from: string, to: string) {
  const [rows, requests] = await Promise.all([client.list(from, to), client.list(from, to, ['requested'])]);
  for (const a of [...rows, ...requests]) appts.set(a.id, a);
  // Records of linked patients, for the "RCT 2/3" chips (each patient once).
  const ids = [...new Set([...rows, ...requests].map((a) => a.patientId).filter((x): x is string => !!x && !records.has(x)))];
  await Promise.all(ids.map((id) => refreshRecord(id).catch(() => undefined)));
}

async function reload() {
  const today = t.todayYmd();
  const from = t.mondayOf(today);
  const to = t.addDays(today, 14);
  appts.clear();
  loadedWeeks.clear();
  records.clear();
  courses.clear();
  await loadRange(from, to);
  for (let d = from; d <= to; d = t.addDays(d, 7)) if (t.addDays(d, 6) <= to) loadedWeeks.add(d);
  renderAll();
}

/** Nothing open, nothing being typed: safe to redraw. */
const idle = () =>
  !picker && !linker && !dialogId && currentView() !== 'patient' && !document.querySelector('details[data-more][open]') && !document.activeElement?.closest('form');

async function start() {
  show(false);
  let conn;
  try {
    conn = await connect();
  } catch {
    $('[data-loading]').textContent = 'Can’t reach the desk. Check the internet connection and reload the page.';
    return;
  }
  if ('signIn' in conn) {
    location.replace('/desk/login/');
    return;
  }
  client = conn.client;
  $('[data-demo-banner]').hidden = client.mode !== 'demo';
  $('[data-sign-out]').hidden = client.mode === 'demo';
  $('[data-account]').hidden = client.mode === 'demo';
  $('[data-staff-name]').textContent = conn.staff.name;
  renderAddPicker();
  await reload().catch(fail);
  $('[data-loading]').hidden = true;
  $('[data-views]').hidden = false;
  show(false);
  // Back from /desk/set-password/
  if (new URLSearchParams(location.search).get('saved') === 'password') {
    history.replaceState(history.state, '', location.pathname + location.hash);
    toast('Password saved.');
  }

  // Live desk: pick up new website requests every minute while the tab is visible.
  if (client.mode === 'live') {
    setInterval(() => {
      if (document.visibilityState === 'visible' && idle()) reload().catch(() => undefined);
    }, 60_000);
  }
  // Keep "Now" and "slots left" current.
  setInterval(() => {
    if (idle()) renderToday();
  }, 60_000);
}

// ---------------------------------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------------------------------
window.addEventListener('hashchange', () => {
  picker = null;
  linker = null;
  // Old messages go when staff move on (a message set just before the switch, e.g. "Saved", stays).
  if (Date.now() - toastAt > 1500) {
    undoFn = null;
    $('[data-toast]').innerHTML = '';
  }
  renderAll();
  show(true);
});

document.addEventListener('click', (ev) => {
  const target = ev.target as Element;
  for (const d of document.querySelectorAll<HTMLDetailsElement>('details[data-more][open]')) if (!d.contains(target)) d.open = false;
  const el = target.closest<HTMLElement>('[data-act]');
  if (!el || (el as HTMLButtonElement).disabled) return;
  el.closest('details')?.removeAttribute('open');
  void onAction(el.dataset.act!, el);
});

document.addEventListener('keydown', (ev) => {
  if (ev.key !== 'Escape') return;
  const open = document.querySelector<HTMLDetailsElement>('details[data-more][open]');
  if (open) {
    open.open = false;
    open.querySelector('summary')?.focus();
  }
});

document.addEventListener('change', (ev) => {
  const el = ev.target as HTMLInputElement;
  if (el.name === 'pk-lang' && picker) {
    picker.lang = el.value === 'hi' ? 'hi' : 'en';
  } else if (el.name === 'pk-day' && picker) {
    picker.day = el.value;
    picker.time = null;
    renderAll();
    document.querySelector<HTMLInputElement>(`[data-picker] input[name="pk-day"][value="${el.value}"]`)?.focus();
  } else if (el.name === 'pk-time' && picker) {
    picker.time = el.value;
    const save = document.querySelector<HTMLButtonElement>('[data-picker] [data-act="pick-save"]');
    if (save) {
      save.disabled = false;
      save.lastChild!.textContent = `${picker.mode === 'confirm' ? 'Confirm' : picker.mode === 'sitting' ? 'Book' : 'Move to'} ${t.fmtDay(picker.day)}, ${t.fmtTime(picker.time)}`;
    }
  } else if (el.id === 'course-treatment') {
    setSittingsDefault(el as unknown as HTMLSelectElement);
  } else if (el.name === 'add-day') {
    addPick.day = el.value;
    addPick.time = null;
    renderAddPicker();
    document.querySelector<HTMLInputElement>(`[data-add-picker] input[name="add-day"][value="${el.value}"]`)?.focus();
  } else if (el.name === 'add-time') {
    addPick.time = el.value;
    fieldError($<HTMLFormElement>('[data-add-form]'), 'when', null);
  }
});

$<HTMLDialogElement>('[data-dialog]').addEventListener('close', () => {
  if (picker?.ctx === 'dialog') picker = null;
  dialogId = null;
});

$<HTMLFormElement>('[data-add-form]').addEventListener('submit', (ev) => {
  ev.preventDefault();
  void onAddSubmit(ev.currentTarget as HTMLFormElement);
});
$<HTMLFormElement>('[data-find-form]').addEventListener('submit', (ev) => {
  ev.preventDefault();
  void onFindSubmit(ev.currentTarget as HTMLFormElement);
});
// Forms drawn by this script (New patient, Edit details, Add treatment).
document.addEventListener('submit', (ev) => {
  const form = ev.target as HTMLFormElement;
  if (form.matches('[data-patient-form]')) {
    ev.preventDefault();
    void onPatientSubmit(form);
  } else if (form.matches('[data-course-form]')) {
    ev.preventDefault();
    void onCourseSubmit(form);
  }
});

void start();
