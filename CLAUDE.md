# CLAUDE.md — Dental clinic website (India)

Freelance build of a website for a **single-location dental clinic in India**: **Dr. Gagan Dental Care, Guru Nanak Nagar, Jammu (J&K)** — lead dentist Dr. Gagan Deep Singh, J&K State Dental Council Reg. No. A-1439. Known facts, sources and the defaults we use are in **[docs/client/clinic-details.md](docs/client/clinic-details.md)**; anything not listed there (degrees, fees, photos, sterilisation details…) is still a clearly marked placeholder.

**The brief, in one line:** modern, but unmistakably a *medical provider* (dental-hospital feel — **not** edtech, fintech or startup), very simple to use, fast on mid-range Android phones, and compliant with Indian dental advertising ethics.

## Read these first (every session)

1. **This file** — rules, design system, ownership, how versions work.
2. **[progress.md](progress.md)** — what is done, your version's checklist, integration requests, client inputs still missing. Update it as you work.
3. **[reports/Indian dental clinic websites.md](reports/Indian%20dental%20clinic%20websites.md)** — the research (26 Indian dental sites analysed) and the full plan. "§n" in this file = section n of the plan in that report. Raw evidence: `research_notes/`.

---

## Non-negotiables

### The feel: hospital calm
- One cool primary (teal) on white, navy text, **one** warm colour used only on the Book button, **red only for emergencies and form errors**.
- Text-first hero, real clinic photos, line icons, borders instead of shadows, 8px corners, almost no motion.
- **Never:** gradients, frosted glass, neon/purple, 3D blobs, emoji icons, dark mode, carousels/sliders, background video, typewriter text, count-up counters, parallax, app-style bottom tab bars, pop-ups (on load or scroll), countdowns, stock smiling models, AI-generated people, cartoon tooth mascots, serif-and-gold "luxury" styling, Hinglish slogan headlines.

