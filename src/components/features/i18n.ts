/**
 * Strings for V3 components that sit inside bilingual V1 pages (/book/, /fees/ and their /hi/ versions).
 * Hindi is natural, not literal — FLAG FOR REVIEW by a fluent speaker before launch.
 * Pages that exist only in English (/video-consult/, /international/, /register/) keep their copy inline.
 */
import type { Lang } from '../../i18n/ui';

const strings = {
  en: {
    'slots.heading': 'Choose a time',
    'slots.intro': 'Times still open in the clinic diary right now, in India time (IST). We confirm your time on WhatsApp or by phone.',
    'slots.optional': 'Optional. If you don’t pick a time, we’ll suggest the earliest one.',
    'slots.loading': 'Loading available times…',
    'slots.daysLabel': 'Choose a day',
    'slots.today': 'Today',
    'slots.tomorrow': 'Tomorrow',
    'slots.free': '{n} times',
    'slots.freeOne': '1 time',
    'slots.closed': 'Closed',
    'slots.full': 'Full',
    'slots.morning': 'Morning',
    'slots.afternoon': 'Afternoon',
    'slots.evening': 'Evening',
    'slots.noneInPeriod': 'No times available',
    'slots.closedDay': 'The clinic is closed on this day.',
    'slots.fullDay': 'No times left on this day. Try another day.',
    'slots.selected': 'Selected: {when}',
    'slots.nothingSelected': 'No time selected yet.',
    'slots.clear': 'Clear time',
    'slots.error': 'We couldn’t load available times just now. Choose a preferred day and time instead, and we’ll confirm by WhatsApp or phone.',
    'slots.empty': 'No times available online for the next few days. Choose a preferred day and time instead, or call us.',
    'slots.sample': 'Sample times for testing. Not connected to the clinic diary yet.',
    'est.heading': 'Add up typical fees',
    'est.intro': 'Tick the treatments your dentist has suggested to see the typical range. It adds up our published fees; it is not a quote.',
    'est.listLabel': 'Treatments',
    'est.qty.teeth': 'How many teeth?',
    'est.qty.implants': 'How many implants?',
    'est.qty.arches': 'Upper, lower or both jaws? (1 or 2)',
    'est.qty.visits': 'How many visits?',
    'est.qty.units': 'How many?',
    'est.less': 'One fewer',
    'est.more': 'One more',
    'est.resultHeading': 'Typical range',
    'est.nothing': 'Tick a treatment above to see a typical range.',
    'est.from': 'from {amount}',
    'est.orMore': '{amount} or more',
    'est.consultation': 'Plus the consultation fee, listed at the top of the fee table.',
    'est.finalCost': 'Final cost after examination; you get a written estimate before treatment starts.',
    'est.changes': 'The cost depends on what the dentist finds: for example the number of roots, the material chosen, and whether X-rays are needed.',
    'est.reset': 'Clear all',
    'est.ask': 'Ask about fees on WhatsApp',
    'est.sample': 'Sample fee ranges for layout. The clinic’s own fees replace these before launch.',
    'est.noscript': 'This calculator needs JavaScript. The full fee table on this page lists every range.',
  },
  hi: {
    'slots.heading': 'समय चुनें',
    'slots.intro': 'क्लिनिक की डायरी में अभी खाली समय। सभी समय भारतीय समय (IST) में हैं। आपका समय हम व्हाट्सऐप या फ़ोन पर पक्का करेंगे।',
    'slots.optional': 'ज़रूरी नहीं। समय न चुनें तो हम सबसे पहला खाली समय बताएँगे।',
    'slots.loading': 'खाली समय लोड हो रहे हैं…',
    'slots.daysLabel': 'दिन चुनें',
    'slots.today': 'आज',
    'slots.tomorrow': 'कल',
    'slots.free': '{n} समय',
    'slots.freeOne': '1 समय',
    'slots.closed': 'बंद',
    'slots.full': 'भरा हुआ',
    'slots.morning': 'सुबह',
    'slots.afternoon': 'दोपहर',
    'slots.evening': 'शाम',
    'slots.noneInPeriod': 'कोई खाली समय नहीं',
    'slots.closedDay': 'इस दिन क्लिनिक बंद रहता है।',
    'slots.fullDay': 'इस दिन कोई खाली समय नहीं बचा। कोई और दिन चुनें।',
    'slots.selected': 'चुना गया: {when}',
    'slots.nothingSelected': 'अभी कोई समय नहीं चुना गया।',
    'slots.clear': 'समय हटाएँ',
    'slots.error': 'अभी खाली समय लोड नहीं हो पाए। नीचे पसंदीदा दिन और समय चुनें, हम व्हाट्सऐप या फ़ोन पर पक्का करेंगे।',
    'slots.empty': 'अगले कुछ दिनों में ऑनलाइन कोई खाली समय नहीं है। नीचे पसंदीदा दिन और समय चुनें, या हमें कॉल करें।',
    'slots.sample': 'जाँच के लिए नमूना समय। अभी क्लिनिक की डायरी से जुड़ा नहीं है।',
    'est.heading': 'अनुमानित फ़ीस जोड़ें',
    'est.intro': 'डेंटिस्ट ने जो इलाज बताए हैं उन्हें चुनें और सामान्य फ़ीस की रेंज देखें। यह हमारी लिखी हुई फ़ीस का जोड़ है, कोटेशन नहीं।',
    'est.listLabel': 'इलाज',
    'est.qty.teeth': 'कितने दांत?',
    'est.qty.implants': 'कितने इम्प्लांट?',
    'est.qty.arches': 'ऊपर, नीचे या दोनों जबड़े? (1 या 2)',
    'est.qty.visits': 'कितनी विज़िट?',
    'est.qty.units': 'कितने?',
    'est.less': 'एक कम',
    'est.more': 'एक ज़्यादा',
    'est.resultHeading': 'सामान्य रेंज',
    'est.nothing': 'रेंज देखने के लिए ऊपर कोई इलाज चुनें।',
    'est.from': '{amount} से',
    'est.orMore': '{amount} या उससे ज़्यादा',
    'est.consultation': 'इसके अलावा कंसल्टेशन फ़ीस, जो फ़ीस टेबल में सबसे ऊपर लिखी है।',
    'est.finalCost': 'आख़िरी ख़र्च जाँच के बाद तय होता है; इलाज शुरू होने से पहले आपको लिखित अनुमान मिलता है।',
    'est.changes': 'ख़र्च इस पर निर्भर करता है कि जाँच में क्या मिलता है, जैसे जड़ों की संख्या, चुना गया मटीरियल, और एक्स-रे की ज़रूरत।',
    'est.reset': 'सब हटाएँ',
    'est.ask': 'फ़ीस के बारे में व्हाट्सऐप पर पूछें',
    'est.sample': 'लेआउट के लिए नमूना फ़ीस। लॉन्च से पहले क्लिनिक की असली फ़ीस लगेगी।',
    'est.noscript': 'इस कैलकुलेटर के लिए JavaScript चाहिए। इस पेज की फ़ीस टेबल में हर रेंज लिखी है।',
  },
} as const;

export type FeatureKey = keyof (typeof strings)['en'];

export function featureT(lang: Lang) {
  return (key: FeatureKey, vars?: Record<string, string | number>): string => {
    let s: string = strings[lang]?.[key] ?? strings.en[key];
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
    return s;
  };
}

/** The subset of strings a client script needs, serialised into a data attribute. */
export function featureStrings(lang: Lang, prefix: string): Record<string, string> {
  const all = strings[lang] ?? strings.en;
  return Object.fromEntries(Object.entries(all).filter(([k]) => k.startsWith(prefix)));
}
