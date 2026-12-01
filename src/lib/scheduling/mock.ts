/**
 * Mock adapter: sample availability built from the clinic's weekly hours (site.ts → `hours`).
 * About a third of slots are marked taken, deterministically (same date + time → same answer),
 * so screenshots and tests are stable. For design and testing only — never real availability.
 */
import { addDays, clinicMinutesNow, clinicToday, fromMinutes, toMinutes, weekday } from './dates';
import { MAX_DAYS, type AvailabilityQuery, type DayAvailability, type SchedulingAdapter, type Slot } from './types';

type WeekHours = Record<number, readonly (readonly [string, string])[]>;

interface MockOptions {
  /** Weekly opening hours, as in site.ts (0 = Sunday). */
  hours: WeekHours;
  slotMinutes?: number;
  leadMinutes?: number;
  /** Share of slots shown as taken, 0–1. */
  takenShare?: number;
  /** Clinic dates to treat as holidays. */
  holidays?: string[];
  /** Injected clock, for tests. */
  now?: () => Date;
}

/** FNV-1a — tiny, stable string hash. */
function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export class MockAdapter implements SchedulingAdapter {
  readonly name = 'mock';
  private readonly o: Required<MockOptions>;

  constructor(options: MockOptions) {
    this.o = {
      slotMinutes: 15,
      leadMinutes: 60,
      takenShare: 0.35,
      holidays: [],
      now: () => new Date(),
      ...options,
    };
  }

  async getAvailability(q: AvailabilityQuery): Promise<DayAvailability[]> {
    const now = this.o.now();
    const today = clinicToday(now);
    const earliest = clinicMinutesNow(now) + this.o.leadMinutes;
    const days = Math.min(Math.max(q.days, 1), MAX_DAYS);
    const out: DayAvailability[] = [];

    for (let i = 0; i < days; i++) {
      const date = addDays(q.from, i);
      const intervals = this.o.hours[weekday(date)] ?? [];
      const closed = intervals.length === 0 || this.o.holidays.includes(date);
      const slots: Slot[] = [];
      if (!closed && date >= today) {
        for (const [open, close] of intervals) {
          for (let m = toMinutes(open); m + this.o.slotMinutes <= toMinutes(close); m += this.o.slotMinutes) {
            if (date === today && m < earliest) continue;
            const time = fromMinutes(m);
            const key = `${date}T${time}|${q.dentistId ?? ''}|${q.mode ?? 'clinic'}`;
            if ((hash(key) % 1000) / 1000 < this.o.takenShare) continue;
            slots.push({ id: `${date}T${time}+05:30`, time, duration: this.o.slotMinutes, dentistId: q.dentistId });
          }
        }
      }
      out.push({ date, closed, slots });
    }
    return out;
  }
}
