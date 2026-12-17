# Appointment desk: database setup (Supabase, Mumbai)

Owner: V4 desk backend. **Nothing here has been created.** Creating the Supabase project, inviting staff and setting Vercel variables are outward-facing: each step needs the user's go-ahead, and the account should belong to the clinic (or the team's organisation), not to a personal login.

Until these steps are done the desk runs in **demo mode**: `/api/desk/*` answers `503`, and the desk UI keeps sample data in that browser only. The website's booking form keeps working exactly as before (email to the front desk).

## What runs where

| Piece | Where | Code |
|---|---|---|
| Desk pages `/desk/` | Static pages on Vercel | `src/pages/desk/`, `src/components/desk/` (desk UI session) |
| Staff sign-in | Supabase Auth (email + password), from the browser | `src/lib/desk/auth.ts` |
| Desk API `/api/desk/*` | The site's Vercel Function, Mumbai (`bom1`) | `src/pages/api/desk/`, `src/lib/desk/server/` |
| Database | Supabase Postgres, **ap-south-1 (Mumbai)** | `supabase/migrations/0001_desk.sql` |
| Website requests → database | `POST /api/book/`, with the service-role key | `src/pages/api/book.ts`, `src/lib/desk/server/save.ts` |

- Every desk call carries the staff member's own access token, so Postgres **row-level security** decides what they see. Only people with a row in `staff` can read or change appointments.
- The service-role key (which bypasses RLS) is used **only** by the booking function, to insert website requests. It never reaches a browser.
- The booking function sends the email and saves to the database side by side. The patient gets "request received" if **either** worked, so a database outage never loses a request that was emailed, and the reverse.

## 1. Create the project

1. In the clinic's Supabase organisation: **New project**.
   - **Region: South Asia (Mumbai) — `ap-south-1`.** It cannot be changed later.
   - Database password: generate one and keep it in the clinic's password manager. The site never uses it.
   - Plan: **Pro** for the live clinic. Free projects pause after a week without activity and have no daily backups.
2. **Authentication → Sign In / Providers:**
   - Turn **off** "Allow new users to sign up". Staff are added by an admin only.
   - Keep the **Email** provider on and "Confirm email" on.
   - Minimum password length: 10 or more.
3. **Authentication → URL Configuration:**
   - Site URL: `https://<clinic domain>/desk/set-password/`. Invite and password-reset emails open this page.
   - Redirect URLs: add `https://<clinic domain>/desk/**`
4. **Authentication → Emails → SMTP Settings:** turn on custom SMTP with the clinic's email provider (the same one as `MAIL_*`, from a sender on the clinic's domain).
   - Supabase's built-in email sends only to members of the Supabase organisation, a few per hour, so invites and reset emails would not reach staff without it.
   - Skip this step only if you will create every staff user with a temporary password (step 4, option B) and nobody uses "Forgot password?".
