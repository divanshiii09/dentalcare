/** Small formatting helpers shared by V2 content pages. */
import type { CollectionEntry } from 'astro:content';
import { site } from '../../config/site';

type Dentist = CollectionEntry<'dentists'>['data'];

/** "30 Nov 2026", in clinic time. */
export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: site.timeZone });
}

/** "2026-11-30" for JSON-LD and <time datetime>. */
export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Recognised degrees only, e.g. "BDS, MDS (Endodontics)". Memberships never go here (DCI 3.4.2). */
export function degrees(dentist: Dentist): string {
  return dentist.qualifications.map((q) => (q.branch ? `${q.degree} (${q.branch})` : q.degree)).join(', ');
}

/** "[State] State Dental Council Reg. No. [A-00000]" (DCI 3.4.1). */
export function registration(dentist: Dentist): string {
  return `${dentist.council} Reg. No. ${dentist.registrationNumber}`;
}

/** Reading time at a relaxed 200 words a minute. */
export function readingMinutes(markdown = ''): number {
  const words = markdown.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
