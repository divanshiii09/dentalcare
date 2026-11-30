/**
 * Feature flags. V3 features ship "dark" (false) until the client and the
 * clinic's systems are ready. Turning a flag on must never require editing
 * V1/V2 pages — flagged features render through their own components/pages.
 */
export const features = {
  /** Real-time slot picker wired to the clinic's practice-management software (V3). */
  slotPicker: false,
  /** Video consultation option for out-of-town / NRI patients (V3). */
  videoConsult: false,
  /** International / NRI patients page with time-zone field (V3, only if the client serves them). */
  internationalPage: false,
  /** Secure pre-visit registration form (V3, needs a DPDP-grade data flow). */
  preVisitForm: false,
  /** Factual fee-range estimator with disclaimers (V3). */
  costEstimator: false,
  /** Cookieless Cloudflare Web Analytics beacon (V3 wires the token). */
  analytics: false,
} as const;

export type FeatureFlag = keyof typeof features;
