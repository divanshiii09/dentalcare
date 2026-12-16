# Content manager (Decap CMS)

The content manager lets clinic staff change text, fees, hours and dentist details in a web form. They do not need to touch code. It runs at `/admin/` once the `cms` flag in `src/config/features.ts` is on; with the flag off, `/admin/` does not exist.

Files:

- `src/components/features/cms/admin.html`: the page that loads the content manager, served at `/admin/` only when the `cms` flag in `src/config/features.ts` is on.
- `src/components/features/cms/config.yml`: what can be edited, and the rules for each field, served at `/admin/config.yml` (same flag).
- `scripts/check-cms-config.mjs`: checks the config against the content. Run `node scripts/check-cms-config.mjs` after every change to `config.yml`, to a content schema, to `site.ts` or to the option lists (`concernKeys`, `diagramKeys`, `problemKeys`, the Learn `audience` choices). It fails if a file uses a key the forms do not have, if a saved value would break a form rule, or if a dropdown no longer matches its list in the code. To check another tree (for example an extracted branch), add `--root <folder>`.

## What it edits

| Section | Files | Notes |
|---|---|---|
| Clinic settings | `src/data/clinic.json` | Every fact in `site.ts`: name, address, phones, WhatsApp, hours and holidays, consultation and X-ray fees, EMI lender, landmarks, access, Google rating, grievance officer. **Not live yet** (see below). |
| Dentists | `src/content/dentists/` | English only. |
| Treatments | `src/content/treatments/` | Clinical. Needs dentist review. Every section of the page: key facts, fee, signs, types, alternatives, steps (with diagram), comfort, aftercare, cost factors, risks, warning signs, questions, related treatments. |
| Problem pages | `src/content/problems/` | Clinical. Edit only; the 8 pages are fixed. Includes the "get help today" signs shown in the red box. |
| Aftercare guides | `src/content/aftercare/` | Clinical. Key points and the "call us if" signs shown in the red box. |
| Learn articles | `src/content/learn/` | Clinical. Includes related treatments. |
| Hindi versions | `src/content/<section>/hi/` | Edit only. The developer adds new Hindi files after a fluent speaker has checked them. Hindi treatment pages have no fee fields: they show the fee from the English page with the same file name, so fees are changed on the English page only. |

It does not edit page layout, design, legal pages or forms. Some page text also lives in code (`src/data/*.ts`: home page tiles, general questions, safety and first-visit text, Hindi treatment text). Those stay with the developer.

**Clinic settings depend on an integration request.** `src/config/site.ts` (owned by V1) still holds the clinic facts in code. The request is for `site.ts` to read them from `src/data/clinic.json`. Until that is merged, the file does not exist and changes in Clinic settings do nothing. Do not use that section before then.

## Run it on your computer (developer)

1. In the project folder, start the local file server: `npx decap-server`. Leave it running. It listens on port 8081 and needs no login.
2. In a second terminal, start the site with the `cms` flag on for this run only: `V3_FEATURES=cms npm run dev -- --port 4323 --ignore-lock`.
3. Open `http://localhost:4323/admin/`.

By default, changes are saved straight to the files on disk. To try the Draft / In review / Ready board, start the server with `MODE=git npx decap-server` instead. That mode makes commits in your local repository, so use a scratch branch.

`local_backend: true` in `config.yml` only works on `localhost`. It has no effect on the live site.

## Before go-live

Ask the user before creating any account, app, Vercel project or function, and before deploying.

1. **GitHub repository.** A private repository, owned by the clinic (preferred) or the developer. Put its `owner/repo` in `backend.repo` and confirm `backend.branch`.
2. **GitHub OAuth app.** Created under the same owner. Its callback URL points to the proxy below. The client secret is stored only as an environment variable of the proxy (marked Sensitive in Vercel), never in this repository.
3. **OAuth proxy.** Decap's GitHub backend needs a small server that holds the OAuth app's secret and hands the browser a token. It does not exist yet; `backend.base_url` and `auth_endpoint` are placeholders. Options on Vercel, in order of preference:
   - **A separate small Vercel project** (own repository) running a maintained open-source Decap/Netlify-CMS GitHub OAuth provider written for Vercel Functions, on a subdomain such as `cms-auth.<clinic domain>`. Read its code and pin its version. Put its URL in `base_url` and its login path (often `api/auth`) in `auth_endpoint`. Keeps the CMS secret out of the clinic site's project.
   - **Two Vercel Functions in this project** (`/api/auth` and `/api/callback`), next to V1's booking function. Fewer moving parts, but the function code is V1's area and the OAuth secret then lives in the site's project. `base_url` becomes the site's own domain.
   - **A hosted OAuth proxy service.** Least work, but a third party then sees every editor's GitHub token; only with a written agreement.
