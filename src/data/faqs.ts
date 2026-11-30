/**
 * FAQ answers built from site facts, so numbers never contradict the Fees page.
 * `home` = the 6 homepage questions (report §3); `firstVisit` = the fuller list on /first-visit/.
 * HINDI REVIEW: Hindi text to be checked by a fluent speaker.
 */
import { site } from '../config/site';
import { inr } from '../lib/format';
import type { Lang } from '../i18n/ui';

type Faq = { q: string; a: string };

const emiEn = site.emiLender
  ? `Yes, for eligible treatments, through ${site.emiLender}. The lender's terms apply and the lender decides eligibility. Ask the front desk for details.`
  : 'No, the clinic does not arrange EMI at present. You can pay by UPI, card or cash.';
const emiHi = site.emiLender
  ? `हाँ, कुछ इलाजों के लिए ${site.emiLender} के ज़रिए। शर्तें और योग्यता लेंडर तय करता है। जानकारी के लिए रिसेप्शन से पूछें।`
  : 'अभी क्लिनिक EMI की सुविधा नहीं देता। आप UPI, कार्ड या कैश से भुगतान कर सकते हैं।';

export const homeFaqs: Record<Lang, Faq[]> = {
  en: [
    {
      q: 'How much is the consultation?',
      a: `${inr(site.fees.consultation)}, which includes the examination and a treatment plan. A digital X-ray (RVG), if needed, is ${inr(site.fees.xray)} each. You get a written estimate before any treatment starts. <a href="/fees/">See all fees</a>.`,
    },
    {
      q: 'What should I do in a dental emergency?',
      a: `Call ${site.emergencyPhone.display}. For severe pain, swelling, a knocked-out tooth or bleeding that will not stop, see <a href="/emergency/">what to do now</a>. If swelling affects your breathing or swallowing, go to the nearest hospital emergency department.`,
    },
    { q: 'Can I pay in EMI?', a: emiEn },
    { q: 'Is there parking?', a: `${site.access.parking.en}. <a href="/contact/">Directions and access</a>.` },
    {
      q: 'Which languages do you speak?',
      a: `${site.languagesSpoken.join(', ')}. Each dentist's languages are listed on <a href="/dentists/">their profile</a>.`,
    },
    {
      q: 'Can I choose my dentist?',
      a: 'Yes. Choose "Book with" on a dentist\'s profile, or tell the front desk. If that dentist is not consulting on the day you want, we will suggest the nearest day they are.',
    },
  ],
  hi: [
    {
      q: 'कंसल्टेशन फ़ीस कितनी है?',
      a: `${inr(site.fees.consultation)}, जिसमें जाँच और इलाज की योजना शामिल है। ज़रूरत हो तो डिजिटल एक्स-रे (RVG) ${inr(site.fees.xray)} प्रति एक्स-रे। इलाज शुरू होने से पहले लिखित अनुमान मिलता है। <a href="/hi/fees/">सभी फ़ीस देखें</a>।`,
    },
    {
      q: 'दांत की इमरजेंसी में क्या करें?',
      a: `${site.emergencyPhone.display} पर कॉल करें। तेज़ दर्द, सूजन, दांत निकल जाने या ख़ून न रुकने पर <a href="/hi/emergency/">अभी क्या करें</a> देखें। अगर सूजन से साँस लेने या निगलने में दिक़्क़त हो, तो तुरंत नज़दीकी अस्पताल की इमरजेंसी में जाएँ।`,
    },
    { q: 'क्या EMI पर भुगतान हो सकता है?', a: emiHi },
    { q: 'क्या पार्किंग है?', a: `${site.access.parking.hi}। <a href="/hi/contact/">रास्ता और पहुँच</a>।` },
    {
      q: 'आप कौन-सी भाषाएँ बोलते हैं?',
      a: `${site.languagesSpoken.join(', ')}। हर डेंटिस्ट की भाषाएँ <a href="/dentists/">उनकी प्रोफ़ाइल</a> पर दी गई हैं।`,
    },
    {
      q: 'क्या डेंटिस्ट चुनने का विकल्प है?',
      a: 'हाँ। डेंटिस्ट की प्रोफ़ाइल पर "बुक करें" चुनें, या रिसेप्शन को बताएँ। अगर वे उस दिन नहीं बैठते, तो हम सबसे नज़दीकी दिन बताएँगे।',
    },
  ],
};

export const firstVisitFaqs: Faq[] = [
  ...homeFaqs.en.slice(0, 1),
  {
    q: 'How long does the first visit take?',
    a: 'Plan for 30–45 minutes: a few minutes at the front desk, then the examination, any X-rays and a talk about the options. Treatment, if you decide to start the same day, takes longer.',
  },
  {
    q: 'Do I need an appointment?',
    a: `An appointment is the surest way to be seen on time. Walk-ins are seen between booked patients when a dentist is free. In an emergency, call ${site.emergencyPhone.display} before you come.`,
  },
  {
    q: 'Do I have to start treatment on the first visit?',
    a: 'No. You can take the written estimate home, think it over, or get a second opinion. Treatment starts only when you agree to it.',
  },
  {
    q: 'Do you accept health insurance?',
    a: 'Most health-insurance policies in India do not cover routine dental treatment, except after an accident or as part of a hospital stay. We give you itemised bills and reports to claim where your policy allows. [CLIENT: list any TPA, CGHS or ECHS empanelment.]',
  },
  {
    q: 'How do I pay?',
    a: `At the clinic, after each visit, by ${site.paymentModes.join(', ')}. There is no advance payment to book.${site.emiLender ? ` EMI is available through ${site.emiLender} on eligible treatments; lender's terms apply.` : ''}`,
  },
  {
    q: 'How do I change or cancel my appointment?',
    a: `Reply to the confirmation message on WhatsApp or call ${site.phone.display}. ${site.cancellationPolicy ? site.cancellationPolicy.en : 'There is no cancellation charge; please tell us as early as you can so another patient can have the time.'}`,
  },
  {
    q: 'Can someone come with me?',
    a: 'Yes. A family member can stay with you in the waiting area, and parents can stay in the room with children. Tell us if the person coming with you needs to be in the room for any reason.',
  },
  {
    q: 'Are dental X-rays safe?',
    a: 'A digital X-ray (RVG) of one tooth uses a very small dose of radiation, and we take X-rays only when they change what we do. Tell us if you are or may be pregnant.',
  },
  homeFaqs.en[1],
  homeFaqs.en[4],
  homeFaqs.en[5],
];

