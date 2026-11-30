/** Shared bits for the Learn section. */
import type { CollectionEntry } from 'astro:content';

type Audience = CollectionEntry<'learn'>['data']['audience'];

/** Label shown above a Learn title. Patient articles carry none (they're the default). */
export const audienceLabel: Record<Audience, string | null> = {
  patient: null,
  parent: 'For parents',
  caregiver: 'For families and caregivers',
};
