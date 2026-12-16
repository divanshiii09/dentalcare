import { site } from '../config/site';
import type { Lang } from '../i18n/ui';

/**
 * Prefilled WhatsApp links. Rules (CLAUDE.md → Booking):
 * - Messages stay under 200 characters and end with a prompt the patient completes.
 * - Never prefill the patient's name or any health details.
 * - No tracking codes in the text; count the tap as an analytics event instead.
 */
export function waLink(message: string): string {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}

export const waMessages = {
  en: {
    general: () => `Hello ${site.name}, I'd like to book an appointment. Preferred day/time: `,
    treatment: (treatment: string) =>
      `Hello ${site.name}, I'd like to book an appointment for ${treatment}. Preferred day/time: `,
    dentist: (dentist: string) => `Hello ${site.name}, I'd like an appointment with ${dentist}. Preferred day/time: `,
    fees: () => `Hello ${site.name}, I have a question about the fee for: `,
    emergency: () => `Hello ${site.name}, I have a dental emergency: `,
    notSure: () => `Hello ${site.name}, I'm not sure which treatment I need. I'd like to ask about: `,
    received: () => `Hello ${site.name}, I just sent an appointment request on your website. `,
    aftercare: () => `Hello ${site.name}, I have a question about my aftercare after: `,
    stop: () => 'STOP',
    siteProblem: () => `Hello ${site.name}, I had a problem using your website. Page: `,
    correction: () => `Hello ${site.name}, I think something on your website needs correcting. Page: `,
    // V3 pages /video-consult/ and /international/ (integration request V3-8).
    video: () => `Hello ${site.name}, I'd like to ask about a video consultation. Preferred day/time: `,
    international: () => `Hello ${site.name}, I live outside India and would like to plan a visit. Preferred day/time: `,
  },
  hi: {
    general: () => `नमस्ते ${site.name}, मुझे अपॉइंटमेंट चाहिए। पसंदीदा दिन/समय: `,
    treatment: (treatment: string) => `नमस्ते ${site.name}, मुझे ${treatment} के लिए अपॉइंटमेंट चाहिए। पसंदीदा दिन/समय: `,
    dentist: (dentist: string) => `नमस्ते ${site.name}, मुझे ${dentist} से अपॉइंटमेंट चाहिए। पसंदीदा दिन/समय: `,
    fees: () => `नमस्ते ${site.name}, मुझे इस इलाज की फ़ीस के बारे में पूछना है: `,
    emergency: () => `नमस्ते ${site.name}, मुझे दांत की इमरजेंसी है: `,
    notSure: () => `नमस्ते ${site.name}, मुझे नहीं पता कौन-सा इलाज चाहिए। मुझे इसके बारे में पूछना है: `,
    received: () => `नमस्ते ${site.name}, मैंने अभी वेबसाइट पर अपॉइंटमेंट का अनुरोध भेजा है। `,
    aftercare: () => `नमस्ते ${site.name}, इलाज के बाद की देखभाल के बारे में सवाल है: `,
    stop: () => 'STOP',
    siteProblem: () => `नमस्ते ${site.name}, वेबसाइट इस्तेमाल करने में दिक़्क़त हुई। पेज: `,
    correction: () => `नमस्ते ${site.name}, वेबसाइट पर कुछ ठीक करने की ज़रूरत है। पेज: `,
    // HINDI REVIEW (V3-8): both lines are gender-neutral on purpose ("मुझे … है"); a fluent speaker should check them.
    video: () => `नमस्ते ${site.name}, मुझे वीडियो कंसल्टेशन के बारे में पूछना है। पसंदीदा दिन/समय: `,
    international: () => `नमस्ते ${site.name}, मुझे विदेश से आकर क्लिनिक की विज़िट प्लान करनी है। पसंदीदा दिन/समय: `,
  },
} satisfies Record<Lang, Record<string, (...args: string[]) => string>>;
