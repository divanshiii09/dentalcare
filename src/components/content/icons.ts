/**
 * Maps the semantic icon keys used in V2 content (src/collections/library.ts → contentIcons)
 * to glyphs in src/components/ui/Icon.astro.
 *
 * PHASE 1 (temporary): only the glyphs Icon.astro has today, so most dental keys share the
 * tooth glyph. Phase 2 points these at V1's line tooth icons; content never changes.
 */
import type { contentIcons } from '../../collections/library';

type ContentIcon = (typeof contentIcons)[number];
type Glyph = 'tooth' | 'clock' | 'calendar' | 'phone' | 'fileText' | 'check' | 'alert' | 'user' | 'info' | 'clipboardCheck' | 'image' | 'shield';

export const contentIconGlyph: Record<ContentIcon, Glyph> = {
  tooth: 'tooth', 'tooth-chipped': 'tooth', 'tooth-gap': 'tooth', filling: 'tooth', crown: 'tooth',
  'root-canal': 'tooth', implant: 'tooth', bridge: 'tooth', denture: 'tooth', braces: 'tooth',
  aligner: 'tooth', gums: 'tooth', child: 'user', xray: 'image', exam: 'clipboardCheck',
  rinse: 'info', 'salt-rinse': 'info', 'keep-piece': 'tooth', 'cold-pack': 'info', pressure: 'info',
  medicine: 'info', brush: 'check', floss: 'check', 'soft-food': 'check', 'chew-other-side': 'tooth',
  'no-straw': 'alert', 'no-smoking': 'alert', 'no-hot': 'alert', 'head-up': 'info', wax: 'info',
  water: 'info', clock: 'clock', calendar: 'calendar', call: 'phone', estimate: 'fileText',
  check: 'check', alert: 'alert', family: 'user', list: 'fileText', question: 'info',
};