5. **Optional: Authentication → Emails → Templates.** Some email security scanners (for example Outlook's link checks) open links before the person does, which uses up a one-time link. Links with a token hash are used only when the set-password page itself runs, so a scanner opening the link does not use it up. The desk reads both styles. Set these:
   - **Invite user:** `<a href="{{ .SiteURL }}?token_hash={{ .TokenHash }}&type=invite">Set your password</a>`
   - **Reset password:** `<a href="{{ .SiteURL }}?token_hash={{ .TokenHash }}&type=recovery">Choose a new password</a>`

## 2. Turn on pg_cron (for the 90-day deletion)

**Integrations → Cron → Enable** (older dashboards: **Database → Extensions → `pg_cron`**). Do this before step 3.

## 3. Run the migrations

**SQL Editor → New query →** paste the whole of `supabase/migrations/0001_desk.sql` **→ Run.** Then do the same with `supabase/migrations/0002_records.sql` (patient records) `supabase/migrations/0003_no_double_booking.sql` and `supabase/migrations/0004_unassigned_blocks_all.sql`. Run them in that order; the desk API needs all four.
(With the Supabase CLI instead: `supabase link --project-ref <ref>` then `supabase db push`.)

It creates:

- `staff`: who may use the desk (`front_desk`, `dentist` or `admin`).
- `appointments`: one row per request or booking. Its checks are E.164 phone, the fixed status and source lists, and a note of at most 80 characters. A `confirmed` row must have a start time.
- `appointment_events`: an audit row for every status change, with who made it. Database triggers write it; nobody can edit it.
- The RLS policies, and column grants that let staff change only status, time, duration, dentist, note, "reminder sent", the check-up reminders choice, a STOP (`reminders_stopped_at`) and the message language (`lang`: `en`, `hi` or empty).
- Reminders have two fields:
  - `reminders_opt_in` is consent to check-up reminders (recalls): the booking form's optional box, or agreed at the desk.
  - `reminders_stopped_at` is when the patient said STOP. While it is set, no reminders go out, not even the 24-hour one.
- A STOP sticks to the mobile number. A trigger starts each new appointment with the number's STOP, even when the reminders box was ticked on the website. Only the front desk clears a STOP, by turning reminders back on in the desk. With `0002` applied, the STOP is also kept on patient records (below).
- A daily job `desk-retention` at **02:00 IST**. It deletes `requested`, `cancelled` and `no_show` rows 90 days after their last change. Confirmed, arrived and done visits stay.

Check it worked:

```sql
select jobname, schedule, command from cron.job;   -- desk-retention | 30 20 * * * (20:30 UTC = 02:00 IST)
```

If the migration printed "pg_cron is not enabled", do step 2 and run only the last block of the file (`do $$ … cron.schedule …`) again.

`0002_records.sql` adds patient records:

- `patients`: name, phone, birth year, sex, language, an admin note, the check-up reminders choice and the STOP (`reminders_stopped_at`).
  - The STOP belongs to the mobile number. Triggers keep it the same on every patient record and appointment with that phone. Setting or clearing it on one row (a visit or a patient record) applies it to all of them, family members sharing the phone included.
  - New records and visits start with the number's STOP, even with the reminders box ticked. A new row never clears it: only a desk change back to empty does.
  - A patient record moved to another number takes that number's STOP if the clinic knows the number, and keeps its own if not.
  - Medical alerts come from a fixed list only: diabetes, blood thinners, heart condition, high blood pressure, pregnancy, local-anaesthetic allergy, penicillin allergy.
  - There are no free-text clinical notes, diagnoses or X-rays.
  - Phone numbers are not unique, because family members share phones.
- `treatment_courses`: one treatment over several sittings, for example "Root canal · 36 · 3 sittings".
  - A trigger counts the course's appointments marked **done**.
  - The course becomes `in_progress` at the first sitting done and `completed` at the planned count. It goes back if a sitting is undone. A `stopped` course stays stopped.
- `appointments` gains `patient_id`, `course_id` and `sitting_no`. The database checks that a course belongs to the same patient as the appointment.
- `record_events`: an audit of who added or changed which fields of a patient or course, and when. It records field names only, never values.
- **Access:** RLS as for appointments, so only staff can see or change records. Staff cannot delete records or change `consent_at` or `sittings_done`.
- **No automatic deletion:** see "Patient records: keeping and deleting" below.

A website request is linked to a patient automatically when its phone matches **exactly one** patient. With several matches (a shared family phone) or none, the front desk links it by hand.

`0003_no_double_booking.sql` turns on `btree_gist` and stops two confirmed, arrived or done visits from overlapping for the same dentist, and `0004` stops a visit with no dentist from overlapping any visit, even when two people confirm at the same moment; the desk then answers 409 "That time was just taken. Pick another time." Requested, cancelled and no-show rows don't hold a slot.

## 4. Add staff

For each person (front desk, dentists, the clinic owner as `admin`), create the user in one of two ways, then give them a staff row.

**Option A: invite (needs custom SMTP, step 1.4).**
1. **Authentication → Users → Add user → Send invitation** to their work email.
2. They open the email. The link lands on the desk's set-password screen (`/desk/set-password/`), where they choose a password (at least 10 characters) and are signed in.
3. An invitation link works once and expires after 24 hours (Supabase's default). If it has expired, send a new one.

**Option B: temporary password (works without email).**
1. **Authentication → Users → Add user → Create new user:**
   - Their work email and a temporary password.
   - Tick **Auto Confirm User**.
   - Give them the password in person, never on WhatsApp or by email.
2. After their first sign-in, they choose their own password on the set-password screen.

**Then, for either option, give them a staff row in the SQL Editor:**

   ```sql
   insert into public.staff (id, email, name, role)
   select id, email, 'Reception', 'front_desk'      -- name as shown in the desk; role: front_desk | dentist | admin
   from auth.users where email = 'reception@clinic.example';
   ```

A user without a staff row can sign in to Supabase but gets `403` from the desk and sees no data.

**Remove someone:** delete them under Authentication → Users. Their staff row goes with them, and the audit keeps their id.

**Passwords:**
- **Change:** a signed-in staff member opens the set-password screen.
- **Forgotten:** "Forgot password?" on the sign-in screen emails a reset link to the set-password screen. This needs custom SMTP. Without it, an admin sets a new temporary password under Authentication → Users.

The set-password screen itself (`/desk/set-password/`) is built by the desk UI. It uses `completePasswordLink()`, `setPassword()` and `requestPasswordReset()` in `src/lib/desk/auth.ts`.

## Patient records: keeping and deleting

- **Keep:** while the patient is active, and for at least **3 years after the last visit**, as the Dental Council of India's rules require. Nothing deletes patients or courses automatically.
- **Find records past the minimum** (for a yearly review by the clinic owner):

  ```sql
  select p.id, p.created_at, max(a.start) as last_visit
  from public.patients p left join public.appointments a on a.patient_id = p.id and a.status = 'done'
  group by p.id
  having coalesce(max(a.start), p.created_at) < now() - interval '3 years';
  ```

- **Delete on a verified request** (DPDP erasure, after the minimum period):
  1. Confirm the request with the grievance officer and check who is asking. Note the date in the grievance log.
  2. In the SQL Editor, as an admin:

     ```sql
     delete from public.patients where id = '<patient id>';
     ```

     This also deletes the patient's treatment courses and every appointment linked to them.
  3. Delete any unlinked requests with the same phone, if the patient asked for those too:

     ```sql
     delete from public.appointments where patient_id is null and phone = '+91XXXXXXXXXX';
     ```

  The audit tables keep only ids, field names and times, never names or numbers.

## 5. Set the Vercel environment variables

Find the values in the Supabase project under **Project Settings → API Keys**. Use the anon and service_role keys, or the newer publishable and secret keys; both work. Set them in the Vercel project under **Settings → Environment Variables**, for Production:

| Variable | Value | Notes |
|---|---|---|
| `PUBLIC_SUPABASE_URL` | `https://<project-ref>.supabase.co` | Built into the desk pages and read by the function. |
| `PUBLIC_SUPABASE_ANON_KEY` | anon (or publishable) key | Public by design: it only grants what RLS allows. |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role (or secret) key | **Mark as Sensitive.** Server only. Never give it a `PUBLIC_` name, and never put it in code or chat. |

**Redeploy afterwards.** `PUBLIC_*` values are built into the desk pages at build time, so they take effect only after a new build.

Only the URL and anon key set: the desk works, but website requests are only emailed and not saved. All three set: website requests appear under **Requests** too.

For Preview deployments, use a **separate** Supabase test project, never the clinic's live data.

## 6. Check it

1. `https://<domain>/api/desk/me/` with no token should answer **401**, not 503.
2. Sign in at `/desk/` with a staff account. You should see your name, and no "demo" label.
3. Send a test request from `/book/`. It should arrive by email **and** under Requests.
4. Confirm it, mark it Arrived, then Done. In the SQL Editor, `select * from appointment_events order by at desc limit 5;` should show the three changes with your user id.
5. Invite yourself, or use "Forgot password?". The email link should open the set-password screen, and the new password should work for signing in.

## Local development

```bash
PUBLIC_SUPABASE_URL=https://<test-ref>.supabase.co PUBLIC_SUPABASE_ANON_KEY=<test anon key> npm run dev -- --port 4521 --ignore-lock
```

Add `SUPABASE_SERVICE_ROLE_KEY=<test key>` to save test bookings too. Use a test project only.

## Tests (no account needed)

```bash
npm run test:desk
```

This runs two sets of tests:

- Unit tests for validation and mapping.
- The migration in PGlite, an embedded Postgres, with a stub of Supabase's `auth` schema. It checks RLS, grants, the audit trigger, the constraints and retention.

```bash
npm run test:desk:api
```

This builds the site, then calls the built Vercel Function against a mock Supabase and a mock email API. It covers:

- Every booking outcome: email only, database only, both, or one of them failing.
- 503 when the desk is not configured, 401 and 403 for bad sign-ins, and list, create, patch and search.

Build without the `PUBLIC_SUPABASE_*` variables set.

## Turning it off

Remove the three variables and redeploy. The desk goes back to demo mode, `/api/desk/*` answers 503, and booking goes back to email only. The data stays in Supabase until the project is deleted.

## Privacy

Supabase becomes a data processor, with data stored in Mumbai. The privacy notice must say so before the desk goes live: see `docs/desk/privacy-update.md`. That change is integration request V4B-1 for V1.

The desk stores no medical history and no free-text symptoms:

- `concern` is the booking form's fixed category.
- `note` is a short admin note of at most 80 characters.
- Logs hold error codes only, never names, phone numbers or concerns.
