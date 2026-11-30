/**
 * Client-safe formatting for V3 widgets. Mirrors formatTime() in src/lib/hours.ts but imports nothing,
 * so feature scripts never share a chunk with the layout's own scripts.
 */
export function clockTime(hhmm: string, lang: 'en' | 'hi'): string {
  const [h, m] = hhmm.split(':').map(Number);
  return new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(2000, 0, 1, h, m)));
}
