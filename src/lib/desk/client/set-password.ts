/**
 * /desk/set-password/: one screen, three cases (see ../auth.ts):
 *   invite email → "Set your password"; reset email → "Choose a new password";
 *   signed in, no link → "Change password". Not signed in and no link → the sign-in page.
 * On save it goes to the desk, which says "Password saved".
 */
import { getToken, isConfigured } from '../auth';
import { completePasswordLink, PASSWORD_MIN, setPassword } from './password';

const $ = <T extends HTMLElement = HTMLElement>(sel: string) => document.querySelector<T>(sel)!;
const heading = $('[data-heading]');
const checking = $('[data-checking]');
const form = $<HTMLFormElement>('[data-password-form]');
const input = $<HTMLInputElement>('#new-password');
const error = $('[data-error]');
const toggle = $<HTMLButtonElement>('[data-toggle]');

const TITLES = { invite: 'Set your password', recovery: 'Choose a new password', change: 'Change password' } as const;

function setHeading(text: string) {
  heading.textContent = text;
  document.title = `${text} · Appointment desk`;
}

function showError(message: string | null) {
  error.textContent = message ?? '';
  error.hidden = !message;
  if (message) input.setAttribute('aria-invalid', 'true');
  else input.removeAttribute('aria-invalid');
}

async function start() {
  for (const el of document.querySelectorAll('[data-min]')) el.textContent = String(PASSWORD_MIN);
  checking.hidden = false;
  form.hidden = true;
  $('[data-link-error]').hidden = true;
  showError(null);
  if (!isConfigured()) {
    checking.hidden = true;
    $('[data-not-configured]').hidden = false;
    return;
  }
  let kind: 'invite' | 'recovery' | null;
  try {
    kind = await completePasswordLink();
  } catch (e) {
    checking.hidden = true;
    setHeading('Link not valid');
    $('[data-link-error-text]').textContent = e instanceof Error && e.message ? e.message : 'This link has expired or was already used.';
    $('[data-link-error]').hidden = false;
    return;
  }
  if (!kind && !(await getToken().catch(() => null))) {
    location.replace('/desk/login/');
    return;
  }
  setHeading(TITLES[kind ?? 'change']);
  checking.hidden = true;
  form.hidden = false;
  $('[data-back]').hidden = kind !== null;
  input.focus();
}

toggle.addEventListener('click', () => {
  const show = input.type === 'password';
  input.type = show ? 'text' : 'password';
  $('[data-toggle-text]').textContent = show ? 'Hide' : 'Show';
});

form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const password = input.value;
  if (!password) return showError('Enter a new password.');
  if (password.length < PASSWORD_MIN) return showError(`Use at least ${PASSWORD_MIN} characters.`);
  showError(null);
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  submit.disabled = true;
  try {
    await setPassword(password);
    location.replace('/desk/?saved=password');
  } catch (e) {
    showError(e instanceof Error && e.message ? e.message : 'Could not save the password. Try again.');
    submit.disabled = false;
    input.focus();
  }
});

void start();
// A link opened in a tab already on this page changes only the #… part, which doesn't reload the page.
window.addEventListener('hashchange', () => {
  if (/(access_token|error|token_hash)=/.test(location.hash)) void start();
});
