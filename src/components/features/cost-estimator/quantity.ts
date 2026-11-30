/** Estimator item shape and the fee "per" → quantity mapping (no Astro imports, so unit tests can load it). */
export type QuantityKind = 'teeth' | 'implants' | 'arches' | 'visits' | 'units' | null;

export interface EstimatorItem {
  id: string;
  title: string;
  from: number;
  to: number | null;
  per: string | null;
  includes: string | null;
  quantity: QuantityKind;
}

/** Maps the free-text `fee.per` ("per tooth", "प्रति दांत"…) to a quantity question. */
export function quantityKind(per: string | null | undefined): QuantityKind {
  if (!per) return null;
  const p = per.toLowerCase();
  if (/implant|इम्प्लांट/.test(p)) return 'implants';
  if (/tooth|teeth|दांत|दाँत/.test(p)) return 'teeth';
  if (/arch|jaw|जबड़/.test(p)) return 'arches';
  if (/visit|sitting|session|विज़िट|सिटिंग/.test(p)) return 'visits';
  if (/unit|each|प्रति/.test(p)) return 'units';
  return null;
}
