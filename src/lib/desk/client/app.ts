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
import type { Appointment, AppointmentPatch, AppointmentSource, AppointmentStatus, NewAppointment } from '../types';
import { connect, DemoClient, DeskHttpError, type DeskClient } from './data';
import { icon, type IconName } from './icons';
import { messages, msgLangLabel, msgLangs, waTo, type MsgLang } from './messages';
import * as t from './time';

type View = 'today' | 'requests' | 'week' | 'add' | 'find';
type Ctx = 'today' | 'requests' | 'reminders' | 'find' | 'dialog';
const VIEWS: View[] = ['today', 'requests', 'week', 'add', 'find'];
const TITLES: Record<View, string> = { today: 'Today', requests: 'Requests', week: 'Week', add: 'Add booking', find: 'Find patient' };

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
/** The open time picker on a row (Set time / Reschedule). */
let picker: { id: string; ctx: Ctx; mode: 'confirm' | 'reschedule'; day: string; time: string | null; lang: MsgLang } | null = null;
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
const remindersItem = (a: Appointment, ctx: Ctx) =>
  a.remindersOptIn ? item('reminders-off', a, 'Turn reminders off', ctx) : item('reminders-on', a, 'Turn reminders on', ctx);
const remindersOffBadge = (a: Appointment) => (a.remindersOptIn ? '' : badge('Reminders off', 'border-line-strong bg-mist text-copy'));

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
    if (!a.remindersOptIn) return [callLink(a), more(a, ctx, [remindersItem(a, ctx)])];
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
  const sent =
    ctx === 'reminders' && a.remindersOptIn && a.reminderSentAt
      ? badge(`Sent ${t.fmtTime(t.partsOf(a.reminderSentAt).hhmm)}`, 'border-success bg-success-tint text-success')
      : '';
  const badges = [
    ctx === 'requests' || ctx === 'reminders' ? '' : statusBadge(a.status),
    sent,
    ctx === 'reminders' || ctx === 'dialog' ? remindersOffBadge(a) : '',
    concernBadge(a.concern),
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
      ${showName ? `<p class="text-h3 font-semibold text-ink">${esc(a.name)}</p>` : ''}
      ${ctx === 'requests' ? `<p class="text-copy">${esc(t.fmtPhone(a.phone))}</p>` : ''}
      ${badges ? `<div class="mt-1 flex flex-wrap gap-2">${badges}</div>` : ''}
      <div class="mt-1 space-y-0.5">${lines.join('')}</div>
    </div>
    ${acts.length ? `<div class="${actsCls}">${acts.join('')}</div>` : ''}
  </div>
  ${picker && picker.id === a.id && picker.ctx === ctx ? rowPicker(a) : ''}
</li>`;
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
  const toSend = rlist.filter((a) => a.remindersOptIn && !a.reminderSentAt).length;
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

function renderFind() {
  const out = $('[data-find-results]');
  if (!found) {
    out.innerHTML = '';
    return;
  }
  if (!found.length) {
    out.innerHTML = empty('user', `No one found for "${foundQuery}". Check the number or try part of the name.`);
    return;
  }
  const groups = new Map<string, Appointment[]>();
  for (const a of found) groups.set(a.phone, [...(groups.get(a.phone) ?? []), appts.get(a.id) ?? a]);
  out.innerHTML = [...groups.values()]
    .map((visits) => {
      const p = visits[0];
      return `<section class="rounded-lg border border-line p-3 sm:p-4" aria-label="${esc(p.name)}">
  <div class="flex flex-wrap items-start justify-between gap-3">
    <div><h2 class="text-h3">${esc(p.name)}</h2><p class="text-copy">${esc(t.fmtPhone(p.phone))} · ${visits.length} ${visits.length === 1 ? 'visit' : 'visits'}</p>${
      p.remindersOptIn ? '' : `<div class="mt-1">${remindersOffBadge(p)}</div>`
    }</div>
    <div class="flex flex-wrap gap-2">${callLink(p)}${button('book-again', p, 'Book again', OUT, 'plus')}${more(p, 'find', [remindersItem(p, 'find')])}</div>
  </div>
  <ul class="mt-3 space-y-2">${visits.map((a) => row(a, 'find')).join('')}</ul>
</section>`;
    })
    .join('');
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
  renderFind();
  renderDialog();
}

// ---------------------------------------------------------------------------------------------
// Routing
// ---------------------------------------------------------------------------------------------
const currentView = (): View => {
  const h = location.hash.slice(1) as View;
  return VIEWS.includes(h) ? h : 'today';
};

function show(focus: boolean) {
  const v = currentView();
  for (const name of VIEWS) $(`#view-${name}`).hidden = name !== v;
  for (const a of document.querySelectorAll<HTMLAnchorElement>('[data-nav]')) {
    if (a.dataset.nav === v) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  document.title = `${TITLES[v]} · Appointment desk`;
  if (focus) {
    window.scrollTo(0, 0);
    $(`#view-${v} h1`).focus({ preventScroll: true });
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
    renderAll();
    toast(text, {
      wa: link,
      waFirst: wa?.lang,
      waLabel: wa?.label,
      undo: async () => {
        remember(await client.update(a.id, prev));
        renderAll();
        toast(`Undone: ${a.name} is back as it was.`);
      },
    });
  } catch (e) {
    fail(e);
  }
}

/**
 * Turns WhatsApp reminders on or off for the patient, i.e. on every appointment with this mobile
 * number (searched, so older visits change too). Off records a STOP; the toast offers the opt-out reply.
 */
async function setReminders(a: Appointment, on: boolean) {
  const done: Appointment[] = [];
  try {
    const visits = (await client.search(a.phone.slice(-10))).filter((r) => r.phone === a.phone);
    const rows = new Map<string, Appointment>([[a.id, a]]);
    for (const r of [...visits, ...all()]) if (r.phone === a.phone) rows.set(r.id, appts.get(r.id) ?? r);
    for (const r of rows.values()) {
      if (r.remindersOptIn === on) continue;
      const u = await client.update(r.id, { remindersOptIn: on });
      remember(u);
      done.push(u);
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
      for (const r of done) remember(await client.update(r.id, { remindersOptIn: !on }));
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
    case 'pick-save': {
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
        a?.remindersOptIn &&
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
    case 'book-again': {
      if (!a) return;
      const form = $<HTMLFormElement>('[data-add-form]');
      (form.elements.namedItem('name') as HTMLInputElement).value = a.name;
      (form.elements.namedItem('phone') as HTMLInputElement).value = t.fmtPhone(a.phone).replace(/^\+91 /, '');
      for (const r of form.querySelectorAll<HTMLInputElement>('input[name="lang"]')) r.checked = r.value === langOf(a);
      location.hash = '#add';
      return;
    }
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
  };
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  submit.disabled = true;
  try {
    const a = await client.create(input);
    remember(a);
    form.reset();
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
    found = await client.search(q);
    for (const a of found) if (!appts.has(a.id)) appts.set(a.id, a);
    renderFind();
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
}

async function reload() {
  const today = t.todayYmd();
  const from = t.mondayOf(today);
  const to = t.addDays(today, 14);
  appts.clear();
  loadedWeeks.clear();
  await loadRange(from, to);
  for (let d = from; d <= to; d = t.addDays(d, 7)) if (t.addDays(d, 6) <= to) loadedWeeks.add(d);
  renderAll();
}

/** Nothing open, nothing being typed: safe to redraw. */
const idle = () =>
  !picker && !dialogId && !document.querySelector('details[data-more][open]') && !document.activeElement?.closest('form');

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
      save.lastChild!.textContent = `${picker.mode === 'confirm' ? 'Confirm' : 'Move to'} ${t.fmtDay(picker.day)}, ${t.fmtTime(picker.time)}`;
    }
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

void start();
