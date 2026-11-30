/**
 * Inline, plain-language validation for V3 forms (WCAG 3.3.1/3.3.3): errors appear next to the
 * field, the field gets aria-invalid, and focus moves to the first problem. No CAPTCHA, no OTP.
 *
 * Rules (data-rule on the control): required · phone (Indian mobile; spaces, hyphens, +91 or 0 allowed) ·
 * phone-intl (+country code, or an Indian mobile) · checked (checkbox).
 * Messages: data-msg (empty / unticked) and data-msg-format (wrong format).
 */

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const digits = (v: string) => v.replace(/[\s\-().]/g, '');

export function isIndianMobile(value: string): boolean {
  const d = digits(value).replace(/^(\+91|0091|91(?=\d{10}$)|0(?=\d{10}$))/, '');
  return /^[6-9]\d{9}$/.test(d);
}

export function isPhoneIntl(value: string): boolean {
  const d = digits(value);
  if (d.startsWith('+') || d.startsWith('00')) return /^(\+|00)[1-9]\d{7,14}$/.test(d);
  return isIndianMobile(d);
}

const FORMAT_DEFAULTS: Record<string, string> = {
  phone: 'Enter a 10-digit mobile number, like 98765 43210.',
  'phone-intl': 'Enter the number with its country code, like +971 50 123 4567, or a 10-digit Indian mobile number.',
};

function check(el: Control): string | null {
  const rule = el.dataset.rule;
  if (!rule) return null;
  const value = el.value.trim();
  const empty = el.dataset.msg ?? 'Fill in this field.';
  if (rule === 'checked') return (el as HTMLInputElement).checked ? null : empty;
  if (!value) return rule === 'required' || el.required ? empty : null;
  if (rule === 'phone' && !isIndianMobile(value)) return el.dataset.msgFormat ?? FORMAT_DEFAULTS.phone;
  if (rule === 'phone-intl' && !isPhoneIntl(value)) return el.dataset.msgFormat ?? FORMAT_DEFAULTS['phone-intl'];
  return null;
}

export function showError(el: Control, message: string | null) {
  const box = el.closest('[data-field]')?.querySelector<HTMLElement>('[data-error]');
  el.setAttribute('aria-invalid', message ? 'true' : 'false');
  if (!box) return;
  box.hidden = !message;
  box.replaceChildren();
  if (message) {
    const sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = 'Error: ';
    box.append(sr, message);
  }
}

/** Validates every control with a data-rule; returns the first invalid one (or null). */
export function validateForm(form: HTMLFormElement, extra?: () => Control | null): Control | null {
  let first: Control | null = null;
  for (const el of form.querySelectorAll<Control>('[data-rule]')) {
    if (el.closest('[hidden]') || el.disabled) {
      showError(el, null);
      continue;
    }
    const msg = check(el);
    showError(el, msg);
    if (msg && !first) first = el;
  }
  const extraInvalid = extra?.() ?? null;
  return first ?? extraInvalid;
}

/**
 * Wire up a form. `onValid` may take over (return true to stop the normal submit, e.g. a review step).
 * `extra` runs custom checks (e.g. date of birth) and returns its first invalid control.
 */
export function initValidation(
  form: HTMLFormElement,
  opts: { onValid?: (form: HTMLFormElement) => boolean; extra?: () => Control | null } = {},
) {
  form.noValidate = true;
  let attempted = false;
  const started = Date.now();
  form.addEventListener('submit', (e) => {
    attempted = true;
    const invalid = validateForm(form, opts.extra);
    if (invalid) {
      e.preventDefault();
      invalid.focus();
      return;
    }
    if (opts.onValid?.(form)) {
      e.preventDefault();
      return;
    }
    // Time-to-fill for the server's bot check (V1's functions/api/book.ts), same as the booking form.
    const elapsed = form.querySelector<HTMLInputElement>('input[name="elapsed"]');
    if (elapsed) elapsed.value = String(Date.now() - started);
  });
  const recheck = (e: Event) => {
    const el = e.target as Control;
    if (attempted && el.dataset?.rule) showError(el, check(el));
  };
  form.addEventListener('change', recheck);
  form.addEventListener('focusout', recheck);
}
