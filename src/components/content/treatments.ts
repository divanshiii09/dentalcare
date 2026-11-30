/**
 * Treatment names for V2 pages (problem pages, aftercare guides, Learn articles).
 *
 * V1 owns the treatments collection. Until it is merged, this fallback list supplies
 * the plain names; once V1's entries exist, their title, summary and fee range win
 * automatically (getEntry returns undefined for a missing entry). Ids are fixed in CLAUDE.md.
 */
import { getEntry } from 'astro:content';

export const treatmentFallback: Record<string, { title: string; summary: string }> = {
  'checkup-cleaning': {
    title: 'Check-up and cleaning',
    summary: 'An examination of your teeth and gums, with scaling and polishing to remove hardened deposits.',
  },
  fillings: {
    title: 'Fillings',
    summary: 'Repairing a tooth with a cavity or a small break, usually in one visit.',
  },
  'root-canal-treatment': {
    title: 'Root canal treatment (RCT)',
    summary: 'Cleaning out infected or inflamed nerve tissue inside a tooth so the tooth can be kept.',
  },
  'extraction-wisdom-teeth': {
    title: 'Tooth extraction and wisdom teeth',
    summary: 'Removing a tooth that cannot be saved, or a wisdom tooth that is causing problems.',
  },
  'dental-implants': {
    title: 'Dental implants',
    summary: 'A titanium post placed in the jawbone to hold a replacement tooth, bridge or denture.',
  },
  'crowns-bridges': {
    title: 'Crowns and bridges',
    summary: 'A cap that covers a weak or broken tooth, or a fixed bridge that fills a gap.',
  },
  dentures: {
    title: 'Dentures',
    summary: 'Removable replacement teeth, for a few missing teeth or a full set.',
  },
  'braces-aligners': {
    title: 'Braces and clear aligners',
    summary: 'Straightening crooked or gapped teeth with fixed braces or removable clear trays.',
  },
  'gum-treatment': {
    title: 'Gum treatment',
    summary: 'Treating bleeding, swollen or receding gums, from deep cleaning to gum procedures.',
  },
  'childrens-dentistry': {
    title: "Children's dentistry",
    summary: 'Check-ups, fluoride, sealants and fillings for babies, children and teenagers.',
  },
  'teeth-whitening': {
    title: 'Teeth whitening',
    summary: 'Lightening the colour of natural teeth with a supervised whitening treatment.',
  },
};

export interface TreatmentCard {
  id: string;
  href: string;
  title: string;
  summary: string;
  /** Present only once V1's treatments collection has this entry. */
  fee?: { from: number; to?: number; per?: string };
}

export async function getTreatmentCards(ids: readonly string[]): Promise<TreatmentCard[]> {
  return Promise.all(
    ids.map(async (id) => {
      const entry = await getEntry('treatments', id).catch(() => undefined);
      const fallback = treatmentFallback[id];
      return {
        id,
        href: `/treatments/${id}/`,
        title: entry?.data.title ?? fallback?.title ?? id,
        summary: entry?.data.summary ?? fallback?.summary ?? '',
        fee: entry?.data.fee,
      };
    }),
  );
}

export async function getTreatmentName(id: string): Promise<string> {
  const [card] = await getTreatmentCards([id]);
  return card.title;
}

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

/** "₹5,500–₹12,500 per tooth" */
export function formatFee(fee: NonNullable<TreatmentCard['fee']>): string {
  const range = fee.to ? `${inr(fee.from)}–${inr(fee.to)}` : `from ${inr(fee.from)}`;
  return fee.per ? `${range} ${fee.per}` : range;
}
