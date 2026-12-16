/**
 * Unit tests for the V3 libraries (no browser): scheduling adapters + handler, the analytics allowlist
 * and URL clean-up, and phone validation. Run in the "unit" Playwright project.
 */
import { expect, test } from '@playwright/test';
import { MockAdapter } from '../src/lib/scheduling/mock';
import { handleSlotsRequest } from '../src/lib/scheduling/handler';
import { parseAvailability } from '../src/lib/scheduling/http';
import { addDays, clinicToday, periodOf, weekday } from '../src/lib/scheduling/dates';
import { parseEvent, safePath, safeUrl } from '../src/lib/analytics/events';
import { isIndianMobile, isPhoneIntl } from '../src/components/features/forms/validate';
import { quantityKind } from '../src/components/features/cost-estimator/quantity';
import { extrasEmailLines, normalizeIntlPhone, parseRequestExtras } from '../src/lib/scheduling/request';
import { site } from '../src/config/site';

// Monday 1 Dec 2025, 11:00 IST
const NOW = new Date('2025-12-01T05:30:00Z');
const mock = () => new MockAdapter({ hours: site.hours, now: () => NOW });

/** The clinic's real hours (docs/client/clinic-details.md): Mon–Sat 10:00–13:00 and 16:30–21:00, Sunday closed. */
const CLINIC_HOURS = {
  0: [],
  1: [['10:00', '13:00'], ['16:30', '21:00']],
  2: [['10:00', '13:00'], ['16:30', '21:00']],
  3: [['10:00', '13:00'], ['16:30', '21:00']],
  4: [['10:00', '13:00'], ['16:30', '21:00']],
  5: [['10:00', '13:00'], ['16:30', '21:00']],
  6: [['10:00', '13:00'], ['16:30', '21:00']],
} as const;

test.describe('scheduling', () => {
  test('dates are computed in clinic time', () => {
    expect(clinicToday(new Date('2025-12-01T19:00:00Z'))).toBe('2025-12-02'); // 00:30 IST next day
    expect(addDays('2025-12-31', 1)).toBe('2026-01-01');
    expect(weekday('2025-12-07')).toBe(0);
    expect(periodOf('11:45')).toBe('morning');
    expect(periodOf('12:00')).toBe('afternoon');
    expect(periodOf('17:00')).toBe('evening');
  });

  test('mock adapter: closed days, no past times, stable output', async () => {
    const days = await mock().getAvailability({ from: '2025-12-01', days: 7 });
    expect(days.map((d) => d.date)).toEqual(['2025-12-01', '2025-12-02', '2025-12-03', '2025-12-04', '2025-12-05', '2025-12-06', '2025-12-07']);
    for (const d of days) expect(d.closed).toBe(site.hours[weekday(d.date)].length === 0);
    // Today: nothing before 12:00 (11:00 now + 60 min lead time).
    for (const s of days[0].slots) expect(s.time >= '12:00').toBe(true);
    expect(await mock().getAvailability({ from: '2025-12-01', days: 7 })).toEqual(days);
  });

  test('mock adapter with the clinic’s split shift (10:00–13:00, 16:30–21:00)', async () => {
    const all = new MockAdapter({ hours: CLINIC_HOURS, takenShare: 0, now: () => NOW });
    const [, tue] = await all.getAvailability({ from: '2025-12-01', days: 7 });
    const times = tue.slots.map((s) => s.time);
    expect(times[0]).toBe('10:00');
    expect(times).toContain('12:45'); // last morning-shift slot ends at 13:00
    expect(times).not.toContain('13:00');
    expect(times).not.toContain('16:15');
    expect(times).toContain('16:30');
    expect(times.at(-1)).toBe('20:45'); // last slot ends at 21:00
    expect(times).toHaveLength(12 + 18);
    const periods = Object.groupBy(tue.slots, (s) => periodOf(s.time));
    expect(periods.morning).toHaveLength(8); // 10:00–11:45
    expect(periods.afternoon?.map((s) => s.time)).toEqual(['12:00', '12:15', '12:30', '12:45', '16:30', '16:45']);
    expect(periods.evening).toHaveLength(16); // 17:00–20:45
    const sunday = (await all.getAvailability({ from: '2025-12-07', days: 1 }))[0];
    expect(sunday).toEqual({ date: '2025-12-07', closed: true, slots: [] });
  });

  test('handler validates the query and never leaks other days', async () => {
    const call = (qs: string) => handleSlotsRequest(new Request(`https://x.test/api/slots?${qs}`), mock(), NOW);
    expect((await call('from=2025-12-01&days=3')).status).toBe(200);
    const body = await (await call('from=2025-12-01&days=3')).json();
    expect(body.days).toHaveLength(3);
    expect((await call('from=2025-11-30&days=3')).status).toBe(400); // in the past
    expect((await call('from=2025-12-01&days=30')).status).toBe(400);
    expect((await call('from=2025-12-01&days=3&dentist=../../etc')).status).toBe(400);
    expect((await call('from=2025-12-01&days=3&mode=phone')).status).toBe(400);
    const failing = { name: 'x', getAvailability: async () => Promise.reject(new Error('down')) };
    expect((await handleSlotsRequest(new Request('https://x.test/api/slots?days=3'), failing, NOW)).status).toBe(503);
  });

  test('http adapter rejects malformed payloads', () => {
    expect(() => parseAvailability({})).toThrow();
    expect(parseAvailability({ days: [{ date: '2025-12-01', slots: [{ id: 'a', time: '25:00' }, { id: 'b', time: '10:00' }] }] })[0].slots).toHaveLength(1);
  });
});

