/**
 * Maps the semantic icon keys used in V2 content (src/collections/library.ts → contentIcons)
 * to glyphs in src/components/ui/Icon.astro (V1's "scan first" kit: line tooth drawings plus
 * Lucide everyday icons). Content names WHAT the icon shows; change a glyph here, never in content.
 */
import type { ComponentProps } from 'astro/types';
import type Icon from '../ui/Icon.astro';
import type { contentIcons } from '../../collections/library';

type ContentIcon = (typeof contentIcons)[number];
export type Glyph = ComponentProps<typeof Icon>['name'];

export const contentIconGlyph: Record<ContentIcon, Glyph> = {
  // teeth and treatments
  tooth: 'tooth',
  'tooth-chipped': 'toothBroken',
  'tooth-gap': 'toothMissing',
  filling: 'filling',
  crown: 'crown',
  'root-canal': 'rootCanal',
  implant: 'implant',
  bridge: 'crown',
  denture: 'denture',
  braces: 'braces',
  aligner: 'braces',
  gums: 'gums',
  child: 'toothChild',
  xray: 'scan',
  exam: 'checkup',
  extraction: 'extraction',
  whitening: 'whitening',
  // first aid and home care
  rinse: 'droplet',
  'salt-rinse': 'droplet',
  'keep-piece': 'package',
  'cold-pack': 'snowflake',
  pressure: 'bandage',
  medicine: 'pill',
  brush: 'toothbrush',
  floss: 'toothbrush',
  'soft-food': 'utensils',
  'chew-other-side': 'utensils',
  'no-straw': 'alert',
  'no-smoking': 'alert',
  'no-hot': 'thermometer',
  'head-up': 'clock',
  wax: 'package',
  water: 'droplet',
  // visit and admin
  clock: 'clock',
  calendar: 'calendar',
  call: 'phone',
  estimate: 'receipt',
  check: 'check',
  alert: 'alert',
  family: 'user',
  list: 'clipboardCheck',
  question: 'info',
};

/** Icon for each problem page (hub tiles), matching V1's tooth set. */
export const problemGlyph: Record<string, Glyph> = {
  'tooth-pain': 'toothPain',
  'broken-tooth': 'toothBroken',
  'missing-teeth': 'toothMissing',
  gums: 'gums',
  alignment: 'braces',
  child: 'toothChild',
  'check-up': 'checkup',
  urgent: 'alert',
};

/** Icon for each treatment id (aftercare hub tiles). */
export const treatmentGlyph: Record<string, Glyph> = {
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
};
