/**
 * Typical visits per treatment for /international/, read from the treatments collection
 * (keyFacts.visits / keyFacts.timePerVisit, owned by V1). SAMPLE rows are used until V1's entries exist.
 */
import { getCollection } from 'astro:content';

export interface VisitFact {
  id: string;
  title: string;
  visits: string;
  timePerVisit: string;
}

// CLIENT: sample figures for layout only; replaced automatically by src/content/treatments/*.md.
const SAMPLE: VisitFact[] = [
  { id: 'checkup-cleaning', title: 'Check-up and cleaning', visits: '1 visit', timePerVisit: '30–45 minutes' },
  { id: 'fillings', title: 'Fillings', visits: '1 visit', timePerVisit: '30–60 minutes' },
  { id: 'root-canal-treatment', title: 'Root canal treatment (RCT)', visits: '1–3 visits', timePerVisit: '45–90 minutes' },
  { id: 'extraction-wisdom-teeth', title: 'Tooth removal and wisdom teeth', visits: '1 visit + a check after 7 days', timePerVisit: '30–60 minutes' },
  { id: 'crowns-bridges', title: 'Crowns and bridges', visits: '2 visits, 5–7 days apart', timePerVisit: '45–60 minutes' },
  { id: 'dental-implants', title: 'Dental implants', visits: '2 stages, 3–6 months apart', timePerVisit: '60–90 minutes' },
  { id: 'dentures', title: 'Dentures', visits: '4–5 visits over 2–3 weeks', timePerVisit: '30–45 minutes' },
  { id: 'braces-aligners', title: 'Braces and aligners', visits: 'Check-ups every 4–8 weeks for 12–24 months', timePerVisit: '20–30 minutes' },
  { id: 'gum-treatment', title: 'Gum treatment', visits: '1–4 visits', timePerVisit: '45–60 minutes' },
  { id: 'teeth-whitening', title: 'Teeth whitening', visits: '1 visit', timePerVisit: '60–90 minutes' },
];

export async function getVisitFacts(): Promise<{ visits: VisitFact[]; sample: boolean }> {
  const entries = (await getCollection('treatments', (e) => e.data.lang === 'en' && !e.data.draft)).sort(
    (a, b) => a.data.order - b.data.order,
  );
  if (!entries.length) return { visits: SAMPLE, sample: true };
  return {
    sample: false,
    visits: entries.map((e) => ({ id: e.id, title: e.data.title, visits: e.data.keyFacts.visits, timePerVisit: e.data.keyFacts.timePerVisit })),
  };
}