test.describe('analytics allowlist', () => {
  const ok = { name: 'call_tap', data: { place: 'sticky-bar' } };

  test('accepts only the documented shape (name + at most 2 properties)', () => {
    expect(parseEvent(ok)).toEqual(ok);
    expect(parseEvent({ name: 'form_submit', data: { place: 'page', form: 'book' } })).not.toBeNull();
    expect(parseEvent({ name: 'form_submit', data: { place: 'page' } })).toBeNull(); // form name required
    expect(parseEvent({ ...ok, data: { place: 'page', form: 'book' } })).toBeNull(); // form name only for form_submit
    expect(parseEvent({ ...ok, data: { place: 'page', name: 'Asha' } })).toBeNull(); // unknown property
    expect(parseEvent({ ...ok, data: { place: 'page', phone: '9876543210' } })).toBeNull();
    expect(parseEvent({ ...ok, url: '/book/?name=Asha' })).toBeNull(); // unknown top-level key
    expect(parseEvent({ ...ok, name: 'page_view' })).toBeNull();
    expect(parseEvent({ ...ok, data: { place: 'popup' } })).toBeNull();
    expect(parseEvent({ name: 'call_tap' })).toBeNull();
    expect(parseEvent([ok])).toBeNull();
  });

  test('paths lose query strings and odd characters', () => {
    expect(safePath('/book/?name=Asha&phone=98765')).toBe('/book/');
    expect(safePath('/Fees/#emi')).toBe('/fees/');
    expect(safePath('/search/asha@example.com')).toBe('/other/');
  });

  test('beforeSend URL: origin + safe path only; excluded pages dropped', () => {
    const ex = ['/register/'];
    expect(safeUrl('https://clinic.test/book/?name=Asha&phone=98765#top', ex)).toBe('https://clinic.test/book/');
    expect(safeUrl('https://clinic.test/hi/fees/', ex)).toBe('https://clinic.test/hi/fees/');
    expect(safeUrl('https://clinic.test/register/', ex)).toBeNull();
    expect(safeUrl('https://clinic.test/register/?step=2', ex)).toBeNull();
    expect(safeUrl('https://clinic.test/hi/register/', ex)).toBeNull();
    expect(safeUrl('https://clinic.test/a@b.com/', ex)).toBe('https://clinic.test/other/');
    expect(safeUrl('not a url', ex)).toBeNull();
  });
});

test.describe('request extras for /api/book', () => {
  test('parses V3 fields and rejects anything off-list', () => {
    const ok = parseRequestExtras({ type: 'video', slot: '2026-12-01T10:30+05:30', slot_label: 'Tuesday, 1 December, 10:30 am IST', timezone: 'Asia/Dubai', topic: 'reports' });
    expect(ok.ok).toBe(true);
    if (ok.ok) expect(extrasEmailLines(ok.data).join('\n')).toMatch(/VIDEO CONSULTATION[\s\S]*10:30 am IST[\s\S]*X-ray or scan reports[\s\S]*Asia\/Dubai/);
    expect(parseRequestExtras({}).ok).toBe(true);
    for (const bad of [{ type: 'phone' }, { slot: '2026-12-01 10:30' }, { timezone: 'Mars/Base' }, { topic: 'my tooth hurts' }, { arrive: '2026-12-10', leave: '2026-12-01' }, { contact_time: 'night' }]) {
      expect(parseRequestExtras(bad).ok, JSON.stringify(bad)).toBe(false);
    }
  });

  test('international numbers', () => {
    expect(normalizeIntlPhone('+971 50 123 4567')).toBe('+971501234567');
    expect(normalizeIntlPhone('0044 7700 900123')).toBe('+447700900123');
    expect(normalizeIntlPhone('98765 43210')).toBeNull();
  });
});

test.describe('form helpers', () => {
  test('Indian mobile numbers in common formats', () => {
    for (const n of ['9876543210', '98765 43210', '98765-43210', '+91 98765 43210', '+919876543210', '09876543210', '(+91) 98765-43210']) {
      expect(isIndianMobile(n), n).toBe(true);
    }
    for (const n of ['12345', '5876543210', '98765432100', '+44 7700 900123']) expect(isIndianMobile(n), n).toBe(false);
  });

  test('international numbers need a country code', () => {
    expect(isPhoneIntl('+971 50 123 4567')).toBe(true);
    expect(isPhoneIntl('+1 (415) 555-0100')).toBe(true);
    expect(isPhoneIntl('0044 7700 900123')).toBe(true);
    expect(isPhoneIntl('98765 43210')).toBe(true);
    expect(isPhoneIntl('050 123 4567')).toBe(false);
  });

  test('fee "per" text maps to the right quantity question', () => {
    expect(quantityKind('per tooth')).toBe('teeth');
    expect(quantityKind('प्रति दांत')).toBe('teeth');
    expect(quantityKind('per implant, with crown')).toBe('implants');
    expect(quantityKind('per jaw')).toBe('arches');
    expect(quantityKind('full course')).toBeNull();
    expect(quantityKind(undefined)).toBeNull();
  });
});
