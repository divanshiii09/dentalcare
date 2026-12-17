/** Staff sign-in (/desk/login/) and "Forgot password?". Uses only the contract in ../auth.ts. */
import { isConfigured, signIn } from '../auth';
import { requestPasswordReset } from './password';

const form = document.querySelector<HTMLFormElement>('[data-login-form]')!;
const note = document.querySelector<HTMLElement>('[data-not-configured]')!;
const error = document.querySelector<HTMLElement>('[data-login-error]')!;

const forgot = document.querySelector<HTMLDetailsElement>('[data-forgot]')!;
const forgotForm = document.querySelector<HTMLFormElement>('[data-forgot-form]')!;
const forgotEmail = document.querySelector<HTMLInputElement>('#forgot-email')!;
const forgotError = document.querySelector<HTMLElement>('[data-forgot-error]')!;
const forgotSent = document.querySelector<HTMLElement>('[data-forgot-sent]')!;

if (!isConfigured()) {
  form.hidden = true;
  forgot.hidden = true;
  note.hidden = false;
}

// Carry over the email already typed above.
forgot.addEventListener('toggle', () => {
  if (forgot.open && !forgotEmail.value) forgotEmail.value = (form.elements.namedItem('email') as HTMLInputElement).value.trim();
});

forgotForm.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const email = forgotEmail.value.trim();
  const fail = (msg: string | null) => {
    forgotError.textContent = msg ?? '';
    forgotError.hidden = !msg;
    if (msg) forgotEmail.setAttribute('aria-invalid', 'true');
    else forgotEmail.removeAttribute('aria-invalid');
  };
  forgotSent.hidden = true;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('Enter your staff email, e.g. name@example.com.');
  fail(null);
  const submit = forgotForm.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  submit.disabled = true;
  try {
    await requestPasswordReset(email);
    // Same answer whether or not the address is a staff one.
    forgotSent.textContent = 'If this is a staff email, a link is on its way. Check your inbox.';
    forgotSent.hidden = false;
  } catch (e) {
    fail(e instanceof Error && e.message ? e.message : 'Could not send the link. Try again.');
  } finally {
    submit.disabled = false;
  }
});

form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const fd = new FormData(form);
  const email = String(fd.get('email') ?? '').trim();
  const password = String(fd.get('password') ?? '');
  const show = (msg: string | null) => {
    error.textContent = msg ?? '';
    error.hidden = !msg;
    for (const el of form.querySelectorAll('input')) {
      if (msg) el.setAttribute('aria-invalid', 'true');
      else el.removeAttribute('aria-invalid');
    }
  };
  if (!email || !password) {
    show('Enter your email and password.');
    return;
  }
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  submit.disabled = true;
  try {
    await signIn(email, password);
    location.replace('/desk/');
  } catch (e) {
    show(e instanceof Error && e.message ? e.message : 'Wrong email or password');
    submit.disabled = false;
  }
});
