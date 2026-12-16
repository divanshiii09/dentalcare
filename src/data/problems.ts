/**
 * The 8 "What brings you in today?" problems (homepage router + Treatments menu column).
 * Keys are fixed (CLAUDE.md → Fixed ids) so V2's /problems/<key>/ pages line up.
 *
 * Tiles, the Treatments mega-menu and the mobile menu link to V2's problem pages
 * (/problems/<key>/). `urgent` → /problems/urgent/ (call-first page, red outline on the tile).
 */
import type { Lang } from '../i18n/ui';

export const problemKeys = [
  'tooth-pain',
  'broken-tooth',
  'missing-teeth',
  'gums',
  'alignment',
  'child',
  'check-up',
  'urgent',
] as const;

export type ProblemKey = (typeof problemKeys)[number];

export const problemLabels: Record<Lang, Record<ProblemKey, string>> = {
  en: {
    'tooth-pain': 'Tooth pain or sensitivity',
    'broken-tooth': 'Broken or chipped tooth',
    'missing-teeth': 'Missing teeth',
    gums: 'Bleeding or swollen gums',
    alignment: 'Crooked or gapped teeth',
    child: "My child's teeth",
    'check-up': 'Check-up & cleaning',
    urgent: 'Urgent: severe pain, swelling or injury',
  },
  hi: {
    'tooth-pain': 'दांत में दर्द या झनझनाहट',
    'broken-tooth': 'टूटा या कटा हुआ दांत',
    'missing-teeth': 'दांत नहीं हैं',
    gums: 'मसूड़ों से ख़ून या सूजन',
    alignment: 'टेढ़े या दूर-दूर दांत',
    child: 'मेरे बच्चे के दांत',
    'check-up': 'जाँच और सफ़ाई',
    urgent: 'तुरंत: तेज़ दर्द, सूजन या चोट',
  },
};

/** One plain line under each heading on the treatments hub. */
export const problemIntros: Record<Exclude<ProblemKey, 'urgent'>, string> = {
  'tooth-pain':
    'Pain, or a sharp twinge with hot, cold or sweet food, usually means decay, a crack or an exposed root. The dentist finds the cause first, then explains the choices.',
  'broken-tooth': 'A chipped or cracked tooth can often be repaired. What is needed depends on how much of the tooth is left.',
  'missing-teeth': 'A gap can be filled with an implant, a bridge or a denture. Each has different costs, visits and care needs.',
  gums: 'Gums that bleed when you brush, or look red and puffy, are usually a sign of gum disease. It is easier to treat early.',
  alignment: 'Crooked, crowded or gapped teeth can be moved with braces or clear aligners after an orthodontic assessment.',
  child: 'Check-ups, fluoride and sealants for children, and treatment for milk teeth, at a pace that suits your child.',
  'check-up': 'A routine examination and professional cleaning every 6–12 months, as your dentist advises.',
};

export function problemHref(key: ProblemKey): string {
  return `/problems/${key}/`;
}

/** The problems hub ("All concerns"). */
export const problemsHub = '/problems/';

/**
 * "Scan first" (2026-12-16): one line icon per problem, for icon tiles (homepage router;
 * V2 may reuse them). `urgent` uses the alert icon and the red tile tone.
 */
export const problemIcons = {
  'tooth-pain': 'toothPain',
  'broken-tooth': 'toothBroken',
  'missing-teeth': 'toothMissing',
  gums: 'gums',
  alignment: 'braces',
  child: 'toothChild',
  'check-up': 'checkup',
  urgent: 'alert',
} as const satisfies Record<ProblemKey, string>;

/** Tile labels: 1–2 words, for icon tiles. The longer `problemLabels` stay for menus and headings. */
export const problemTileLabels: Record<Lang, Record<ProblemKey, string>> = {
  en: {
    'tooth-pain': 'Tooth pain',
    'broken-tooth': 'Broken tooth',
    'missing-teeth': 'Missing teeth',
    gums: 'Gums',
    alignment: 'Crooked teeth',
    child: 'My child',
    'check-up': 'Check-up',
    urgent: 'Urgent',
  },
  // HINDI REVIEW
  hi: {
    'tooth-pain': 'दांत दर्द',
    'broken-tooth': 'टूटा दांत',
    'missing-teeth': 'दांत नहीं हैं',
    gums: 'मसूड़े',
    alignment: 'टेढ़े दांत',
    child: 'मेरा बच्चा',
    'check-up': 'जाँच',
    urgent: 'तुरंत मदद',
  },
};