### Scan first, read only if you want to (the user's direction, 2026-12-16)
Patients scan; they don't read. Every page must make sense from its headings, icons and buttons alone.
- **First screen of every page:** one heading, one short line, the next action (Call · WhatsApp · Book, or the emergency number). No paragraph above the fold.
- **Word budget, visible by default** (excluding header, footer and sticky bar; text inside a closed "More detail" disclosure doesn't count): homepage ≤ 300 words; problem, treatment and aftercare pages ≤ 250; other pages ≤ 300; legal pages are exempt.
- **Pictures before paragraphs:** icon tiles for choices, numbered icon steps for "what to do" and "what happens", small option cards (name · when it fits · visits) instead of comparison prose, one-line fact chips (visits, numbing, cost from ₹…). Line icons only (Icon.astro style: 24px grid, 1.75 stroke); custom tooth icons are fine as plain line drawings, never mascots or cartoons.
- **Short lines:** headings ≤ 6 words; bullets ≤ 10 words; at most 3 bullets in a red "call now" box; paragraphs ≤ 2 short sentences.
- **Fold, don't delete, long explanations:** move them into a native `<details>`/`<summary>` "More detail" section (keyboard accessible, closed by default, content stays in the HTML for search engines). Delete text that repeats something already said on the page.
- **Locality out of headings:** "Guru Nanak Nagar" appears in the address, contact page, `<title>`, meta description and JSON-LD only, never in a visible heading or hero line.
- **Compliance stays, compressed to one line each:** the registration number, the "Reviewed by … · Reg. No. … · Last reviewed …" stamp, and the fee standing line. The booking form's DPDP notice stays visible above the submit button as short bullets plus a link to the privacy notice.

### Content & compliance
Rules in force: DCI Revised Dentists (Code of Ethics) Regulations 2014 (still applies under the National Dental Commission), the NDC advisory of 14 Oct 2026, the NMC 6 Oct 2026 advertising guidelines (doctors only, used as our benchmark), and the DPDP Act + Rules. We build to the strictest. Details: §6.

**Never on the site:** patient testimonials (carousels, videos, quoted reviews), before/after photos, celebrity sections, awards walls, offers / discounts / "free" / coupons / countdowns / refer-a-friend, AI smile previews, filmed procedures, fear marketing.

**Banned words** (§1 has replacements): best, No. 1, top, leading, most trusted, unmatched, first, painless, pain-free, 100%, guaranteed, assured results, success rate, world-class, state-of-the-art, advanced, gold standard, smile makeover / transformation, celebrity dentist. "Hospital" only if the clinic meets DCI 8.10 (default: "Dental clinic"). "Specialist"/"consultant" only for a dentist with the matching MDS.

Check before every commit:
```bash
grep -rniE "\b(best|no\.? ?1|top-rated|leading|painless|pain-free|guarantee[ds]?|100 ?%|world-class|state-of-the-art|gold standard|makeover|free (consultation|check-?up)|% off|discount|offer)\b" src/ --include=*.astro --include=*.md --include=*.ts
```

**Facts instead of claims:**
- Every dentist card, profile and review stamp shows the **State Dental Council name + registration number**. Degrees with university and year; memberships listed separately, never after the name.
- Fees as ranges with the standing line *"Final cost after examination; you get a written estimate before treatment starts."*
- Name equipment ("Class B autoclave", "digital X-ray (RVG)"), not adjectives.
- Every clinical page ends with **"Medically reviewed by Dr X, BDS, MDS (Branch) · [Council] Reg. No. A-xxxxx · Last reviewed [date]"**.
- Google rating = number + review count + "Read reviews on Google" link out. **Never quote reviews. Never output `aggregateRating` schema.**

**Forms (DPDP):** plain-language notice box above the submit button (what we collect, why, how long we keep it, how to withdraw, grievance officer, link to privacy notice); one **required, unticked** consent checkbox; a separate **optional, unticked** reminders opt-in. **No** CAPTCHA, OTP, email field, pre-ticked boxes, "How did you hear about us?", free-text medical history, or third-party form embeds.

**Analytics & privacy:** never send names, phone numbers or treatment details to analytics; no ad pixels; no cookies (so no cookie banner).

---

## Design system

Tokens live in `src/styles/global.css` (`@theme`). **Tailwind's default palette, fonts, text sizes and shadows are switched off** — only the classes below exist. Live reference page: `/styleguide/`.

| Class suffix | Hex | Use | Contrast |
|---|---|---|---|
| `brand` | #0B6B66 | Brand, links, Call button, icons, focus ring | white on it 6.35:1 |
| `brand-hover` | #084F4B | Hover / pressed | white on it 9.42:1 |
| `brand-tint` | #E1EFEC | Selected chips, info boxes | brand text on it 5.37:1 |
| `ink` | #102A43 | Headings, header text, footer background | 14.64:1 on white |
| `copy` | #3A4F5E | Paragraph text (body default) | 8.54:1 |
| `muted` | #5B6F7D | Captions, helper text | 5.23:1 white, 4.83:1 mist |
| `mist` | #F2F7F6 | Section bands, cards, utility bar | — |
| `line` | #CFE0DE | Decorative dividers **only** (never a control's only edge) | 1.37:1 |
| `line-strong` | #6B8A87 | Input borders, chip outlines | 3.74:1 |
| `cta` / `cta-hover` / `cta-border` | #F2B33D / #E09E1F / #B7791F | **Only** Book / Request appointment (navy text) | navy on it 7.87:1 |
| `emergency` / `emergency-tint` | #B42318 / #FDECEA | **Only** emergency number/tile/banner and form errors | 6.57:1 |
| `success` / `success-tint` | #18794E / #E7F4EE | "Open now", confirmations | 5.41:1 |
| `whatsapp` | #128C7E | WhatsApp glyph only | — |
| `footer-link` | #A9C7C3 | Links on the navy footer | 8.12:1 |

- **Type:** Figtree Variable for everything; Noto Sans Devanagari picks up Hindi. Sizes: `text-h1` 32px / `md:text-h1-lg` 44px, `text-h2` 26 / `text-h2-lg` 34, `text-h3` 20 / `text-h3-lg` 24 (h1–h3 are already styled in base CSS), `text-base` 18px body, `text-btn` 17px, `text-sm` 15px (the minimum). Weights 400/600/700 only. No all-caps letter-spaced labels. Reading width `max-w-measure` (70ch).
- **Shape & space:** `rounded-lg` (8px) buttons, inputs, cards; `rounded-xl` (12px) photos; `rounded-full` only for day/time chips. Spacing 4/8/12/16/24/32/48/64/96px. Sections `py-12 md:py-20`. Content in `<Container>` (`max-w-site` 1200px, `px-4 md:px-6`). Touch targets ≥ 48px (`min-h-12`).
- **Depth:** no shadows except `shadow-raised` for the sticky bar, a scrolled header and dialogs.
- **Icons:** `src/components/ui/Icon.astro` (Lucide paths, 1.75 stroke). Anyone may **append** icons; never change existing ones.
- **Photos:** professional shoot of the real clinic (entrance, reception, rooms, sterilisation room, equipment, uniform team portraits). Until the client supplies them, use **free-licence placeholder photos** (the user's decision, 2026-12-17: the empty boxes looked unfinished). Rules for them:
  - Subjects: clinic rooms, equipment and buildings only. No faces, no smiling models, no patients, no close-ups of teeth or mouths, no before/after.
  - Never put a stranger's photo on a real dentist's card or profile. Those keep a neutral portrait placeholder.
  - Files live in `src/assets/placeholder/` with names starting `placeholder-`, and each one is listed in `src/assets/placeholder/CREDITS.md` with its source, author and licence.
  - Render them through `astro:assets`.
  - Every one is replaced by the clinic's own shoot before launch.
- **Motion:** 150–200ms ease-out on hover/focus/accordions only; reduced-motion is respected globally.

Existing components: `layouts/BaseLayout.astro` (props: `title`, `description`, `whatsappMessage`, `isBookPage`, `noindex`), `components/layout/{UtilityBar,Header,Footer,StickyActionBar}.astro`, `components/ui/{Button,Container,Icon}.astro`. Button variants: `cta` (Book only), `primary` (Call), `outline` (WhatsApp/secondary), `emergency`.

---

## Stack & commands

- **Astro 7** (static output) + **Tailwind CSS 4** (CSS-first `@theme`), TypeScript strict, Node 24. Content in Markdown collections.
- Planned: **Vercel** hosting (user's decision, 2026-12-16; was Cloudflare Pages) with one **Vercel Function** for the booking form (V1; function region Mumbai `bom1`), **Decap CMS** so the clinic edits fees/hours/dentists (V3), **Vercel Web Analytics** (cookieless, V3). Every page stays prerendered static HTML; only `/api/*` runs as a function. The booking function emails the front desk; from V4 (2026-12-17) it also saves the request to the appointment desk's database (Supabase, Mumbai) when that is configured.
- Vercel's free Hobby plan is for non-commercial personal use only, so the clinic's live site needs a **Pro** plan (or the team's existing Pro team). Creating the account/project, connecting the domain and deploying all need the user's OK first.

```bash
npm install
npm run build
npm run dev -- --port 4321 --ignore-lock
```

- **Astro 7 auto-backgrounds `astro dev` when it detects an AI agent.** `--ignore-lock` keeps it in the foreground. Ports: **V1 4321, V2 4322, V3 4323** (`.claude/launch.json` has `dev-v1/2/3`). If `preview_start` doesn't come up, start the dev server with Bash (`run_in_background`) and navigate the browser pane to the URL.
- Every internal link ends with `/` (`trailingSlash: 'always'`).
- Verify every visual change at **360px** and desktop width before committing.

---

## Architecture rules

- **Single source of truth:** every clinic fact (name, phones, WhatsApp, address, hours, rating, grievance officer) comes from `src/config/site.ts`. Never hard-code them in pages, so numbers can't contradict each other.
- **Placeholders:** client facts we don't have stay as bracketed placeholders (`[Clinic name]`, `Dr [Name]`, `[A-00000]`) and `// CLIENT` comments. Never invent real-looking names or registration numbers. Placeholder fee ranges are allowed for layout (use the peer ranges in §4), but only in content/data files and marked `CLIENT`.
- **Local language:** URLs under `/hi/…` (Hindi is the placeholder until the client confirms the language). Shell strings in `src/i18n/ui.ts`; `localizedPaths` lists which pages exist in Hindi (links fall back to English). Write natural Hindi, not literal translation; flag it for review by a fluent speaker.
- **Content collections:** schemas live in `src/collections/core.ts` (V1: `dentists`, `treatments`) and `src/collections/library.ts` (V2: `problems`, `aftercare`, `learn`), registered in `src/content.config.ts`. Hindi entries go in a `hi/` subfolder with `lang: hi`. The placeholder reviewer is `dr-lead-dentist` — reference it as `reviewedBy: dr-lead-dentist`.
- **Fixed ids** (so versions can link to each other before the pages exist):
  - Treatments: `checkup-cleaning`, `fillings`, `root-canal-treatment`, `extraction-wisdom-teeth`, `dental-implants`, `crowns-bridges`, `dentures`, `braces-aligners`, `gum-treatment`, `childrens-dentistry`, `teeth-whitening` → `/treatments/<id>/`.
  - Problems (homepage router): `tooth-pain`, `broken-tooth`, `missing-teeth`, `gums`, `alignment`, `child`, `check-up`, `urgent` → V2 builds `/problems/<key>/`; until V2 lands, V1 links tiles to `/treatments/#<key>` (and `urgent` → `/emergency/`).
- **Feature flags:** `src/config/features.ts`. V3 features render only when their flag is `true`, through their own components/pages.
- **WhatsApp:** always via `waLink()` + `waMessages` in `src/lib/whatsapp.ts` (per-page prefilled messages, < 200 chars, never prefill name or health details).
- **Hours / open status:** `src/lib/hours.ts` (clinic time zone Asia/Kolkata).
- **Accessibility (WCAG 2.2 AA):** contrast per the table; targets ≥ 48px; focus never hidden by the sticky bar; Call/WhatsApp in the same place on every page; no CAPTCHA; real text (never text in images); pinch-zoom allowed; `lang` on Hindi content; inline plain-language errors next to the field; phone input accepts spaces/hyphens.
- **Performance budgets (mobile):** LCP ≤ 2.0s, INP ≤ 100ms, CLS ≤ 0.05; home < 500KB first load (excl. map), < 30KB JS, hero image < 100KB (AVIF/WebP), lazy-load below the fold, map loads on tap, ≤ 2 third-party requests, no jQuery/carousels/chat widgets.
- **SEO:** titles like "Root canal treatment in [Locality], [City] · [Clinic]"; `Dentist` + `Person` (with `hasCredential`) + `BreadcrumbList` JSON-LD, `reviewedBy`/`lastReviewed` on clinical pages; hreflang en-IN/hi-IN; **no city doorway pages**; no `aggregateRating`.

---

## Versions (phased releases)

| Version | Branch | Goal |
|---|---|---|
| **V1 — Launch** | `v1-launch` | Everything a patient needs on day one (report §8 "Must") |
| **V2 — Content depth** | `v2-content` | The "Should (1–3 months)" content library |
| **V3 — Advanced & hardening** | `v3-advanced` | "Later" features behind flags + CMS, analytics, quality tooling |
| **V4 — Appointment desk** (user's request, 2026-12-17) | `v4-desk-ui` + `v4-desk-backend` (two parallel sessions) | Staff-only desk to manage appointment requests |

**V4 — Appointment desk** (staff only; `/desk/`, `noindex`, out of the sitemap and robots-disallowed):
Minimal, scan-first staff UI on the same design tokens (desktop and phone). Screens: **Requests** (new website requests → pick a time → confirm by one-tap WhatsApp), **Today** (timeline; Arrived / Done / No-show), **Week**, **Add booking** (phone, WhatsApp or walk-in), **Find patient** (by phone or name), **Tomorrow's reminders** (one-tap WhatsApp each). Data: **Supabase Postgres in Mumbai (ap-south-1)** with row-level security; staff sign in with Supabase Auth. Without the env vars the desk runs in **demo mode** (sample data kept in that browser only) and `/api/desk/*` returns 503. The booking function also saves each request when the database is configured (email still goes out). Contract: `src/lib/desk/types.ts` + `src/lib/desk/auth.ts` (coordinator-owned). No free-text medical history, symptoms or clinical notes anywhere in the desk; the only health information is the patient record's fixed list of safety alerts (`src/lib/desk/records.ts`), ticked by the dentist. Unconfirmed, cancelled and no-show requests are deleted after 90 days.

**V1 — Launch** (owns the core site; see §2–§5, §9):
Treatments mega-menu; homepage (originally 14 sections, §3; cut to about 6 under "Scan first" above) with the "What brings you in today?" router; treatments hub + treatment template + the 11 treatment entries; dentists directory + profile template (registration numbers); Fees & Payment page; Patient Safety page; Contact & directions (photo tour, landmarks, map on tap); Book + `/book/received/` with the request form, DPDP notice and a Cloudflare Pages Function handler; Emergency page; First visit & FAQ; About; Privacy / Terms / Grievance / Accessibility statement / Editorial policy; Hindi versions of Home, Fees, Book (+ received), Contact, Emergency, Privacy; JSON-LD, sitemap, robots, 404.
*Done when:* every "Must" in §8 exists, the build passes, pages check out at 360px and desktop, and the banned-words grep is clean.

**V2 — Content depth** (§8 "Should"):
Problem landing pages (8 keys); aftercare guides per procedure; "Learn" article template + 4–6 medically reviewed starter articles; caregiver content ("choosing treatment for a parent"); WhatsApp message templates for confirm / remind / reschedule / cancel (a doc for the front desk); clinic walk-through video section (empty clinic, no patients; placeholder until filmed); **then, after V1 is merged and V2 is rebased onto main**, Hindi versions of all treatment pages.
*Done when:* all pages exist with review stamps, link correctly to V1's treatment ids, and the integration requests V1 needs to merge (e.g. router tiles → `/problems/<key>/`) are listed in progress.md.

**V3 — Advanced & hardening** (§8 "Later" + §9 tooling), everything behind `features.ts` flags:
Decap CMS (`public/admin/`) for all collections + `site.ts`-equivalent settings; real-time slot picker with an adapter interface for the clinic's practice-management software (mock adapter now); video-consultation option; international/NRI page with time-zone field; secure pre-visit registration form design (DPDP-grade flow); factual cost estimator from fee ranges; Cloudflare Web Analytics with custom events (call/WhatsApp/form/directions taps); quality tooling — Playwright smoke tests, axe accessibility checks, Lighthouse budgets, the banned-words check as an npm script.
*Done when:* each flagged feature works with its flag on, the site is unchanged with flags off, and the test/audit scripts run green against the current site.

---

## How the version sessions work together

- **Each version runs in its own Claude session, in its own git worktree and branch cut from `main`.** Never commit to `main` and never merge into `main` — **the user merges**, in the order **V1 → V2 → V3** (V2 and V3 rebase onto `main` after V1 lands).
- **Stay inside your ownership area** (table below). Need a change in a file you don't own? Don't edit it — add a row to **Integration requests** in progress.md (file, change, why) and work around it until it's merged.
- **Sub-sessions are allowed inside a version** for independent pieces: each gets its own worktree branched from the version branch and a disjoint set of files; the version session merges the sub-branches into its version branch and keeps progress.md current.
- **Keep progress.md current:** tick your version's checklist and append to the Log in the same commit as the work. Edit only your own version's section and the Log (append-only).
- **Before each commit:** `npm run build` passes; visual check at 360px + desktop; banned-words grep clean. End commit messages with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Ask the user first** before anything outward-facing: deploying, creating accounts, buying/connecting domains, pushing to a remote, sending anything to the client.

### Ownership

| Path | Owner |
|---|---|
| `astro.config.mjs`, `tsconfig.json`, `src/styles/global.css`, `src/config/site.ts`, `src/i18n/ui.ts`, `src/lib/hours.ts`, `src/lib/whatsapp.ts`, `src/content.config.ts` | **V1** (it may evolve them; V2/V3 request changes) |
| `src/layouts/`, `src/components/layout/`, `src/components/ui/` (Icon is append-only for all), `src/components/{home,booking,treatment,dentist}/` | V1 |
| `src/pages/**` (core pages, legal pages, `/hi/` core pages, `styleguide`), `functions/`, `src/collections/core.ts`, `src/content/dentists/`, `src/content/treatments/` (English) | V1 |
| `src/pages/{problems,aftercare,learn}/`, `src/pages/hi/treatments/` (after V1 merge), `src/collections/library.ts`, `src/content/{problems,aftercare,learn}/`, `src/content/treatments/hi/` (after V1 merge), `src/components/content/`, `docs/front-desk/` | V2 |
| `src/config/features.ts`, `src/components/features/`, `src/lib/{scheduling,analytics}/`, `src/pages/{international,video-consult,register}/`, `public/admin/`, `tests/`, `scripts/`, `playwright.config.*`, `lighthouserc.*` | V3 |
| `src/pages/desk/`, `src/components/desk/`, `src/lib/desk/client/` | V4 desk UI |
| `src/pages/api/desk/`, `src/lib/desk/server/`, `supabase/`, `docs/desk/`, `vercel.json`; may also edit `src/pages/api/book.ts` (save requests) and replace the bodies in `src/lib/desk/auth.ts` | V4 desk backend |
| `src/lib/desk/types.ts` | Coordinating session (V4 contract) |
| `progress.md` | Everyone — your own section + append-only Log |
| `package.json`, `package-lock.json` | Anyone may add a dependency; note it in the Log |
| `CLAUDE.md`, `reports/`, `research_notes/`, `docs/client/` | The coordinating session / user only |

---

## Open client decisions (defaults already chosen — §6)

Dentist photos (default: uniform modest portraits on directory/profiles only, never the hero) · quoting Google reviews (default: rating + link only) · "no consultation charge" wording (default: fee table only) · EMI wording (default: "EMI available through [lender]; lender's terms apply") · review requests (default: none automated) · educational dentist videos (default: not at launch) · membership plans (default: none) · "Dental clinic" vs "Dental hospital" (default: clinic) · which local language (default: Hindi). Full client checklist: progress.md → Client inputs.
