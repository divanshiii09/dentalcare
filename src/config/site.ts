/**
 * SINGLE SOURCE OF TRUTH for clinic facts (name, phones, address, hours, ratings…).
 * Every page and component reads from here — never hard-code these values elsewhere,
 * so numbers can never contradict each other across pages.
 *
 * Values marked `CLIENT` are placeholders until the client supplies them.
 * The checklist of what we still need lives in progress.md → "Client inputs".
 */

/** 24h "HH:MM" open/close pair, in clinic local time (Asia/Kolkata). */
export type Interval = readonly [open: string, close: string];

/** 0 = Sunday … 6 = Saturday. An empty array means closed all day. */
export type WeekHours = Record<0 | 1 | 2 | 3 | 4 | 5 | 6, readonly Interval[]>;

const hours: WeekHours = {
  // CLIENT: placeholder split shift (morning + evening), Sunday closed.
  0: [],
  1: [['10:00', '14:00'], ['17:00', '20:00']],
  2: [['10:00', '14:00'], ['17:00', '20:00']],
  3: [['10:00', '14:00'], ['17:00', '20:00']],
  4: [['10:00', '14:00'], ['17:00', '20:00']],
  5: [['10:00', '14:00'], ['17:00', '20:00']],
  6: [['10:00', '14:00'], ['17:00', '20:00']],
};

export const site = {
  name: '[Clinic name]', // CLIENT
  legalName: '[Legal entity name]', // CLIENT
  /** Use "Dental clinic" unless the client meets DCI 8.10 "hospital" criteria (see CLAUDE.md). */
  kind: 'Dental clinic',
  url: 'https://example.com', // CLIENT (keep in sync with astro.config.mjs `site`)
  timeZone: 'Asia/Kolkata',

  locality: '[Locality]', // CLIENT
  city: '[City]', // CLIENT
  state: '[State]', // CLIENT
  stateDentalCouncil: '[State] State Dental Council', // CLIENT

  address: {
    line1: '[Building, floor, street]', // CLIENT
    locality: '[Locality]',
    city: '[City]',
    state: '[State]',
    pin: '000000', // CLIENT
    country: 'IN',
  },
  geo: { lat: 0, lng: 0 }, // CLIENT: exact Google Maps pin, 5 decimal places
  directionsUrl: 'https://www.google.com/maps', // CLIENT: "Get directions" link

  phone: { display: '+91 00000 00000', tel: '+910000000000' }, // CLIENT: appointments
  emergencyPhone: { display: '+91 00000 00001', tel: '+910000000001' }, // CLIENT
  /** Digits only, with country code, no "+" — used to build wa.me links. */
  whatsapp: '910000000000', // CLIENT: official WhatsApp Business number
  email: 'hello@example.com', // CLIENT

  hours,
  /** Front-desk promise shown after a booking request. */
  confirmWithin: { en: 'within 1 hour during clinic hours', hi: 'क्लिनिक के समय में 1 घंटे के अंदर' },

  /** Google rating is shown as number + count + link out. Never quote reviews, never add aggregateRating markup. */
  googleReviews: {
    rating: null as number | null, // CLIENT, e.g. 4.8
    count: null as number | null, // CLIENT, e.g. 312
    url: '', // CLIENT: Google Business Profile reviews link
  },

  languagesSpoken: ['English', 'Hindi'], // CLIENT
  paymentModes: ['UPI', 'Debit/credit cards', 'Cash'], // CLIENT

  grievanceOfficer: { name: '[Name]', email: 'privacy@example.com' }, // CLIENT (DPDP)

  /** Bump when facts on the site change; shown in the footer. */
  lastUpdated: '2026-11-30',
} as const;

export type Site = typeof site;
