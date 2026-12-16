/**
 * Sterilisation and hygiene facts for the Patient Safety page and the homepage snapshot.
 * CLIENT: every bracketed value (autoclave make/model, test frequency, contractor) must come
 * from the clinic. State only what the clinic actually does — no "zero bacteria" claims.
 * HINDI REVIEW: Hindi text to be checked by a fluent speaker.
 */
import type { Lang } from '../i18n/ui';

export const equipment = {
  autoclave: 'Class B autoclave ([make, model])', // CLIENT
  autoclaveHi: 'क्लास B ऑटोक्लेव ([मेक, मॉडल])', // CLIENT
  ultrasonic: 'ultrasonic cleaner', // CLIENT: confirm
  sporeTest: 'weekly', // CLIENT: how often the autoclave is tested with biological (spore) indicators
  waterLine: '[water-line treatment method, e.g. continuous chemical treatment of dental unit water lines]', // CLIENT
  wasteContractor: '[authorised biomedical-waste contractor]', // CLIENT
};

export const sterilisationSteps: Record<Lang, { title: string; text: string }[]> = {
  en: [
    {
      title: 'Cleaned',
      text: 'After every patient, used instruments go to a separate sterilisation room, where they are scrubbed and rinsed by staff wearing heavy-duty gloves.',
    },
    {
      title: 'Ultrasonic bath',
      text: `An ${equipment.ultrasonic} shakes loose debris from hinges and grooves that a brush cannot reach.`,
    },
    {
      title: 'Sealed in pouches',
      text: 'Each instrument set is sealed in a dated pouch with a colour-change strip that shows whether it has been through a sterilisation cycle.',
    },
    {
      title: 'Autoclaved',
      text: `Pouches are sterilised in a ${equipment.autoclave}, which uses steam under pressure with vacuum stages. Every cycle is logged, and the autoclave is checked ${equipment.sporeTest} with biological (spore) tests.`,
    },
    {
      title: 'Stored sealed, opened in front of you',
      text: 'Pouches stay sealed in a closed cabinet until your appointment, and are opened in front of you.',
    },
  ],
  hi: [
    { title: 'सफ़ाई', text: 'हर मरीज़ के बाद इस्तेमाल हुए औज़ार अलग स्टरलाइज़ेशन रूम में ले जाकर मोटे दस्ताने पहने स्टाफ़ द्वारा रगड़कर धोए जाते हैं।' },
    { title: 'अल्ट्रासोनिक बाथ', text: 'अल्ट्रासोनिक क्लीनर जोड़ों और खाँचों की वह गंदगी निकालता है जहाँ ब्रश नहीं पहुँचता।' },
    { title: 'पाउच में सील', text: 'हर सेट तारीख़ लिखे पाउच में सील होता है, जिस पर रंग बदलने वाली पट्टी दिखाती है कि वह स्टरलाइज़ हुआ है या नहीं।' },
    {
      title: 'ऑटोक्लेव',
      text: `पाउच ${equipment.autoclaveHi} में दबाव वाली भाप से स्टरलाइज़ होते हैं। हर साइकिल का रिकॉर्ड रखा जाता है और मशीन की नियमित बायोलॉजिकल (स्पोर) जाँच होती है।`,
    },
    { title: 'सील बंद रखना, आपके सामने खोलना', text: 'पाउच आपकी अपॉइंटमेंट तक बंद अलमारी में सील रहते हैं और आपके सामने खोले जाते हैं।' },
  ],
};

/**
 * "Scan first" (2026-12-16): the same 5 steps as icon steps (title ≤ 4 words, one short line).
 * The full text above stays in "More detail" on /patient-safety/.
 */
export const sterilisationStrip: Record<Lang, { icon: 'droplet' | 'gauge' | 'package' | 'thermometer' | 'lock'; title: string; text: string }[]> = {
  en: [
    { icon: 'droplet', title: 'Scrubbed and rinsed', text: 'In a separate sterilisation room.' },
    { icon: 'gauge', title: 'Ultrasonic bath', text: "Loosens what a brush can't reach." },
    { icon: 'package', title: 'Sealed in pouches', text: 'Dated, with a colour-change strip.' },
    { icon: 'thermometer', title: 'Autoclaved', text: 'Class B autoclave. Every cycle logged.' },
    { icon: 'lock', title: 'Opened in front of you', text: 'Sealed until your appointment.' },
  ],
  // HINDI REVIEW
  hi: [
    { icon: 'droplet', title: 'रगड़कर धोना', text: 'अलग स्टरलाइज़ेशन रूम में।' },
    { icon: 'gauge', title: 'अल्ट्रासोनिक बाथ', text: 'जहाँ ब्रश न पहुँचे, वहाँ की सफ़ाई।' },
    { icon: 'package', title: 'पाउच में सील', text: 'तारीख़ और रंग बदलने वाली पट्टी के साथ।' },
    { icon: 'thermometer', title: 'ऑटोक्लेव', text: 'क्लास B ऑटोक्लेव। हर साइकिल का रिकॉर्ड।' },
    { icon: 'lock', title: 'आपके सामने खुलता है', text: 'अपॉइंटमेंट तक सील बंद।' },
  ],
};

export const singleUse = [
  'Needles and anaesthetic cartridges',
  'Gloves, masks and patient bibs',
  'Suction tips and saliva ejectors',
  'Disposable cups and tray covers',
]; // CLIENT: confirm the list

export const surfaces = [
  'Chair, light handles and work surfaces are wiped with a hospital-grade disinfectant between patients.', // CLIENT: product name if they want it
  'Touch surfaces are covered with fresh barrier film for each patient.',
  `Dental unit water lines: ${equipment.waterLine}.`,
];

export const waste = [
  'Biomedical waste is separated into colour-coded bins as the Bio-Medical Waste Management Rules, 2016 require.',
  'Sharps go into puncture-proof containers.',
  `Waste is collected by ${equipment.wasteContractor}.`,
];
