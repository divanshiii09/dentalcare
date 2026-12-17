/**
 * WhatsApp texts the desk prefills (adapted, shorter, from docs/front-desk/whatsapp-templates.md).
 * Rules from that doc: facts only (day, time, address, map, how to change); never the treatment,
 * concern or symptoms (phones are shared and messages show on lock screens); no promotions.
 * CLIENT: the clinic checks this wording before go-live; Hindi versions still to add.
 */
import { site } from '../../../config/site';
import type { Appointment } from '../types';
import { fmtWhen } from './time';

const clinic = site.name;
const phone = site.phone.display;
const map = site.directionsUrl;
const address = `${site.address.line1}, ${site.address.locality}, ${site.address.city} ${site.address.pin}`;

/** First word of the name as the patient wrote it. */
const first = (name: string) => name.trim().split(/\s+/)[0] ?? '';

export const messages = {
  confirm: (a: Appointment) =>
    [
      `Hello ${first(a.name)}, your appointment at ${clinic} is confirmed for ${fmtWhen(a.start!)}.`,
      `Address: ${address}`,
      `Map: ${map}`,
      `To change the time, reply here or call ${phone}.`,
    ].join('\n'),

  remind: (a: Appointment) =>
    [
      `Hello ${first(a.name)}, a reminder of your appointment at ${clinic} tomorrow, ${fmtWhen(a.start!)}.`,
      `Please bring a list of the medicines you take.`,
      `Map: ${map}`,
      `To change it, reply here or call ${phone}.`,
    ].join('\n'),

  reschedule: (a: Appointment, oldStart: string) =>
    [
      `Hello ${first(a.name)}, your appointment at ${clinic} has been moved to ${fmtWhen(a.start!)}. The earlier time, ${fmtWhen(oldStart)}, is cancelled.`,
      `To change it again, reply here or call ${phone}.`,
    ].join('\n'),

  cancel: (a: Appointment) =>
    `Hello ${first(a.name)}, your appointment at ${clinic}${a.start ? ` on ${fmtWhen(a.start)}` : ''} has been cancelled. To book again, reply here or call ${phone}.`,
};

/** wa.me link to the patient with the text prefilled. */
export function waTo(e164: string, text: string): string {
  return `https://wa.me/${e164.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
}
