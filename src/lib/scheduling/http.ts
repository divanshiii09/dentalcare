/**
 * Browser-side adapter: reads availability from the site's own Vercel Function
 * (`GET /api/slots?from=YYYY-MM-DD&days=7[&dentist=id][&mode=video]`), which wraps the PMS.
 * The response is validated before use; anything malformed is treated as "unavailable".
 */
import { DATE_RE, TIME_RE, type AvailabilityQuery, type DayAvailability, type SchedulingAdapter } from './types';

export class HttpAdapter implements SchedulingAdapter {
  readonly name = 'http';
  constructor(private readonly endpoint: string) {}

  async getAvailability(q: AvailabilityQuery, signal?: AbortSignal): Promise<DayAvailability[]> {
    const params = new URLSearchParams({ from: q.from, days: String(q.days) });
    if (q.dentistId) params.set('dentist', q.dentistId);
    if (q.mode) params.set('mode', q.mode);
    const res = await fetch(`${this.endpoint}?${params}`, { signal, headers: { accept: 'application/json' } });
    if (!res.ok) throw new Error(`slots: HTTP ${res.status}`);
    return parseAvailability(await res.json());
  }
}

export function parseAvailability(data: unknown): DayAvailability[] {
  const days = (data as { days?: unknown })?.days;
  if (!Array.isArray(days)) throw new Error('slots: bad payload');
  return days.map((d) => {
    if (typeof d?.date !== 'string' || !DATE_RE.test(d.date) || !Array.isArray(d.slots)) throw new Error('slots: bad day');
    return {
      date: d.date,
      closed: d.closed === true,
      slots: d.slots
        .filter((s: unknown) => {
          const x = s as Record<string, unknown>;
          return typeof x?.id === 'string' && x.id.length <= 100 && typeof x.time === 'string' && TIME_RE.test(x.time);
        })
        .map((s: Record<string, unknown>) => ({
          id: s.id as string,
          time: s.time as string,
          duration: typeof s.duration === 'number' ? s.duration : 15,
          dentistId: typeof s.dentistId === 'string' ? s.dentistId : undefined,
        }))
        .sort((a: { time: string }, b: { time: string }) => a.time.localeCompare(b.time)),
    };
  });
}
