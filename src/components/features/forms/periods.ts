/** Clinic hours split into Morning / Afternoon / Evening labels for "preferred time" chips (from site.ts). */
import { site } from '../../../config/site';
import { formatTime } from '../../../lib/hours';
import type { Lang } from '../../../i18n/ui';

const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const toTime = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const BOUNDS = { morning: [0, 12 * 60], afternoon: [12 * 60, 17 * 60], evening: [17 * 60, 24 * 60] } as const;

export function periodLabels(lang: Lang): Partial<Record<keyof typeof BOUNDS, string>> {
  const day = ([1, 2, 3, 4, 5, 6, 0] as const).find((d) => site.hours[d].length) ?? 1;
  const out: Partial<Record<keyof typeof BOUNDS, string>> = {};
  for (const [period, [lo, hi]] of Object.entries(BOUNDS) as [keyof typeof BOUNDS, readonly [number, number]][]) {
    const parts = site.hours[day]
      .map(([o, c]) => [Math.max(toMin(o), lo), Math.min(toMin(c), hi)] as const)
      .filter(([o, c]) => c > o)
      .map(([o, c]) => `${formatTime(toTime(o), lang)} – ${formatTime(toTime(c), lang)}`);
    if (parts.length) out[period] = parts.join(', ');
  }
  return out;
}
