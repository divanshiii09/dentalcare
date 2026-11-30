/** Small helpers over the content collections, so pages stay consistent. */
import { getCollection, type CollectionEntry } from 'astro:content';

type Lang = 'en' | 'hi';

/** Published treatments in one language, in menu order. Hindi entries live in treatments/hi/. */
export async function getTreatments(lang: Lang = 'en') {
  const all = await getCollection('treatments', (t) => !t.data.draft && t.data.lang === lang);
  return all.sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title));
}

/** Treatments sorted A–Z by title. */
export function alphabetical(list: CollectionEntry<'treatments'>[]) {
  return [...list].sort((a, b) => a.data.title.localeCompare(b.data.title));
}

/** URL slug of an entry (strips the hi/ folder prefix). */
export const slugOf = (id: string) => id.replace(/^hi\//, '');

export async function getDentists() {
  const all = await getCollection('dentists', (d) => d.data.lang === 'en');
  return all.sort((a, b) => a.data.order - b.data.order || a.data.name.localeCompare(b.data.name));
}

/** "BDS, MDS (Endodontics)" — recognised degrees only, never memberships (DCI 3.4.2). */
export function degreesLine(d: CollectionEntry<'dentists'>) {
  return d.data.qualifications.map((q) => (q.branch ? `${q.degree} (${q.branch})` : q.degree)).join(', ');
}

/** "[Council] Reg. No. A-12345" */
export function registrationLine(d: CollectionEntry<'dentists'>) {
  return `${d.data.council} Reg. No. ${d.data.registrationNumber}`;
}

let aftercareCache: CollectionEntry<'aftercare'>[] | undefined;
/** V2's aftercare guide for a treatment, if one exists (the link appears automatically after the V2 merge). */
export async function aftercareFor(treatmentId: string) {
  aftercareCache ??= await getCollection('aftercare', (a) => a.data.lang === 'en' && !a.data.draft);
  return aftercareCache.find((a) => a.data.treatment === treatmentId);
}