4. **Domain.** Set `site_url` and `display_url` to the clinic's domain.
5. **Who gets access.** Each staff member signs in with their own GitHub account, invited to the repository with write access. Turn on two-factor sign-in for every account. Never share a password or one common login. Remove access on the day someone leaves.
6. **Clinic settings.** Merge the `clinic.json` integration request first, or hide the section.

Every line in `config.yml` that needs a real value is marked `# CLIENT:` or `# TODO before go-live:`.

## How a change goes live

Each change moves through **Draft → In review → Ready → Publish**. On GitHub, each change is a pull request. "Publish" merges it into `main` (the Vercel project's Production Branch), and Vercel rebuilds and redeploys the site in a few minutes.

**Clinical pages** (treatments, problem pages, aftercare, Learn, and their Hindi versions):

1. Staff write the change and move it to **In review**.
2. The reviewing dentist reads it in the preview.
3. If it is correct, they set **Medically reviewed by** to their own name and **Last reviewed** to today's date. They also tick **Signed off by the reviewing dentist**. Only the reviewing dentist ticks it.
4. Only then is it moved to **Ready** and published.

Before launch, every clinical page (treatments, problem pages, aftercare guides, Learn articles, and their Hindi versions) must be signed off. Until then the page shows a "pre-launch draft" line. The **Not signed off yet** filter in each clinical section lists what is left.

Nobody publishes a clinical page the reviewing dentist has not approved. The content manager cannot enforce who clicks Publish, so this is a clinic rule. Hindi changes also need a check by a fluent speaker.

**Dentist entries:** copy the registration number exactly from the State Dental Council certificate. Use "specialist" or "consultant" only for a dentist with the matching MDS.

## Rules built into the forms

- Titles, summaries, descriptions, roles, page text, every line of the treatment sections, and the key points and warning signs on problem and aftercare pages reject promotional claim words (the banned list in `CLAUDE.md`). The error message names them. Describe facts instead.
- Short "scan first" fields have word limits that match the build: headings and titles at most 6 words, bullets and one-line texts at most 10, tile labels and step titles at most 4. Red "call us" boxes take at most 3 lines. The form rejects longer text, because the site would not build with it. Long explanations go in the page text, which shows under "More detail".
- Icons on tiles, steps and cards are picked from a list. The list matches the icons the site can draw, and `npm run check:cms` fails if the two drift apart.
- The EMI lender field takes the lender's name only. Never write "no-cost EMI"; the form rejects it.
- The registration number cannot be empty.
- Phone, WhatsApp, PIN code, email and opening times must match their format.
- Fees are numbers in ₹, as a range. The page always adds the line about a written estimate.
- The Google rating is a number and a review count with a link. Reviews are never quoted.
- Lift, step-free entrance and accessible toilet are Yes, No or Not confirmed. "Not confirmed" is shown to patients as "Ask us".
- The website address and time zone are in the settings file but hidden in the form. Only the developer changes them (the address must match `astro.config.mjs`).
- Photos go into `src/assets/<section>/`, so the site can resize them. Use only photos from the clinic's own shoot, with consent. No stock photos, no before/after photos.

## Known limits

- Saving an entry rewrites its header. Comments in the file (such as `# CLIENT` notes) are removed. Keep such notes in `progress.md`.
- If someone clears an optional field, the content manager saves an empty value instead of removing it: `""` for a number ("To (₹)", "Year", "Years in practice") and `null` for a dropdown (a step's diagram, "Home page tiles") or for "Treated by". The current schemas then fail the build. Proposed integration request: the V1 and V2 schemas treat `""` and `null` as "not set". Until then, do not clear these fields; ask the developer.
- New file names come from the title. The 11 treatment files have fixed names that other pages link to: edit them, never delete and recreate them.
- Hindi folders that do not exist yet show an empty list.

## Effect on patient pages

None. Decap is loaded from unpkg only on `/admin/`, pinned to an exact version with an integrity hash. The `/admin/` page is marked `noindex, nofollow`. Patient pages load no extra script and set no cookies. Staff sign-ins are kept in the browser's local storage, which only the `/admin/` page reads.

To upgrade Decap, change the version in `src/components/features/cms/admin.html`, recompute the integrity hash (the command is in that file), test locally, then run the check script.
