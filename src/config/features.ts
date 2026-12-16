/**
 * Feature flags. V3 features ship "dark" (false) until the client and the
 * clinic's systems are ready. Turning a flag on must never require editing
 * V1/V2 pages — flagged features render through their own components/pages.
 *
 * With every flag off the built site is byte-for-byte what V1/V2 produce:
 * flagged routes are not generated at all and flagged components render nothing.
 *
 * Server-side only: never import this file from a client <script>. Components
 * pass what the browser needs through data attributes.
 */
const defaults = {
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
  /** Cookieless Vercel Web Analytics: page views + call / WhatsApp / form / directions tap events (V3). */
  analytics: false,
  /** Decap CMS at /admin/ for the clinic to edit content and settings (needs the GitHub OAuth proxy, docs/v3/cms.md). */
  cms: false,
};

export type FeatureFlag = keyof typeof defaults;
export const featureFlags = Object.keys(defaults) as FeatureFlag[];

/**
 * Build-time override for previews and tests ONLY (e.g. `V3_FEATURES=all npm run build`):
 *   all                          → every flag on
 *   none                         → every flag off
 *   slotPicker,costEstimator     → exactly these on, the rest off
 * Never set V3_FEATURES in the production environment; change `defaults` instead.
 */
function fromEnv(): Partial<Record<FeatureFlag, boolean>> {
  const raw = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.V3_FEATURES;
  if (!raw) return {};
  const value = raw.trim();
  if (value === 'all' || value === 'none') {
    return Object.fromEntries(featureFlags.map((f) => [f, value === 'all']));
  }
  const wanted = new Set(value.split(',').map((s) => s.trim()));
  for (const name of wanted) {
    if (!featureFlags.includes(name as FeatureFlag)) throw new Error(`V3_FEATURES: unknown flag "${name}"`);
  }
  return Object.fromEntries(featureFlags.map((f) => [f, wanted.has(f)]));
}

export const features: Readonly<Record<FeatureFlag, boolean>> = { ...defaults, ...fromEnv() };

export const anyFeatureOn = featureFlags.some((f) => features[f]);

/**
 * Per-feature settings. Values marked CLIENT are placeholders until the clinic supplies them.
 * Clinic facts (name, phones, hours…) still come from src/config/site.ts — never repeat them here.
 */
export const featureSettings = {
  /** Where the request forms on /video-consult/ and /international/ post. Must match V1's booking function route. */
  requestEndpoint: '/api/book', // V1: keep in sync with V1's /api/book function

  slotPicker: {
    /**
     * 'mock'  → sample availability generated in the browser from the clinic hours (design/testing only;
     *           a visible "sample times" notice is shown).
     * 'http'  → GET `endpoint` (V1's Vercel Function wrapping the clinic's practice-management software).
     */
    adapter: 'mock' as 'mock' | 'http',
    endpoint: '/api/slots',
    /** How many days of tabs to show, starting today (clinic time). */
    days: 7,
    /** Length of one slot in minutes (CLIENT: match the clinic diary). */
    slotMinutes: 15,
    /** Don't show slots that start sooner than this many minutes from now. */
    leadMinutes: 60,
  },

  videoConsult: {
    fee: null as number | null, // CLIENT: video consultation fee in ₹
    durationMinutes: 15, // CLIENT
    platform: '[Video app]', // CLIENT: e.g. "Google Meet" or "WhatsApp video call"
    recorded: false, // CLIENT: confirm calls are not recorded
  },

  costEstimator: {
    /** Upper limit for "How many teeth / implants…" steppers. */
    maxQuantity: 8,
  },

  preVisitForm: {
    /**
     * Where the registration posts. `null` = NOT LIVE: the form validates and shows a review
     * summary but sends nothing. Do not set this until every item in docs/v3/pre-visit-data-flow.md
     * is done.
     */
    endpoint: null as string | null,
    /** CLIENT: how long the dental record (including this form) is kept. DCI minimum is 3 years. */
    retention: '[3 years after your last visit]',
  },

  analytics: {
    /**
     * Vercel Web Analytics script, served from the site's own domain once Web Analytics is enabled
     * for the Vercel project (and the site redeployed). CLIENT/TODO before go-live: if the project's
     * Analytics tab shows a project-specific script path in its HTML snippet, put that path here.
     * Tap events need the Pro plan; on Hobby only page views are counted. docs/v3/analytics.md
     */
    scriptSrc: '/_vercel/insights/script.js',
    /** Pages that never load analytics at all. */
    excludePaths: ['/register/'],
  },
} as const;
