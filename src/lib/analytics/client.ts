/**
 * Browser side of analytics (flag `analytics`). One delegated listener counts taps on:
 *   tel: links → call_tap (emergency_call_tap for the emergency number) · wa.me links → whatsapp_tap ·
 *   map/directions links → directions_tap · form submits → form_submit.
 * V1/V2 markup needs no changes; `data-track-place` / `data-track-form` attributes are optional hints.
 *
 * Also loads the Cloudflare Web Analytics beacon (cookieless page views + Web Vitals) when a token
 * is configured. Nothing is sent when the visitor's browser signals Global Privacy Control or Do Not Track.
 */
import { FORMS, safePath, type AnalyticsEvent, type EventName, type FormName, type Place } from './events';

export interface AnalyticsConfig {
  endpoint: string;
  cfBeaconToken: string;
  /** Digits of the emergency and main numbers, to tell emergency calls apart when they differ. */
  emergencyTel: string;
  phoneTel: string;
  lang: 'en' | 'hi';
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

  if (cfg.cfBeaconToken) {
    const s = document.createElement('script');
    s.defer = true;
    s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    s.dataset.cfBeacon = JSON.stringify({ token: cfg.cfBeaconToken });
    document.body.append(s);
  }

  const send = (e: EventName, el: Element, f?: FormName) => {
    const evt: AnalyticsEvent = { e, p: safePath(location.pathname), l: cfg.lang, w: placeOf(el), ...(f ? { f } : {}) };
    // Debug/test hook (no network): the V3 preview page and Playwright listen for this.
    window.dispatchEvent(new CustomEvent('clinic:analytics', { detail: evt }));
    const body = JSON.stringify(evt);
    try {
      if (navigator.sendBeacon?.(cfg.endpoint, new Blob([body], { type: 'application/json' }))) return;
    } catch {
      /* fall through */
    }
    fetch(cfg.endpoint, { method: 'POST', body, keepalive: true, headers: { 'content-type': 'application/json' } }).catch(() => {});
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
