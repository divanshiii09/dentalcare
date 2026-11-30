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
