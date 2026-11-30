import { site, type Interval } from '../config/site';
import { useTranslations, type Lang } from '../i18n/ui';

type Day = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export const dayNames: Record<Lang, { short: string[]; long: string[] }> = {
  en: {
    short: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    long: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  },
  hi: {
    short: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'],
    long: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
  },
};

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** "17:00" → "5:00 pm" (en) / "5:00 pm" (hi-IN). */
export function formatTime(hhmm: string, lang: Lang): string {
  const [h, m] = hhmm.split(':').map(Number);
  return new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(2000, 0, 1, h, m)));
}

export function formatInterval([open, close]: Interval, lang: Lang): string {
  return `${formatTime(open, lang)} – ${formatTime(close, lang)}`;
}

/** Hours rows Monday → Sunday for tables and the footer. */
export function weekRows(lang: Lang): { day: string; text: string | null }[] {
  const order: Day[] = [1, 2, 3, 4, 5, 6, 0];
  return order.map((d) => ({
    day: dayNames[lang].long[d],
    text: site.hours[d].length ? site.hours[d].map((i) => formatInterval(i, lang)).join(', ') : null,
  }));
}

/** Weekday and minutes-since-midnight in clinic time (Asia/Kolkata), whatever the visitor's zone. */
export function clinicNow(now = new Date()): { day: Day; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: site.timeZone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday')) as Day;
  return { day, minutes: Number(get('hour')) * 60 + Number(get('minute')) };
}

export type OpenStatus =
  | { open: true; until: string }
  | { open: false; opensDay: Day | null; opensAt: string | null; sameDay: boolean };

export function openStatus(now = new Date()): OpenStatus {
  const { day, minutes } = clinicNow(now);
  const today = site.hours[day];
  for (const [o, c] of today) {
    if (minutes >= toMinutes(o) && minutes < toMinutes(c)) return { open: true, until: c };
  }
  const laterToday = today.find(([o]) => toMinutes(o) > minutes);
  if (laterToday) return { open: false, opensDay: day, opensAt: laterToday[0], sameDay: true };
  for (let i = 1; i <= 7; i++) {
    const d = ((day + i) % 7) as Day;
    const first = site.hours[d][0];
    if (first) return { open: false, opensDay: d, opensAt: first[0], sameDay: false };
  }
  return { open: false, opensDay: null, opensAt: null, sameDay: false };
}

export function statusLabel(s: OpenStatus, lang: Lang): string {
  const t = useTranslations(lang);
  if (s.open) return t('status.openUntil', { time: formatTime(s.until, lang) });
  if (!s.opensAt || s.opensDay === null) return t('status.hours');
  if (s.sameDay) return t('status.opensAt', { time: formatTime(s.opensAt, lang) });
  return t('status.opensDay', { day: dayNames[lang].short[s.opensDay], time: formatTime(s.opensAt, lang) });
}

/**
 * Compact weekly summary, grouping consecutive days with identical hours:
 * "Mon–Sat · 10:00 am – 2:00 pm, 5:00 pm – 8:00 pm; Sun closed".
 */
export function hoursSummary(lang: Lang): string {
  const order: Day[] = [1, 2, 3, 4, 5, 6, 0];
  const key = (d: Day) => JSON.stringify(site.hours[d]);
  const groups: { from: Day; to: Day }[] = [];
  for (const d of order) {
    const last = groups.at(-1);
    if (last && key(last.to) === key(d)) last.to = d;
    else groups.push({ from: d, to: d });
  }
  const closed = lang === 'hi' ? 'बंद' : 'closed';
  return groups
    .map(({ from, to }) => {
      const days = from === to ? dayNames[lang].short[from] : `${dayNames[lang].short[from]}–${dayNames[lang].short[to]}`;
      const iv = site.hours[from];
      return iv.length ? `${days} · ${iv.map((i) => formatInterval(i, lang)).join(', ')}` : `${days} ${closed}`;
    })
    .join('; ');
}

export type TimeBand = 'morning' | 'afternoon' | 'evening';

const fromMinutes = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

/** Which chip a shift belongs to, by its opening time. */
const bandOf = (openMinutes: number): TimeBand =>
  openMinutes < 12 * 60 ? 'morning' : openMinutes < 16 * 60 ? 'afternoon' : 'evening';

/**
 * Time-of-day chips for the booking form, built from the clinic's real shifts so each chip shows
 * hours when the clinic is actually open (a 10–1 / 4:30–9 split shift gives "Morning 10:00 am –
 * 1:00 pm" and "Evening 4:30 pm – 9:00 pm", with no misleading "Afternoon" chip).
 */
export function timeBands(lang: Lang): { band: TimeBand; label: string }[] {
  const spans = new Map<TimeBand, [number, number]>();
  for (const [o, c] of Object.values(site.hours).flat()) {
    const band = bandOf(toMinutes(o));
    const cur = spans.get(band);
    spans.set(band, cur ? [Math.min(cur[0], toMinutes(o)), Math.max(cur[1], toMinutes(c))] : [toMinutes(o), toMinutes(c)]);
  }
  return (['morning', 'afternoon', 'evening'] as const)
    .filter((b) => spans.has(b))
    .map((band) => {
      const [a, z] = spans.get(band)!;
      return { band, label: formatInterval([fromMinutes(a), fromMinutes(z)], lang) };
    });
}

/**
 * The next `count` calendar days in clinic time, for the booking form's day chips.
 * A day is "open" if the clinic has hours that day and (for today) closing time
 * has not passed yet.
 */
export function upcomingDays(count: number, now = new Date()) {
  const { day, minutes } = clinicNow(now);
  // Calendar date in clinic time zone, as YYYY-MM-DD.
  const ymd = new Intl.DateTimeFormat('en-CA', { timeZone: site.timeZone }).format(now);
  const base = new Date(`${ymd}T00:00:00Z`);
  return Array.from({ length: count }, (_, i) => {
    const d = ((day + i) % 7) as Day;
    const date = new Date(base.getTime() + i * 86_400_000);
    const intervals = site.hours[d];
    const lastClose = intervals.length ? toMinutes(intervals[intervals.length - 1][1]) : 0;
    const open = intervals.length > 0 && (i > 0 || minutes < lastClose - 30);
    return { iso: date.toISOString().slice(0, 10), weekday: d, dayOfMonth: date.getUTCDate(), month: date.getUTCMonth(), offset: i, open };
  });
}
