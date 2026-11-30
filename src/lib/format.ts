import type { Lang } from '../i18n/ui';

/** ₹ with Indian digit grouping: 150000 → "₹1,50,000". */
export function inr(n: number): string {
  return `₹${new Intl.NumberFormat('en-IN').format(n)}`;
}

/** "₹5,500 – ₹12,500" or "From ₹45,000" / "₹45,000 से". */
export function feeRange(fee: { from: number; to?: number }, lang: Lang = 'en'): string {
  if (fee.to && fee.to !== fee.from) return `${inr(fee.from)} – ${inr(fee.to)}`;
  return lang === 'hi' ? `${inr(fee.from)} से` : `From ${inr(fee.from)}`;
}

/** "30 Nov 2026" (en-IN) / "30 नव॰ 2026" (hi-IN). */
export function formatDate(d: Date | string, lang: Lang = 'en'): string {
  return new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(typeof d === 'string' ? new Date(d) : d);
}

/** ISO date (YYYY-MM-DD) for JSON-LD and <time datetime>. */
export function isoDate(d: Date | string): string {
  return (typeof d === 'string' ? new Date(d) : d).toISOString().slice(0, 10);
}
