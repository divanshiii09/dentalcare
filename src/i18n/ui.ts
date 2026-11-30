/**
 * Site-shell strings (navigation, buttons, utility bar, footer) in English and the
 * local language. Page body copy lives in the pages / content collections, not here.
 *
 * "hi" (Hindi) is a placeholder local language until the client confirms. Hindi
 * strings must be reviewed by a fluent speaker before launch (see progress.md).
 */

export const languages = {
  en: 'English',
  hi: 'हिंदी',
} as const;

export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'en';

export const ui = {
  en: {
    'skip': 'Skip to content',
    'nav.label': 'Main',
    'nav.treatments': 'Treatments',
    'nav.dentists': 'Our Dentists',
    'nav.fees': 'Fees & Payment',
    'nav.safety': 'Patient Safety',
    'nav.contact': 'Contact',
    'nav.menu': 'Menu',
    'nav.problems': "What's bothering you?",
    'nav.allConcerns': 'All concerns',
    'nav.az': 'Treatments A–Z',
    'nav.allTreatments': 'All treatments',
    'nav.emergency': 'Emergency',
    'nav.firstVisit': 'First visit & FAQ',
    'nav.about': 'About the clinic',
    'nav.close': 'Close menu',
    'cta.book': 'Book appointment',
    'cta.bookShort': 'Book',
    'cta.call': 'Call',
    'cta.whatsapp': 'WhatsApp',
    'cta.whatsappUs': 'WhatsApp us',
    'actions.label': 'Quick actions',
    'util.emergency': 'Emergency',
    'status.openUntil': 'Open now · until {time}',
    'status.opensAt': 'Closed now · opens {time}',
    'status.opensDay': 'Closed now · opens {day} {time}',
    'status.hours': 'Clinic hours',
    'footer.contact': 'Contact',
    'footer.hours': 'Hours',
    'footer.closed': 'Closed',
    'footer.legal': 'Policies',
    'footer.privacy': 'Privacy notice',
    'footer.terms': 'Terms',
    'footer.grievance': 'Grievance officer',
    'footer.accessibility': 'Accessibility',
    'footer.editorial': 'Editorial policy',
    'footer.registrations': 'Dentist registrations',
    'footer.learn': 'Learn',
    'footer.aftercare': 'Aftercare guides',
    'footer.reading': 'Patient information',
    'footer.updated': 'Page last updated',
  },
  hi: {
    'skip': 'मुख्य सामग्री पर जाएँ',
    'nav.label': 'मुख्य',
    'nav.treatments': 'इलाज',
    'nav.dentists': 'हमारे डेंटिस्ट',
    'nav.fees': 'फ़ीस और भुगतान',
    'nav.safety': 'मरीज़ की सुरक्षा',
    'nav.contact': 'संपर्क',
    'nav.menu': 'मेन्यू',
    'nav.problems': 'आपको क्या परेशानी है?',
    'nav.allConcerns': 'सभी परेशानियाँ', // HINDI REVIEW
    'nav.az': 'सभी इलाज (A–Z)',
    'nav.allTreatments': 'सभी इलाज',
    'nav.emergency': 'इमरजेंसी',
    'nav.firstVisit': 'पहली विज़िट और सवाल',
    'nav.about': 'क्लिनिक के बारे में',
    'nav.close': 'मेन्यू बंद करें',
    'cta.book': 'अपॉइंटमेंट बुक करें',
    'cta.bookShort': 'बुक करें',
    'cta.call': 'कॉल करें',
    'cta.whatsapp': 'व्हाट्सऐप',
    'cta.whatsappUs': 'व्हाट्सऐप करें',
    'actions.label': 'तुरंत संपर्क',
    'util.emergency': 'इमरजेंसी',
    'status.openUntil': 'अभी खुला है · {time} तक',
    'status.opensAt': 'अभी बंद है · {time} पर खुलेगा',
    'status.opensDay': 'अभी बंद है · {day} {time} पर खुलेगा',
    'status.hours': 'क्लिनिक का समय',
    'footer.contact': 'संपर्क',
    'footer.hours': 'समय',
    'footer.closed': 'बंद',
    'footer.legal': 'नीतियाँ',
    'footer.privacy': 'प्राइवेसी नोटिस',
    'footer.terms': 'शर्तें',
    'footer.grievance': 'शिकायत अधिकारी',
    'footer.accessibility': 'सुलभता',
    'footer.editorial': 'संपादकीय नीति',
    'footer.registrations': 'डेंटिस्ट रजिस्ट्रेशन',
    // HINDI REVIEW: the three keys below are for a fluent speaker to check.
    'footer.learn': 'जानकारी',
    'footer.aftercare': 'इलाज के बाद देखभाल',
    'footer.reading': 'मरीज़ों के लिए जानकारी',
    'footer.updated': 'पेज आख़िरी बार अपडेट हुआ',
  },
} as const satisfies Record<Lang, Record<string, string>>;

export type UiKey = keyof (typeof ui)['en'];

/**
 * Pages that exist in the local language. Links to any other page from a
 * local-language page fall back to the English page.
 * V1 launches the 6 core pages; V2 adds the 11 treatment pages (src/content/treatments/hi/).
 */
export const localizedPaths: Record<Exclude<Lang, 'en'>, readonly string[]> = {
  hi: [
    '/', '/fees/', '/book/', '/book/received/', '/contact/', '/emergency/', '/privacy/',
    // V2: Hindi treatment pages (/hi/treatments/<id>/)
    '/treatments/checkup-cleaning/', '/treatments/fillings/', '/treatments/root-canal-treatment/',
    '/treatments/extraction-wisdom-teeth/', '/treatments/dental-implants/', '/treatments/crowns-bridges/',
    '/treatments/dentures/', '/treatments/braces-aligners/', '/treatments/gum-treatment/',
    '/treatments/childrens-dentistry/', '/treatments/teeth-whitening/',
  ],
};

export function getLangFromUrl(url: URL): Lang {
  const [, first] = url.pathname.split('/');
  return first && first in languages ? (first as Lang) : defaultLang;
}

/** Path without the language prefix, e.g. "/hi/fees/" → "/fees/". */
export function stripLang(pathname: string): string {
  const lang = getLangFromUrl(new URL(pathname, 'https://x.invalid'));
  return lang === defaultLang ? pathname : pathname.slice(lang.length + 1) || '/';
}

/** Localised href for an English path; falls back to English if the page is not translated. */
export function localizePath(path: string, lang: Lang): string {
  if (lang === defaultLang) return path;
  return localizedPaths[lang].includes(path) ? `/${lang}${path}` : path;
}

export function useTranslations(lang: Lang) {
  return function t(key: UiKey, vars?: Record<string, string>): string {
    let s: string = ui[lang][key] ?? ui[defaultLang][key];
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, v);
    return s;
  };
}
