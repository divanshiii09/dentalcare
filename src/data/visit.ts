/**
 * "How your first visit works", "What to bring" and the clinic photo tour captions.
 * HINDI REVIEW: Hindi text to be checked by a fluent speaker.
 */
import { site } from '../config/site';
import { inr } from '../lib/format';
import type { Lang } from '../i18n/ui';

export const firstVisitSteps: Record<Lang, { title: string; text: string }[]> = {
  en: [
    {
      title: 'Book',
      text: 'Send a request online, call or WhatsApp us. The front desk confirms your exact time by WhatsApp or phone.',
    },
    {
      title: 'Examination and X-ray',
      text: `The dentist asks about your concern and medical history, examines your teeth and gums, and takes a digital X-ray (RVG) if needed. Consultation fee ${inr(site.fees.consultation)}.`,
    },
    {
      title: 'Written estimate and options',
      text: 'You hear what the dentist found, the choices (including doing nothing), visits and cost. You get a written estimate before any treatment starts.',
    },
    {
      title: 'Treatment and aftercare',
      text: 'Treatment starts the same day or at a later visit, as you choose. You get written aftercare instructions and a number to call.',
    },
  ],
  hi: [
    { title: 'बुक करें', text: 'ऑनलाइन अनुरोध भेजें, कॉल या व्हाट्सऐप करें। रिसेप्शन व्हाट्सऐप या फ़ोन पर आपका सही समय पक्का करता है।' },
    {
      title: 'जाँच और एक्स-रे',
      text: `डेंटिस्ट आपकी परेशानी और सेहत के बारे में पूछते हैं, दांत और मसूड़े जाँचते हैं, और ज़रूरत हो तो डिजिटल एक्स-रे (RVG) लेते हैं। कंसल्टेशन फ़ीस ${inr(site.fees.consultation)}।`,
    },
    {
      title: 'लिखित अनुमान और विकल्प',
      text: 'डेंटिस्ट बताते हैं कि क्या मिला, कौन-से विकल्प हैं, कितनी विज़िट और कितना ख़र्च। इलाज शुरू होने से पहले आपको लिखित अनुमान मिलता है।',
    },
    { title: 'इलाज और बाद की देखभाल', text: 'इलाज उसी दिन या अगली विज़िट में, जैसा आप चाहें। आपको बाद की देखभाल के लिखित निर्देश और संपर्क नंबर दिया जाता है।' },
  ],
};

/**
 * "Scan first" (2026-12-16): the same 4 steps as icon steps (title ≤ 4 words, one short line).
 * The longer `firstVisitSteps` text stays for reference and the Hindi FAQ answers.
 */
export const firstVisitStrip: Record<Lang, { icon: 'calendar' | 'checkup' | 'fileText' | 'check'; title: string; text: string }[]> = {
  en: [
    { icon: 'calendar', title: 'Book', text: 'Online, by phone or on WhatsApp.' },
    { icon: 'checkup', title: 'Examination and X-ray', text: 'X-ray only if needed.' },
    { icon: 'fileText', title: 'Options and estimate', text: 'In writing, before any treatment.' },
    { icon: 'check', title: 'Treatment, if you agree', text: 'The same day or later.' },
  ],
  // HINDI REVIEW
  hi: [
    { icon: 'calendar', title: 'बुक करें', text: 'ऑनलाइन, फ़ोन या व्हाट्सऐप से।' },
    { icon: 'checkup', title: 'जाँच और एक्स-रे', text: 'एक्स-रे सिर्फ़ ज़रूरत हो तो।' },
    { icon: 'fileText', title: 'विकल्प और अनुमान', text: 'इलाज से पहले, लिखित में।' },
    { icon: 'check', title: 'इलाज, आपकी हाँ पर', text: 'उसी दिन या बाद में।' },
  ],
};

export const whatToBring: Record<Lang, string[]> = {
  en: [
    'A list of medicines you take (or the strips), including blood thinners and diabetes medicines',
    'Any recent dental X-rays or reports',
    'Your health-insurance or company panel card, if you have one',
    'If you are pregnant, or have heart disease, diabetes or allergies, tell the dentist before the examination',
  ],
  hi: [
    'आप जो दवाइयाँ लेते हैं उनकी सूची (या पत्ते), ख़ासकर ख़ून पतला करने और डायबिटीज़ की दवाइयाँ',
    'हाल के दांतों के एक्स-रे या रिपोर्ट, अगर हों',
    'हेल्थ इंश्योरेंस या कंपनी पैनल कार्ड, अगर हो',
    'अगर आप गर्भवती हैं, या दिल की बीमारी, डायबिटीज़ या एलर्जी है, तो जाँच से पहले डेंटिस्ट को बताएँ',
  ],
};

/** Photo tour, entrance → treatment room. CLIENT: replace placeholders with the professional shoot. */
export const tour: Record<Lang, string[]> = {
  en: [
    'Entrance and signboard',
    'Reception and waiting area',
    'Treatment room 1',
    'Sterilisation room',
    'Digital X-ray (RVG)',
    'Treatment room 2',
  ],
  hi: ['प्रवेश और साइनबोर्ड', 'रिसेप्शन और वेटिंग एरिया', 'ट्रीटमेंट रूम 1', 'स्टरलाइज़ेशन रूम', 'डिजिटल एक्स-रे (RVG)', 'ट्रीटमेंट रूम 2'],
};

/** Extra tour photos shown only on the Contact page. */
export const tourExtra: Record<Lang, string[]> = {
  en: ['Building from the main road', 'Stairs / lift to the clinic', 'Consultation desk', 'Accessible entrance (if available)'],
  hi: ['मुख्य सड़क से बिल्डिंग', 'क्लिनिक तक सीढ़ियाँ / लिफ़्ट', 'कंसल्टेशन डेस्क', 'व्हीलचेयर से आने का रास्ता (अगर हो)'],
};
