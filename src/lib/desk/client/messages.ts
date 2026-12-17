/**
 * WhatsApp texts the desk prefills, in English and Hindi (adapted, shorter, from
 * docs/front-desk/whatsapp-templates.md). Rules from that doc: facts only (day, time, address, map,
 * how to change); never the treatment, concern or symptoms (phones are shared and messages show on
 * lock screens); no promotions; reply in the patient's language.
 * CLIENT: the clinic checks this wording before go-live. HINDI REVIEW: a fluent speaker on the team
 * checks the Hindi (it follows the Hindi templates in the front-desk doc).
 */
import { site } from '../../../config/site';
import type { Appointment } from '../types';
import { addDays, fmtWhen, partsOf, todayYmd } from './time';

export type MsgLang = 'en' | 'hi';
export const msgLangs: MsgLang[] = ['en', 'hi'];
export const msgLangLabel: Record<MsgLang, string> = { en: 'English', hi: 'हिंदी' };

const clinic = site.name;
const phone = site.phone.display;
const map = site.directionsUrl;
const address = `${site.address.line1}, ${site.address.locality}, ${site.address.city} ${site.address.pin}`;

/** First word of the name as the patient wrote it. */
const first = (name: string) => name.trim().split(/\s+/)[0] ?? '';

const HI_DAYS = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
const HI_MONTHS = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];

/** "मंगलवार, 3 दिसंबर, शाम 5:30 बजे" — the front-desk doc's Hindi format (rule 9). */
export function fmtWhenHi(iso: string): string {
  const { ymd, hhmm } = partsOf(iso);
  const d = new Date(`${ymd}T00:00:00Z`);
  const h = Number(hhmm.slice(0, 2));
  const m = hhmm.slice(3, 5);
  const part = h < 12 ? 'सुबह' : h < 16 ? 'दोपहर' : h < 20 ? 'शाम' : 'रात';
  const clock = `${h % 12 === 0 ? 12 : h % 12}${m === '00' ? '' : `:${m}`}`;
  return `${HI_DAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${HI_MONTHS[d.getUTCMonth()]}, ${part} ${clock} बजे`;
}

/** True when the appointment is tomorrow in clinic time (reminders can also be for Monday on a Saturday). */
const isTomorrow = (iso: string) => partsOf(iso).ymd === addDays(todayYmd(), 1);

export const messages: Record<
  MsgLang,
  {
    confirm: (a: Appointment) => string;
    remind: (a: Appointment) => string;
    reschedule: (a: Appointment, oldStart: string) => string;
    cancel: (a: Appointment) => string;
    /** Reply to a patient who sent STOP (front-desk doc, rule 6), sent the same day. */
    stop: () => string;
  }
> = {
  en: {
    confirm: (a) =>
      [
        `Hello ${first(a.name)}, your appointment at ${clinic} is confirmed for ${fmtWhen(a.start!)}.`,
        `Address: ${address}`,
        `Map: ${map}`,
        `To change the time, reply here or call ${phone}.`,
      ].join('\n'),
    remind: (a) =>
      [
        `Hello ${first(a.name)}, a reminder of your appointment at ${clinic} ${isTomorrow(a.start!) ? 'tomorrow,' : 'on'} ${fmtWhen(a.start!)}.`,
        `Please bring a list of the medicines you take.`,
        `Map: ${map}`,
        `To change it, reply here or call ${phone}.`,
      ].join('\n'),
    reschedule: (a, oldStart) =>
      [
        `Hello ${first(a.name)}, your appointment at ${clinic} has been moved to ${fmtWhen(a.start!)}. The earlier time, ${fmtWhen(oldStart)}, is cancelled.`,
        `To change it again, reply here or call ${phone}.`,
      ].join('\n'),
    cancel: (a) =>
      `Hello ${first(a.name)}, your appointment at ${clinic}${a.start ? ` on ${fmtWhen(a.start)}` : ''} has been cancelled. To book again, reply here or call ${phone}.`,
    stop: () => `Done. You won't get any more reminders from us. You can still book any time by messaging here or calling ${phone}.`,
  },
  hi: {
    confirm: (a) =>
      [
        `नमस्ते ${first(a.name)}, ${clinic} में आपका अपॉइंटमेंट ${fmtWhenHi(a.start!)} के लिए पक्का हो गया है।`,
        `पता: ${address}`,
        `नक्शा: ${map}`,
        `समय बदलना हो तो यहीं जवाब दें या ${phone} पर कॉल करें।`,
      ].join('\n'),
    remind: (a) =>
      [
        `नमस्ते ${first(a.name)}, याद दिला दें: ${clinic} में आपका अपॉइंटमेंट ${isTomorrow(a.start!) ? 'कल, ' : ''}${fmtWhenHi(a.start!)} है।`,
        `अपनी दवाइयों की सूची साथ लाएँ।`,
        `नक्शा: ${map}`,
        `समय बदलना हो तो यहीं जवाब दें या ${phone} पर कॉल करें।`,
      ].join('\n'),
    reschedule: (a, oldStart) =>
      [
        `नमस्ते ${first(a.name)}, ${clinic} में आपका अपॉइंटमेंट बदलकर ${fmtWhenHi(a.start!)} कर दिया गया है। पहले वाला समय, ${fmtWhenHi(oldStart)}, रद्द कर दिया गया है।`,
        `फिर से बदलना हो तो यहीं जवाब दें या ${phone} पर कॉल करें।`,
      ].join('\n'),
    cancel: (a) =>
      `नमस्ते ${first(a.name)}, ${clinic} में ${a.start ? `${fmtWhenHi(a.start)} वाला ` : ''}आपका अपॉइंटमेंट रद्द कर दिया गया है। दोबारा बुक करना हो तो यहीं जवाब दें या ${phone} पर कॉल करें।`,
    stop: () =>
      `ठीक है, अब आपको हमारी ओर से रिमाइंडर नहीं भेजे जाएँगे। बुकिंग के लिए आप कभी भी यहाँ मैसेज कर सकते हैं या ${phone} पर कॉल कर सकते हैं।`,
  },
};

/** wa.me link to the patient with the text prefilled. */
export function waTo(e164: string, text: string): string {
  return `https://wa.me/${e164.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
}
