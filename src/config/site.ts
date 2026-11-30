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
  kindHi: 'डेंटल क्लिनिक',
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
  whatsappDisplay: '+91 00000 00000', // CLIENT: same number, formatted for reading
  email: 'hello@example.com', // CLIENT

  hours,
  /** Public-holiday and other exceptions, shown under every hours table. */
  holidayNote: {
    en: 'Public holidays: [closed on Republic Day, Independence Day, Diwali, Holi — CLIENT to confirm]. Holiday hours are posted on Google.',
    hi: 'सार्वजनिक छुट्टियाँ: [गणतंत्र दिवस, स्वतंत्रता दिवस, दिवाली, होली पर बंद — क्लाइंट पुष्टि करें]। छुट्टियों का समय Google पर दिया जाता है।',
  }, // CLIENT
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

  /**
   * Consultation and diagnostic fees in INR. CLIENT: placeholders taken from the peer
   * ranges in report §4 (₹500 consultation incl. RVG X-ray is the common pattern).
   * Treatment fee ranges live in each treatment's frontmatter (src/content/treatments/).
   */
  fees: {
    consultation: 500, // CLIENT
    xray: 300, // CLIENT: per digital X-ray (RVG) when one is needed beyond the consultation
    /** DCI 5.7.1 — shown next to every fee. */
    estimateLine: {
      en: 'Final cost after examination; you get a written estimate before treatment starts.',
      hi: 'आख़िरी ख़र्च जाँच के बाद तय होता है; इलाज शुरू होने से पहले आपको लिखित अनुमान दिया जाता है।',
    },
    lastUpdated: '2026-11-30', // CLIENT: bump whenever the fee list changes
  },
  /** EMI partner. Never "no-cost EMI" (report §6). Set to null if the clinic offers no EMI. */
  emiLender: '[lender]' as string | null, // CLIENT
  /** Shown before the booking request if the clinic has one (report §5). */
  cancellationPolicy: null as { en: string; hi: string } | null, // CLIENT

  /** Clinical-establishment registration, only if the state requires one (footer). */
  establishmentRegistration: '[Clinical establishment registration no.]' as string | null, // CLIENT

  /** Landmark-based directions (Contact page, homepage "Visit us"). */
  landmarks: {
    en: [
      '[Nearest metro station] · [x] m walk', // CLIENT
      '[Bus stop name] · [x] m', // CLIENT
      '[Auto stand] · [x] m', // CLIENT
      'Opposite / next to [well-known landmark]', // CLIENT
    ],
    hi: [
      '[नज़दीकी मेट्रो स्टेशन] · [x] मीटर पैदल',
      '[बस स्टॉप] · [x] मीटर',
      '[ऑटो स्टैंड] · [x] मीटर',
      '[मशहूर जगह] के सामने / पास',
    ],
  },
  /** Nearby localities, mentioned in text only — never as city doorway pages. */
  nearbyAreas: ['[Area 1]', '[Area 2]', '[Area 3]'], // CLIENT

  /** Getting in. `null` = not yet confirmed by the client (shown as "Ask us"). */
  access: {
    floor: { en: '[Ground / first] floor', hi: '[ग्राउंड / पहली] मंज़िल' }, // CLIENT
    parking: { en: '[Parking details, e.g. 4 cars in front; street parking]', hi: '[पार्किंग की जानकारी]' }, // CLIENT
    lift: null as boolean | null, // CLIENT
    stepFree: null as boolean | null, // CLIENT
    accessibleToilet: null as boolean | null, // CLIENT
  },

  /** Official profiles (Google Business Profile, Practo, Justdial) for JSON-LD sameAs. */
  sameAs: [] as string[], // CLIENT

  grievanceOfficer: { name: '[Name]', email: 'privacy@example.com' }, // CLIENT (DPDP)

  /** Bump when facts on the site change; shown in the footer. */
  lastUpdated: '2026-11-30',
} as const;

export type Site = typeof site;
