/**
 * Browser side of analytics (flag `analytics`). One delegated listener counts taps on:
 *   tel: links → call_tap (emergency_call_tap for the emergency number) · wa.me links → whatsapp_tap ·
 *   map/directions links → directions_tap · form submits → form_submit.
 * V1/V2 markup needs no changes; `data-track-place` / `data-track-form` attributes are optional hints.
 *
 * Page views and the taps go to Vercel Web Analytics (cookieless). Its script and intake are served from
 * the site's own domain (`/_vercel/insights/…`), so there is no third-party request. Taps are Vercel
 * custom events, `va('event', { name, data })`, which need the Pro (or Enterprise) plan; on Hobby only
 * page views are counted. Docs: vercel.com/docs/analytics/custom-events (plain HTML section).
 *
 * Nothing loads, and nothing is sent, when the browser signals Global Privacy Control or Do Not Track.
 * `beforeSend` strips query strings and hashes from every URL Vercel records and drops excluded pages.
 */
import { FORMS, safeUrl, type AnalyticsEvent, type EventName, type FormName, type Place } from './events';

type Va = (...args: unknown[]) => void;
declare global {
  interface Window {
    va?: Va;
    vaq?: unknown[];
  }
}

export interface AnalyticsConfig {
  /** Vercel Web Analytics script, same origin. */
  scriptSrc: string;
  /** Pages Vercel must never record (also never rendered there; this is the second line of defence). */
  excludePaths: string[];
  /** Digits of the emergency and main numbers, to tell emergency calls apart when they differ. */
  emergencyTel: string;
  phoneTel: string;
}

const DIRECTIONS_RE = /(^|\.)google\.[a-z.]+\/maps|maps\.google\.|maps\.app\.goo\.gl|goo\.gl\/maps|mappls\.com/i;

function optedOut(): boolean {
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  return nav.globalPrivacyControl === true || navigator.doNotTrack === '1';
}

/**
 * Emergency call: a link styled as an emergency (red is reserved for emergencies, CLAUDE.md), or marked
 * data-track="emergency", or dialling the emergency number when it differs from the main number
 * (the clinic may use one number for both).
 */
function isEmergencyCall(a: HTMLAnchorElement, digits: string, cfg: AnalyticsConfig): boolean {
  if (a.dataset.track === 'emergency' || /(^|\s)(text|bg|border)-emergency(\s|$)/.test(a.className)) return true;
  return !!cfg.emergencyTel && cfg.emergencyTel !== cfg.phoneTel && digits === cfg.emergencyTel;
}

function placeOf(el: Element): Place {
  const hinted = el.closest<HTMLElement>('[data-track-place]')?.dataset.trackPlace;
  if (hinted === 'sticky-bar' || hinted === 'header' || hinted === 'utility-bar' || hinted === 'footer' || hinted === 'page') return hinted;
  if (el.closest('[data-action-bar]')) return 'sticky-bar';
  // The utility bar is the block right before the site <header> (see BaseLayout).
  if (document.querySelector('body > header')?.previousElementSibling?.contains(el)) return 'utility-bar';
  if (el.closest('header')) return 'header';
  if (el.closest('footer')) return 'footer';
  return 'page';
}

function formNameOf(form: HTMLFormElement): FormName {
  const hinted = form.dataset.trackForm;
  if (hinted && (FORMS as readonly string[]).includes(hinted)) return hinted as FormName;
  const path = location.pathname.replace(/^\/hi\//, '/');
  if (path.startsWith('/book/')) return 'book';
  if (path.startsWith('/video-consult/')) return 'video';
  if (path.startsWith('/international/')) return 'international';
  if (path.startsWith('/register/')) return 'register';
  if (path.startsWith('/contact/')) return 'contact';
  return 'other';
}

export function startAnalytics(cfg: AnalyticsConfig) {
  if (optedOut()) return;

  // Vercel's documented plain-HTML snippet: calls are queued in window.vaq until the script loads.
  window.va =
    window.va ||
    function () {
      // eslint-disable-next-line prefer-rest-params
      (window.vaq = window.vaq || []).push(arguments);
    };
  window.va('beforeSend', (event: { url: string }) => {
    const url = safeUrl(event.url, cfg.excludePaths);
    return url ? { ...event, url } : null;
  });
  if (!document.querySelector(`script[src="${cfg.scriptSrc}"]`)) {
    const s = document.createElement('script');
    s.defer = true;
    s.src = cfg.scriptSrc;
    document.head.append(s);
  }

  const send = (name: EventName, el: Element, form?: FormName) => {
    const evt: AnalyticsEvent = { name, data: { place: placeOf(el), ...(form ? { form } : {}) } };
    // Debug/test hook (no network): the V3 preview page and Playwright listen for this.
    window.dispatchEvent(new CustomEvent('clinic:analytics', { detail: evt }));
    window.va?.('event', evt);
  };

  document.addEventListener(
    'click',
    (ev) => {
      const a = (ev.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute('href') ?? '';
      if (href.startsWith('tel:')) {
        const digits = href.replace(/\D/g, '');
        send(isEmergencyCall(a, digits, cfg) ? 'emergency_call_tap' : 'call_tap', a);
      } else if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) {
        send('whatsapp_tap', a);
      } else if (a.dataset.track === 'directions' || DIRECTIONS_RE.test(href)) {
        send('directions_tap', a);
      }
    },
    { capture: true },
  );

  // Bubble phase on document: form-level validation handlers have already run, so a blocked
  // (invalid) submit is not counted.
  document.addEventListener('submit', (ev) => {
    if (!ev.defaultPrevented) send('form_submit', ev.target as HTMLFormElement, formNameOf(ev.target as HTMLFormElement));
  });

  // Forms that send with fetch() (and so always preventDefault) report success explicitly:
  //   form.dispatchEvent(new CustomEvent('clinic:form-sent', { bubbles: true }))
  document.addEventListener('clinic:form-sent', (ev) => {
    const form = ev.target as HTMLFormElement;
    if (form instanceof HTMLFormElement) send('form_submit', form, formNameOf(form));
  });
}
