/** Staff sign-in (/desk/login/). Uses only the contract in ../auth.ts. */
import { isConfigured, signIn } from '../auth';

const form = document.querySelector<HTMLFormElement>('[data-login-form]')!;
const note = document.querySelector<HTMLElement>('[data-not-configured]')!;
const error = document.querySelector<HTMLElement>('[data-login-error]')!;

if (!isConfigured()) {
  form.hidden = true;
  note.hidden = false;
}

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
