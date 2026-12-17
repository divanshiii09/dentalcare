/**
 * The clinic facts the desk needs (name, phone, address, map link, opening hours). They come from
 * src/config/site.ts: the desk page writes them into a small JSON block (`#desk-clinic` in
 * src/pages/desk/index.astro), so the desk script doesn't carry the whole site config.
 */
import type { WeekHours } from '../../../config/site';

export interface DeskClinic {
  name: string;
  /** Display form, e.g. "+91 96221 72998". */
  phone: string;
  map: string;
  address: string;
  hours: WeekHours;
}

export const clinic: DeskClinic = JSON.parse(document.getElementById('desk-clinic')!.textContent!);
