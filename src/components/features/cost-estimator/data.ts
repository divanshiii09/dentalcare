/**
 * Fee ranges for the cost estimator, read from the `treatments` collection (V1 owns the entries,
 * so the estimator always matches the Fees page and treatment pages).
 *
 * Fee NUMBERS come only from English entries: local-language entries (src/content/treatments/hi/)
 * carry no fee by design (V2 schema), and their pages read the English numbers too. On Hindi pages
 * only the labels change: names/units from src/data/treatments-hi.ts (the same names as the Hindi
 * fee table), then the Hindi entry's title, then the English title.
 *
 * Until V1's treatment entries exist, SAMPLE_FEES below is used and the widget says so on screen.
 */
import { getCollection } from 'astro:content';
import { treatmentsHi } from '../../../data/treatments-hi';
import type { Lang } from '../../../i18n/ui';
import { quantityKind, type EstimatorItem, type QuantityKind } from './quantity';

export { quantityKind, type EstimatorItem, type QuantityKind };

type Sample = { id: string; title: Record<Lang, string>; from: number; to: number | null; per: Record<Lang, string> | null };

/**
 * CLIENT: SAMPLE ranges for layout only, based on what Indian peers publish (report §4). Replaced
 * automatically by the clinic's own fees once src/content/treatments/*.md exist.
 */
const SAMPLE_FEES: Sample[] = [
  { id: 'checkup-cleaning', title: { en: 'Check-up and cleaning', hi: 'जाँच और सफ़ाई' }, from: 800, to: 2000, per: null },
  { id: 'fillings', title: { en: 'Fillings', hi: 'फ़िलिंग' }, from: 1000, to: 2500, per: { en: 'per tooth', hi: 'प्रति दांत' } },
  { id: 'root-canal-treatment', title: { en: 'Root canal treatment (RCT)', hi: 'रूट कैनाल ट्रीटमेंट (RCT)' }, from: 5500, to: 12500, per: { en: 'per tooth', hi: 'प्रति दांत' } },
  { id: 'extraction-wisdom-teeth', title: { en: 'Tooth removal and wisdom teeth', hi: 'दांत निकालना और अक़्ल दाढ़' }, from: 800, to: 8000, per: { en: 'per tooth', hi: 'प्रति दांत' } },
  { id: 'dental-implants', title: { en: 'Dental implants', hi: 'डेंटल इम्प्लांट' }, from: 25000, to: 55000, per: { en: 'per implant, with crown', hi: 'प्रति इम्प्लांट, क्राउन सहित' } },
  { id: 'crowns-bridges', title: { en: 'Crowns and bridges', hi: 'क्राउन और ब्रिज' }, from: 3500, to: 15000, per: { en: 'per tooth', hi: 'प्रति दांत' } },
  { id: 'dentures', title: { en: 'Dentures', hi: 'डेंचर (नकली दांत)' }, from: 8000, to: 25000, per: { en: 'per jaw', hi: 'प्रति जबड़ा' } },
  { id: 'braces-aligners', title: { en: 'Braces and aligners', hi: 'ब्रेसेस और अलाइनर' }, from: 30000, to: 150000, per: { en: 'full course', hi: 'पूरा कोर्स' } },
  { id: 'gum-treatment', title: { en: 'Gum treatment', hi: 'मसूड़ों का इलाज' }, from: 3000, to: 8000, per: { en: 'per jaw', hi: 'प्रति जबड़ा' } },
  { id: 'childrens-dentistry', title: { en: "Children's dentistry", hi: 'बच्चों के दांतों का इलाज' }, from: 500, to: 2500, per: { en: 'per visit', hi: 'प्रति विज़िट' } },
  { id: 'teeth-whitening', title: { en: 'Teeth whitening', hi: 'दांतों की सफ़ेदी (व्हाइटनिंग)' }, from: 6000, to: 15000, per: null },
];

export async function getEstimatorItems(lang: Lang): Promise<{ items: EstimatorItem[]; sample: boolean }> {
  const all = await getCollection('treatments', (e) => !e.data.draft);
  const english = all.filter((e) => e.data.lang === 'en' && e.data.fee).sort((a, b) => a.data.order - b.data.order);

  if (english.length) {
    // Local-language entries live in <lang>/<id>.md → id "<lang>/<id>"; used for titles only.
    const localTitles = new Map(
      all.filter((e) => lang !== 'en' && e.data.lang === lang).map((e) => [e.id.replace(/^[a-z]{2}\//, ''), e.data.title]),
    );
    return {
      sample: false,
      items: english.map((e) => {
        const fee = e.data.fee!;
        const hi = lang === 'hi' ? treatmentsHi[e.id] : undefined;
        return {
          id: e.id,
          title: lang === 'en' ? e.data.title : (hi?.name ?? localTitles.get(e.id) ?? e.data.title),
          from: fee.from,
          to: fee.to ?? null,
          per: lang === 'en' ? (fee.per ?? null) : (hi?.per ?? fee.per ?? null),
          includes: lang === 'en' ? (fee.includes ?? null) : (hi?.includes ?? null),
          // The quantity question follows the English unit, so both languages ask the same thing.
          quantity: quantityKind(fee.per),
        };
      }),
    };
  }

  return {
    sample: true,
    items: SAMPLE_FEES.map((s) => ({
      id: s.id,
      title: s.title[lang],
      from: s.from,
      to: s.to,
      per: s.per?.[lang] ?? null,
      includes: null,
      quantity: quantityKind(s.per?.en),
    })),
  };
}

export function formatInr(amount: number, lang: Lang): string {
  return new Intl.NumberFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatRange(from: number, to: number | null, lang: Lang): string {
  return to === null || to === from ? formatInr(from, lang) : `${formatInr(from, lang)} – ${formatInr(to, lang)}`;
}
