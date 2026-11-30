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
  // From the Google Business Profile (docs/client/clinic-details.md): split shift, Sunday closed.
  0: [],
  1: [['10:00', '13:00'], ['16:30', '21:00']],
  2: [['10:00', '13:00'], ['16:30', '21:00']],
  3: [['10:00', '13:00'], ['16:30', '21:00']],
  4: [['10:00', '13:00'], ['16:30', '21:00']],
  5: [['10:00', '13:00'], ['16:30', '21:00']],
  6: [['10:00', '13:00'], ['16:30', '21:00']],
};

export const site = {
  /*
   * Facts below come from docs/client/clinic-details.md (Google Business Profile, Google Maps,
   * J&K State Dental Council register, collected 30 Nov 2026). Defaults the client still has
   * to confirm are marked CLIENT.
   */
  name: 'Dr. Gagan Dental Care', // CLIENT: confirm brand name (council lists "Gagan Dental Care & Implant Centre")
  legalName: 'Gagan Dental Care & Implant Centre', // CLIENT: confirm legal entity name
  /** Use "Dental clinic" unless the client meets DCI 8.10 "hospital" criteria (see CLAUDE.md). */
  kind: 'Dental clinic',
  kindHi: 'डेंटल क्लिनिक',
  url: 'https://example.com', // CLIENT: no domain yet (keep in sync with astro.config.mjs `site`)
  timeZone: 'Asia/Kolkata',

  locality: 'Guru Nanak Nagar',
  city: 'Jammu',
  /** Place names for Hindi pages. HINDI REVIEW. */
  localityHi: 'गुरु नानक नगर',
  cityHi: 'जम्मू',
  state: 'Jammu & Kashmir',
  stateDentalCouncil: 'J&K State Dental Council',

  address: {
    line1: 'H.No. 133, 7, Lane 5',
    locality: 'Guru Nanak Nagar',
    city: 'Jammu',
    state: 'Jammu & Kashmir',
    pin: '180004',
    country: 'IN',
  },
  geo: { lat: 32.69302, lng: 74.87129 }, // Google Maps pin (plus code MVVC+6G Jammu)
  directionsUrl: 'https://maps.google.com/?cid=18121170540127759298',

  phone: { display: '+91 96221 72998', tel: '+919622172998' },
  /** Default: the same number. CLIENT: emergency availability outside clinic hours, or a separate number. */
  emergencyPhone: { display: '+91 96221 72998', tel: '+919622172998' }, // CLIENT: confirm
  /** Digits only, with country code, no "+" — used to build wa.me links. */
  whatsapp: '919622172998', // CLIENT: confirm this number is on WhatsApp (Business)
  whatsappDisplay: '+91 96221 72998',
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
    rating: 4.6 as number | null, // as of 30 Nov 2026 — update periodically
    count: 52 as number | null,
    url: 'https://maps.google.com/?cid=18121170540127759298',
  },

  languagesSpoken: ['English', 'Hindi'], // CLIENT: confirm (Dogri, Punjabi, Urdu?)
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
  // Council register entry 126 shows validity 09.02.2016 – 08.02.2019. CLIENT: confirm the current renewal before launch.
  establishmentRegistration: 'J&K State Dental Council clinic registration J&KSDC/REGN-DC/JMU/126' as string | null,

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
  sameAs: ['https://maps.google.com/?cid=18121170540127759298'] as string[], // CLIENT: add Practo / Justdial URLs once the listings are corrected

  grievanceOfficer: { name: '[Name]', email: 'privacy@example.com' }, // CLIENT (DPDP)

  /** Bump when facts on the site change; shown in the footer. */
  lastUpdated: '2026-11-30',
} as const;

export type Site = typeof site;
