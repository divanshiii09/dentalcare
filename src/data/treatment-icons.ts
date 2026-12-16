/**
 * "Scan first" (2026-12-16): one line icon and a 1–3 word tile name per treatment id
 * (CLAUDE.md → Fixed ids). Used by the homepage tiles, the treatments hub, the treatment
 * template's option cards and the menu. Icons are language-neutral, so Hindi pages use them too.
 */
import type { Lang } from '../i18n/ui';

export const treatmentIcons = {
  'checkup-cleaning': 'checkup',
  fillings: 'filling',
  'root-canal-treatment': 'rootCanal',
  'extraction-wisdom-teeth': 'extraction',
  'dental-implants': 'implant',
  'crowns-bridges': 'crown',
  dentures: 'denture',
  'braces-aligners': 'braces',
  'gum-treatment': 'gums',
  'childrens-dentistry': 'toothChild',
  'teeth-whitening': 'whitening',
} as const;

export type TreatmentId = keyof typeof treatmentIcons;

export function treatmentIcon(id: string) {
  return treatmentIcons[id as TreatmentId] ?? 'tooth';
}

/** Tile names (1–3 words). Page titles and menus keep the full `title`. */
export const treatmentTileNames: Record<Lang, Record<TreatmentId, string>> = {
  en: {
    'checkup-cleaning': 'Check-up & cleaning',
    fillings: 'Fillings',
    'root-canal-treatment': 'Root canal',
    'extraction-wisdom-teeth': 'Extraction',
    'dental-implants': 'Implants',
    'crowns-bridges': 'Crowns & bridges',
    dentures: 'Dentures',
    'braces-aligners': 'Braces & aligners',
    'gum-treatment': 'Gum treatment',
    'childrens-dentistry': "Children's teeth",
    'teeth-whitening': 'Whitening',
  },
  // HINDI REVIEW
  hi: {
    'checkup-cleaning': 'जाँच और सफ़ाई',
    fillings: 'फ़िलिंग',
    'root-canal-treatment': 'रूट कैनाल',
    'extraction-wisdom-teeth': 'दांत निकालना',
    'dental-implants': 'इम्प्लांट',
    'crowns-bridges': 'कैप और ब्रिज',
    dentures: 'डेन्चर',
    'braces-aligners': 'ब्रेसेस',
    'gum-treatment': 'मसूड़ों का इलाज',
    'childrens-dentistry': 'बच्चों के दांत',
    'teeth-whitening': 'दांत सफ़ेद करना',
  },
};
