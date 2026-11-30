# Progress

Shared progress log for the dental clinic website. Rules (from [CLAUDE.md](CLAUDE.md)): each version session ticks **only its own section**, adds rows to **Integration requests** when it needs a file it doesn't own, and **appends** to the **Log** in the same commit as the work.

## Status board

| Phase | Scope | Branch | Session | Status |
|---|---|---|---|---|
| 0. Research & plan | 26 Indian dental sites analysed + 13 screened; full website plan | `main` | Coordinating session | ✅ Done (2026-11-30) |
| Foundation | Astro 7 + Tailwind 4 scaffold, design tokens, layout shell, i18n, content schemas, CLAUDE.md | `main` | Coordinating session | ✅ Done (2026-11-30) |
| V1 — Launch | All "Must" features (§8) | `claude/v1-launch-01ef9c` (worktree `.claude/worktrees/v1-launch-01ef9c`) | "V1 Launch build" | ✅ Done · merged into `main` 2026-11-30 |
| V2 — Content depth | All "Should" content (§8) | `claude/v2-content-53a607` | "V2 Content depth" | 🟡 Items 1–5 done · merged into `main` 2026-11-30 · next: Hindi treatment pages · all clinical copy awaits dentist sign-off |
| V3 — Advanced & hardening | "Later" features behind flags + CMS, analytics, tests | `claude/v3-advanced-57f01f` | "V3 Advanced features" | ⏸ Paused 2026-11-30 (org spend limit) — work so far is uncommitted in `.claude/worktrees/v3-advanced-57f01f` |

Merge order (the user merges): **V1 ✅ → V2 ✅ → V3** (V3 merges once it is finished; it should merge `main` first).

---

## Done so far

### 0. Research & plan — 2026-11-30
- Analysed **26 Indian dental websites in depth** (6 national chains, 5 Delhi NCR/Mumbai premium clinics, 5 Bengaluru/Hyderabad/Chennai/Pune/Kolkata clinics, 5 tier-2 city clinics, hospital dental departments + makeO toothsi + Practo) and **screened 13 more**. Notes: `research_notes/Indian dental clinic websites/`.
- Report + plan: [reports/Indian dental clinic websites.md](reports/Indian%20dental%20clinic%20websites.md).
- Key findings: credibility comes from checkable specifics (only 3/26 show registration numbers, 12/26 publish fees, 2/21 clinic sites have real slot booking, none has proper local-language pages); WhatsApp is the main booking channel (21/26); hospital-style cool palettes score higher on credibility than warm "retail" palettes; testimonials, before/after, "best/painless" and discounts are now regulatory risks (NDC advisory 14 Oct 2026; NMC guidelines 6 Oct 2026).
- Decisions (one per area, see report §1–§10): factual "clinic that shows its working" tone; nav *Treatments · Our Dentists · Fees & Payment · Patient Safety · Contact*; 14-section homepage with a problem router; request-style booking (name + mobile + optional chips) confirmed on WhatsApp; teal/navy/amber/red-for-emergency palette with Figtree; Astro static site on Cloudflare Pages.
- All palette contrast ratios re-computed and confirmed (WCAG AA).

### Foundation — 2026-11-30
- Git repo initialised on `main`; Astro 7.4 + Tailwind 4.3 + Figtree + Noto Sans Devanagari installed.
- `src/styles/global.css` — design tokens (default Tailwind palette disabled), base typography, focus ring, reduced motion, sticky-bar padding.
- `src/config/site.ts` (single source of truth, placeholders marked `CLIENT`), `src/config/features.ts` (V3 flags).
- `src/i18n/ui.ts` (en/hi shell strings, `localizePath`, `localizedPaths`), `src/lib/hours.ts` (live open/closed status in IST), `src/lib/whatsapp.ts` (prefilled messages en/hi).
- Content schemas: `src/collections/core.ts` (dentists, treatments), `src/collections/library.ts` (problems, aftercare, learn); placeholder reviewer `dr-lead-dentist`.
- Layout shell: `BaseLayout` (lang, canonical, hreflang), `UtilityBar` (open status · emergency · language), `Header` (5-item nav, phone, Book; mobile Menu), `Footer` (address, hours, policies, last updated), `StickyActionBar` (mobile Call · WhatsApp · Book, hides while typing). UI: `Button`, `Container`, `Icon`.
- Stub pages: `/`, `/hi/`, `/styleguide/` (noindex). Build passes; checked at 375px and desktop.
- `.claude/launch.json` with `dev-v1/2/3` on ports 4321/4322/4323 (`--ignore-lock` keeps Astro 7's dev server in the foreground).

---

## V1 — Launch (`v1-launch`)

- [x] Treatments mega-menu ("What's bothering you?" + Treatments A–Z) in Header
- [x] Homepage: all 14 sections (§3), mobile first screen fits 360×740 with sticky bar
- [x] "What brings you in today?" router (8 tiles; `urgent` → Emergency in red outline)
- [x] Treatments hub (`/treatments/`, grouped by problem with `#<key>` anchors + A–Z)
- [x] Treatment page template (§4: key-facts box, fee range, options, steps with diagrams, comfort, aftercare, cost, risks, FAQ, review stamp)
- [x] 11 treatment entries (placeholder clinical copy, marked for dentist review)
- [x] Dentists directory + profile template (council + registration no., degrees, languages, consulting hours, "Book with Dr X")
- [x] Fees & Payment page (consultation first, ranges, inclusions, payment modes, EMI line, last updated)
- [x] Patient Safety page (numbered sterilisation steps with named equipment)
- [x] Contact & directions (landmarks, map on tap, hours table, access, photo tour, official-numbers note)
- [x] Book page + request form + DPDP notice + `/book/received/` + Cloudflare Pages Function handler
- [x] Emergency page (first-aid steps signed off by dentist, call first)
- [x] First visit & FAQ page; About page
- [x] Legal: Privacy notice, Terms, Grievance officer, Accessibility statement, Editorial policy
- [x] Hindi: Home, Fees, Book (+ received), Contact, Emergency, Privacy
- [x] JSON-LD (Dentist, Person + hasCredential, BreadcrumbList), sitemap, robots.txt, 404
- [x] Accessibility + performance pass against CLAUDE.md budgets

## V2 — Content depth (`claude/v2-content-53a607`)

- [x] Problem landing page template + 8 problem pages (`/problems/<key>/`) + `/problems/` hub; `urgent` is call-first with emergency styling
- [x] Aftercare guide template + guides per procedure (`/aftercare/<id>/`, all 11 treatment ids) + `/aftercare/` hub
- [x] "Learn" article template + listing + 6 starter articles (byline, review stamp, related treatments)
- [x] Caregiver content ("choosing treatment for a parent": `/learn/dental-treatment-for-elderly-parent/`)
- [x] Front-desk WhatsApp templates: confirm / 24h reminder / reschedule / cancel, English + Hindi (`docs/front-desk/whatsapp-templates.md`)
- [x] Clinic walk-through video section (`src/components/content/ClinicWalkthrough.astro`; placeholder until filmed; shown on `/learn/`)
- [x] Integration requests filed for V1 files (router tiles → `/problems/<key>/`, nav/footer links, aftercare links, sticky-bar emergency call, WhatsApp message, `localizedPaths`)
- [x] After V1 merge: Hindi versions of all 11 treatment pages (`/hi/treatments/<id>/`, entries in `src/content/treatments/hi/`; Hindi for now; the client may choose Dogri or Punjabi — content stays in `hi/` folders)
- [ ] Client: the clinic's dentist reviews and signs off every V2 page (set `signedOff: true` + `lastReviewed`), together with V1's `/emergency/` page
- [ ] Client: a fluent Hindi speaker and the dentist review the 11 Hindi treatment pages (see "For the Hindi reviewer" below), then set `signedOff: true` on each `src/content/treatments/hi/*.md`

**How V2 pages work (for whoever picks this up):**
- Templates: `src/pages/{problems,aftercare,learn}/[slug].astro` + an `index.astro` hub each. Content: `src/content/{problems,aftercare,learn}/*.md` (file name = URL; aftercare file name = treatment id). Shared components: `src/components/content/` (`ReviewStamp`, `Breadcrumbs`, `ContentJsonLd`, `HelpBox`, `TreatmentCards`, `CtaBand`, `Prose`, `OnThisPage`, `ClinicWalkthrough`).
- **Review gate:** every V2 entry has `signedOff: false`. Until the dentist signs a page off, its review stamp shows a visible "Pre-launch draft" line (`data-review-pending` in the HTML). Launch rule: no page may still carry it.
- Treatment names/fees: `src/components/content/treatments.ts` falls back to plain names until V1's treatments collection is merged; after that, V1's titles and fee ranges (with the written-estimate line) appear on the cards automatically.
- JSON-LD on every V2 page: `MedicalWebPage` (`reviewedBy` Person with council + registration, `lastReviewed`, `author`/`datePublished` on articles) + `BreadcrumbList`. No ratings markup.

**For the client's dentist to check specifically (beyond reading every page):**
- `/problems/urgent/` and V1's `/emergency/` must give the same first aid (knocked-out adult tooth: hold by crown, rinse briefly in milk/cold water, replant or keep in milk, come within the hour; milk teeth not replanted; 15 minutes' pressure for bleeding; cold pack, no heat; hospital emergency department or 112 for spreading swelling, breathing/swallowing trouble, head injury).
- Self-care lines on medicines (paracetamol "as the pack directs", no tablet against the gum, no leftover antibiotics); timings in aftercare guides (gauze 30–45 min, no rinsing/straws 24 h, warm salt-water rinses from the next day, whitening: avoid strongly coloured food and drink for 48 h; fluoride-varnish timing left to the dentist) and on `/problems/alignment/` (aligners 20–22 h a day).
- Learn: NICE 3–24-month check-up interval; children's toothpaste amounts (rice-grain smear under 3, pea-size 3–6); X-ray dose "about a day of background radiation"; ulcer "not healed within two weeks"; INR result for warfarin; thyroid collar "as your dentist advises".
- Clinic facts the copy leaves as placeholders or asks about: emergency-line hours (`[emergency line hours]` on `/problems/urgent/`), which X-ray types are taken on site (Patient Safety page), whether the clinic can refer for X-rays it doesn't take, walk-through route (`[lift / stairs / ramp]`, `[named equipment]`), and the front-desk doc's confirmation promise, opening time and cancellation policy.

**Hindi treatment pages — how they work:** `src/pages/hi/treatments/[slug].astro` renders `src/content/treatments/hi/<id>.md` through the shared template `src/components/treatment/TreatmentPage.astro` (the English route `src/pages/treatments/[id].astro` uses the same template). Fee **numbers** always come from the English entry with the same id (Hindi entries may not carry `fee` — the schema rejects it); the Hindi unit and inclusions come from `src/data/treatments-hi.ts`, the same text the Hindi Fees page shows. Titles match `treatmentsHi[id].name`. Each Hindi entry has `signedOff: false`, so its stamp shows a Hindi "pre-launch draft" line.

**For the Hindi reviewer (fluent speaker + dentist), points the translators flagged:**
- Terms written in Devanagari: जिंजिवाइटिस, पेरियोडोंटाइटिस, क्यूरेट, इंटरडेंटल ब्रश, ऑसियोइंटीग्रेशन, पेरी-इम्प्लांटाइटिस, डेन्चर स्टोमेटाइटिस, रूट रीसॉर्प्शन, सेफ़ेलोग्राम, साइनस लिफ़्ट, कोर बिल्ड-अप, पॉन्टिक, क्लैस्प, गटा-पर्चा; implant "post" rendered as "स्क्रू" (V1's wording).
- Word choices: "कैप" treated as feminine; complete denture "पूरी बत्तीसी" (may be too casual); bruising "नील पड़ना"; tingling "झुनझुनी"; gag "उबकाई"; bite feels high "दांत ऊपर लगे या काटते समय पहले टकराए"; leaking filling "किनारे खुल गए हों (लीकेज)"; adult teeth "पक्के दांत"; "second trimester" glossed as "दूसरी तिमाही (चौथे से छठे महीने)"; "you should not feel sharp pain" as "तेज़ दर्द महसूस नहीं होना चाहिए".
- Small additions to the English: fluorosis explained ("पानी में ज़्यादा फ़्लोराइड से पड़े धब्बे"); "tell-show-do" as "बताना, दिखाना, फिर करना"; "get urgent medical help" as "तुरंत डॉक्टरी मदद लें".
- `shortName` values are written to fit the Hindi WhatsApp sentence "मुझे … के लिए अपॉइंटमेंट चाहिए" (e.g. "दांत निकलवाने", "मसूड़ों की जाँच और इलाज").

**V2 log (this section, so branches don't conflict at merge):**
- **2026-11-30** — Item 6 done: 11 Hindi treatment pages at `/hi/treatments/<id>/` (merged `main` 21f4734 first, fast-forward). Shared EN/HI template; English treatment pages diffed against the pre-change build — only the intended hreflang/language-switch links changed (plus an equivalent apostrophe escape and a wrapper `<div>` in the stamp). Build passes (76 pages), all 5,296 internal links resolve, banned-words grep (English + Hindi) clean, checked `/hi/treatments/{root-canal-treatment,dental-implants,childrens-dentistry}/` and `/treatments/root-canal-treatment/` at 360px and desktop. **Edits to V1-owned files** (granted by the coordinating session this round): `src/collections/core.ts` — treatments `fee` optional with a refine (still required for `lang: en`, forbidden for other languages) and a type-only transform (no value invented), and new optional `signedOff` (same meaning as V2's collections); `src/i18n/ui.ts` — only `localizedPaths` (+11 treatment paths, request #13); `src/pages/treatments/[id].astro` → thin wrapper over new `src/components/treatment/TreatmentPage.astro`; `KeyFacts.astro` (Hindi labels, `fee`/`lang` props), `ReviewStamp.astro` (optional `signedOff` → draft line, en/hi), `ProcedureDiagram.astro` (Hindi aria-labels), `TreatmentCard.astro` (links via `localizePath`, so the Hindi home's cards now open Hindi pages). Checked every treatments read: all lists use `getTreatments('en')`; Hindi entries reach only the Hindi route; sitemap lists each Hindi URL once. Also in V2 files: `/problems/urgent/` now uses V1's `callEmergency` (sticky Call dials the emergency line) and aftercare pages use V1's `waMessages.aftercare()` — requests #4, #6, #7 and #12 are in place on `main`. **New requests for V1:** (a) `FeesPage.astro` Hindi rows still link to English treatment pages (`/treatments/${id}/` + `hreflang="en"`) → use `localizePath(…, lang)`; (b) `Header.astro` `inTreatments` doesn't match `/hi/treatments/…`, so "इलाज" isn't highlighted there; (c) optional: read Hindi treatment names from `src/content/treatments/hi/` instead of `src/data/treatments-hi.ts` so names have one source (fee unit/inclusion text can stay there).

## V3 — Advanced & hardening (`v3-advanced`)

- [ ] Decap CMS (`public/admin/`) for all collections and clinic settings
- [ ] Slot picker (date tabs + Morning/Afternoon/Evening chips) with practice-software adapter interface + mock adapter — flag `slotPicker`
- [ ] Video consultation option — flag `videoConsult`
- [ ] International / NRI page with time-zone field — flag `internationalPage`
- [ ] Secure pre-visit registration form design (DPDP-grade flow) — flag `preVisitForm`
- [ ] Factual cost estimator from fee ranges — flag `costEstimator`
- [ ] Cloudflare Web Analytics + custom events (call / WhatsApp / form / directions taps) — flag `analytics`
- [ ] Quality tooling: Playwright smoke tests, axe checks, Lighthouse budgets, banned-words npm script

---

## Integration requests

Changes a version needs in a file it doesn't own. The owner (or the user at merge time) applies them.

| # | From | File(s) | Change needed | Why | Status |
|---|---|---|---|---|---|
| 1 | V2 | `src/components/home/` (router) | Link all 8 "What brings you in today?" tiles to `/problems/<key>/` (keep the red outline on `urgent` → `/problems/urgent/`, which is call-first). Footer line "Not sure?" can link to `/problems/`. | Problem pages exist on V2 | Open |
| 2 | V2 | `src/components/layout/Header.astro` | Mega-menu "What's bothering you?" column → `/problems/<key>/` (+ "All concerns" → `/problems/`). Mobile menu item "What's bothering you?" → `/problems/`. | Same | Open |
| 3 | V2 | `src/components/layout/Footer.astro`, `src/i18n/ui.ts` | Add footer links "Learn" → `/learn/` and "Aftercare guides" → `/aftercare/` (new keys e.g. `footer.learn`, `footer.aftercare`; Hindi suggestion "जानकारी" / "इलाज के बाद देखभाल", for fluent review). | V2 hubs have no other entry point from the shell | Open |
| 4 | V2 | Treatment template (`src/pages/treatments/[slug].astro` / `src/components/treatment/`) | In "Aftercare and recovery", link to `/aftercare/<id>/` when `getEntry('aftercare', id)` exists (all 11 ids have a guide). Optionally add "Related reading": Learn entries whose `treatments` include the id. | §4 step 8 says the section links to the aftercare guide | Open |
| 5 | V2 | `/treatments/` hub | Each problem group (`#<key>`) gets a "More about this" link to `/problems/<key>/`. | Problem pages explain causes and self-care before treatment choice | Open |
| 6 | V2 | `src/lib/whatsapp.ts` | Add `aftercare: () => \`Hello ${site.name}, I have a question after my treatment: \`` and Hindi `नमस्ते ${site.name}, इलाज के बाद मेरा एक सवाल है: ` (no health details). V2 then uses it on aftercare pages (they use `general()` for now). | "Book an appointment" is the wrong opener for an aftercare question | Open |
| 7 | V2 | `src/components/layout/StickyActionBar.astro`, `src/layouts/BaseLayout.astro` | Optional prop (e.g. `callEmergency`) so the mobile sticky **Call** dials `site.emergencyPhone` on `/emergency/` and `/problems/urgent/`. | On emergency pages the always-visible Call should reach the emergency line, not the appointments desk | Open |
| 8 | V2 | Contact page (and/or `/first-visit/`) | Place `<ClinicWalkthrough />` from `src/components/content/ClinicWalkthrough.astro` beside the photo tour (`band={false}` inside an existing section). Pass `src`, `poster`, `captions` once filmed. | §8 "walk-through video of the empty clinic" belongs with the tour; V2 shows it on `/learn/` only | Open |
| 9 | V2 | Treatment pages / `src/collections/core.ts` | Optional: reuse `src/components/content/ReviewStamp.astro` for the treatment-page stamp, and add `signedOff: z.boolean().default(false)` to treatments so the same pre-launch gate covers V1's clinical pages. | One stamp format site-wide; nothing unreviewed passes as reviewed | Open |
| 10 | V2 | `/emergency/` page copy | Keep first-aid steps identical to `/problems/urgent/` (see V2 section → "For the client's dentist"). | Two pages must never give different first aid | Open |
| 11 | V2 | `/editorial-policy/` page | Describe the review process every V2 stamp links to: named reviewing dentist, review cycle (e.g. 12 months), the `signedOff` gate, how to report an error. | Every review stamp links there | Open |
| 12 | V2 | Sitemap (V1) | Include `/problems/…`, `/aftercare/…`, `/learn/…` (automatic with `@astrojs/sitemap`). | SEO | Open |
| 13 | V2 | `src/i18n/ui.ts` → `localizedPaths` | Add the 11 `/treatments/<id>/` paths when V2's Hindi treatment pages land (after V1 merge). | Hindi treatment pages | Done (V2, 2026-11-30) |
| 14 | V2 → V3 | `scripts/`, `tests/` | Launch check: fail if any built page contains `data-review-pending` (i.e. a clinical page with `signedOff: false`). | Enforces the dentist sign-off before launch | Open |

---

## Client inputs needed (report §10)

- [ ] Clinic legal name, brand name, vector logo; "clinic" vs "hospital" status (DCI 8.10); establishment registration / NABH / ISO certificates
- [ ] Full address + PIN, exact Maps pin, Google Business Profile manager access (by invite), landmarks, nearest metro/bus/auto stand, parking, lift, step-free access
- [ ] Weekly hours (split shifts, Sunday, holidays), emergency availability + number, appointment phone, WhatsApp Business number, email, confirmation time we can promise, who staffs WhatsApp
- [ ] Each dentist: name, degrees with university + year, MDS branch, State Dental Council + registration number, languages, consulting days/hours, years in practice, photo consent
- [ ] Treatments offered, who performs each, visits/duration, fee ranges + inclusions, consultation and X-ray fees, payment modes, EMI partner and terms, insurance/TPA/CGHS/ECHS, cancellation policy
- [ ] Sterilisation steps, autoclave class + model, water-line treatment, biomedical-waste contractor, equipment list (RVG, OPG, CBCT, scanner, microscope, laser)
- [ ] Professional photo shoot (exterior, reception, rooms, sterilisation room, equipment, uniform team portraits) + written consent for anyone identifiable
- [ ] Google review link, rating and count; Practo and Justdial profile URLs
- [ ] Named reviewing dentist + review cycle; sign-off on emergency first-aid text
- [ ] Local language (state language or Hindi) + a fluent reviewer
- [ ] Grievance officer name + email; practice-management software (API?); data retention period; processors used
- [ ] Domain registrar access (auto-renewal on); any existing site / analytics / GBP accounts

## Open client decisions (report §6 — defaults already chosen)

- [ ] Dentist photos on the site (default: uniform portraits on directory/profiles only)
- [ ] Quoting Google reviews (default: rating + link only, no quotes)
- [ ] "No consultation charge" wording, if true (default: fee table only)
- [ ] EMI wording (default: "EMI available through [lender]; lender's terms apply")
- [ ] Asking patients for reviews (default: no automated requests, never incentivised)
- [ ] Educational videos by the dentist (default: not at launch)
- [ ] Membership / annual check-up plans (default: none)

---

## Log

- **2026-11-30** — Research on 26 Indian dental websites + 13 screened; report and plan written (`reports/`). Palette contrast verified.
- **2026-11-30** — Foundation committed on `main` (scaffold, tokens, layout shell, i18n, schemas, CLAUDE.md, this file). V1, V2 and V3 sessions started on their own branches.
- **2026-11-30 (V1)** — Treatments: extended the `treatments` schema in `src/collections/core.ts` with the §4 page sections (`shortName`, `concern`, `signs`, `options`, `alternatives`, `steps` + `diagram`, `comfort`, `aftercare`, `costFactors`, `risks`, `callUsIf`, `faqs`, `related`; all default to empty except `shortName`). 11 entries written (placeholder clinical copy, `CLIENT` fee ranges, all `reviewedBy: dr-lead-dentist`, flagged for dentist review). Treatment template `/treatments/<id>/` (key facts, line diagrams in `components/treatment/ProcedureDiagram.astro`, review stamp, MedicalWebPage JSON-LD; links an aftercare guide automatically once V2 adds one), hub `/treatments/` (problem groups with `#<key>` anchors + A–Z), Treatments mega-menu + full mobile menu. Shared: `src/data/problems.ts` (router labels + `problemHref()`, the one function V2 changes to point at `/problems/<key>/`), `src/lib/{format,schema,content}.ts`, UI `Breadcrumbs`, `PageHeader`, `Section`, `Faq`, `Note`, `CtaBand`, `PhotoPlaceholder`, `JsonLd`; `Button` now renders a `<button>` when no `href`; icons appended. Added a second placeholder dentist `dr-associate-dentist` (delete if the clinic has one dentist). Sticky bar labels drop to 15px under 400px so "WhatsApp" fits at 360px.
- **2026-11-30 (V1)** — Homepage (`/` and `/hi/`): all 14 sections of §3 as bilingual components in `src/components/home/` (`HomePage.astro` composes them). Router tiles go to `/treatments/#<key>` (urgent → `/emergency/`, red outline). Checked at 360×740: utility bar, header, H1 (2 lines), sub-line, fact row and the top of the clinic photo fit above the sticky bar. Shared: `HoursTable` (today highlighted), `MapOnTap` (no Google request until tapped), `GoogleRating` (number + count + link only; bracketed placeholder until the client gives numbers), `DentistCard`; data in `src/data/{faqs,safety,visit,treatments-hi}.ts`; `site.ts` gains `kindHi`, `holidayNote`. Note for everyone: Tailwind `leading-*` classes trip the banned-words grep ("leading"), so use `[line-height:…]`.
- **2026-11-30 (V1)** — Core pages: `/dentists/` (cards + `#registrations` table, Person JSON-LD) and `/dentists/<id>/` (qualifications with university/year, memberships separate, council + reg. no., areas, languages, consulting, "Book with" → `/book/?dentist=<id>`); `/fees/` + `/hi/fees/` (consultation first, every treatment with inclusions and visits, written-estimate line, payment, EMI, insurance, last updated; amounts only from `site.ts` + treatment frontmatter); `/patient-safety/`; `/contact/` + `/hi/contact/` (numbers, landmarks, map on tap, hours, access, 10-photo tour `#tour`, short form, official-numbers note, grievance officer); `/emergency/` + `/hi/emergency/` (call first, when to go to a hospital, 8 first-aid cards, review stamp — dentist sign-off still CLIENT); `/first-visit/`; `/about/`. Bilingual page bodies live in `src/components/pages/`.
- **2026-11-30 (V1)** — Booking: `src/components/booking/BookingForm.astro` (name + mobile required, concern/day/time optional, dentist only from a profile, Required/Optional labels, inline errors + error summary, DPDP notice box, unticked required consent + unticked optional reminders, honeypot + time-to-fill, no CAPTCHA/OTP/email; day chips in clinic time with closed days greyed; prefill from `?concern=` / `?dentist=`); `/book/`, `/book/received/` and Hindi versions (summary kept in sessionStorage, never in the URL, never name/phone). `functions/api/book.ts` Pages Function (same-origin, 8 KB limit, bot drop, rate limit, shared validation in `src/lib/booking.ts`, emails the front desk via `send_email` binding or an HTTPS email API, 503 if none configured so nothing is silently lost); `wrangler.toml`, `.dev.vars.example`, `functions/README.md`. Function tested with a Node harness (valid/invalid input, 5 phone formats, honeypot, timing, rate limit, origin, no-delivery). `concernKeys` moved to `src/lib/booking.ts` (re-exported from `core.ts`). `site.ts` gains `whatsappDisplay`.
- **2026-11-30 (V1)** — Legal: `/privacy/` + `/hi/privacy/` (DPDP-style itemised notice matching what the form and function actually do: fields, anti-spam, processors table, 90-day / 3-year retention, withdrawal, rights, grievance officer, no cookies; analytics paragraph switches on `features.analytics`), `/terms/`, `/grievance/`, `/accessibility/` (claims only automated + keyboard checks), `/editorial-policy/`. All six Hindi core pages now exist. **Important for V2/V3:** Astro 7's HTML compressor deleted the space wherever a text line meets an inline element on the next line ("reviewed by<a>Dr X</a>" rendered as "reviewed byDr X"), so `astro.config.mjs` now sets `compressHTML: false` (< 1 KB gzipped per page). WhatsApp texts for STOP / site problem / correction added to `waMessages`.
- **2026-11-30 (V1)** — SEO: JSON-LD `Dentist` (home, contact, about; no `aggregateRating`), `Person` with `hasCredential` (degrees + council licence) on the directory and profiles, `BreadcrumbList` on every inner page, `MedicalWebPage` with `reviewedBy`/`lastReviewed` on treatment and emergency pages — all 52 blocks parse. `/sitemap.xml` (built from the page files, so V2/V3 pages appear automatically; hreflang en-IN/hi-IN/x-default for every path in `localizedPaths`), `/robots.txt`, `/404`.
- **2026-11-30 (V1)** — Accessibility + performance pass. Every page: one H1, no skipped heading levels, no duplicate ids, no horizontal scroll at 360px (24 pages checked). Touch targets: utility-bar links, logo, hero fact row, footer links, breadcrumbs and standalone text links raised to ≥ 44px (buttons/chips/inputs are 48px); homepage first screen still fits 360×740. Contrast: new pairs computed; selected-chip hours text moved from muted (4.42:1 on brand-tint) to copy (7.22:1). Keyboard: menus open with Enter, close with Escape and return focus. Performance (production build via `astro preview`): English homepage ≈ 57 KB first load (HTML 13 KB gz, CSS 8 KB gz, JS 4 KB gz, Figtree 30 KB), 0 third-party requests, CLS 0; booking page JS ≈ 6 KB gz. Figtree Latin is preloaded; English pages no longer download Noto Sans Devanagari for the "हिंदी" link (system font via `html:not(:lang(hi)) [lang|='hi']`); the Devanagari 700 weight is dropped (Hindi headings use 600), so Hindi pages load 2 Devanagari files (~100 KB). LCP could not be measured reliably (the browser pane was hidden, so paints were throttled) — V3's Lighthouse budgets should confirm LCP ≤ 2.0 s.
- **2026-11-30 (V1)** — Merged `main` (eb5e191) into the V1 branch and applied `docs/client/clinic-details.md`: `site.ts` now has Dr. Gagan Dental Care / Gagan Dental Care & Implant Centre, H.No. 133, 7, Lane 5, Guru Nanak Nagar, Jammu, Jammu & Kashmir 180004, pin 32.69302, 74.87129, Maps CID link (directions, reviews, `sameAs`), +91 96221 72998 for phone, WhatsApp and emergency (`CLIENT: confirm`), hours Mon–Sat 10:00–13:00 + 16:30–21:00, Sunday closed, Google 4.6 from 52 reviews (number + link only), council clinic registration J&KSDC/REGN-DC/JMU/126 (renewal to confirm), Hindi place names (`localityHi`, `cityHi`). Lead dentist: Dr. Gagan Deep Singh, J&K State Dental Council Reg. No. A-1439, "Dental surgeon"; degrees/university/year, languages and years in practice stay bracketed (qualification `year` made optional in the schema). The placeholder second dentist was removed (only one dentist is known); every treatment is `treatedBy: dr-lead-dentist`. Copy is count-aware ("by a dentist registered with…", "Your dentist", hero fact shows Reg. No. A-1439). Booking time chips are now built from the real shifts (Morning 10:00 am – 1:00 pm, Evening 4:30 pm – 9:00 pm; no Afternoon chip). Header: the row may run to 1344px and shows the phone as an icon between 1280 and 1320px so the longer name fits (checked 360–1920px, no overlap). Emergency first aid aligned with V2's `/problems/urgent/` (15 minutes of pressure, cold pack 10–15 minutes, call 112); extraction ice-pack timing aligned with V2 aftercare.
- **2026-11-30 (V1)** — V2 hand-over requests: done in V1 now — #6 `waMessages.aftercare()`, #7 sticky bar `callEmergency` (on `/emergency/`; BaseLayout prop), #10 first-aid alignment, #11 editorial policy describes the review process, #12 sitemap picks up new page files automatically, #4 the treatment template links `/aftercare/<id>/` automatically once an aftercare entry with `treatment: <id>` exists. Waiting until V2 is on `main` (their pages don't exist on this branch, so linking now would break): #1 router tiles → change only `problemHref()` in `src/data/problems.ts`; #2 mega-menu + mobile menu → same function plus a `/problems/` item; #3 footer "Learn" / "Aftercare guides" links; #5 hub "More about this" links; #8 `ClinicWalkthrough` on Contact / First visit; #13 `localizedPaths` for Hindi treatment pages.
- **2026-11-30 (V1) — closing.** Every V1 checklist item is done; `npm run build` passes (37 pages), the banned-words grep is clean, and every page was checked at 360px and desktop. **Still needed from the client before launch:** dentist degrees with university and year (and MDS branch), languages, years in practice, photo consent; confirmation of brand vs legal name, WhatsApp on the number, emergency cover outside hours, current clinic-registration renewal; treatments actually provided and real fee ranges (all 11 ranges, consultation ₹500 and X-ray ₹300 are peer placeholders), payment modes, EMI partner (or none), insurance/TPA, cancellation policy; sterilisation steps with autoclave class and model, water-line method, biomedical-waste contractor, equipment list, staff hepatitis-B line; landmarks, parking, floor/lift/step-free access, nearby areas, public-holiday hours; professional photo shoot (every photo is a placeholder); email address and grievance officer name + email; email delivery provider for `/api/book` (a DPDP processor; see `functions/README.md`) and any SMS service; practice-management software; domain name; dentist sign-off of all 11 treatment pages and the emergency first-aid text; a fluent Hindi reviewer for the 6 Hindi pages (and whether Dogri/Punjabi/Urdu are wanted); "Open since" year and number of treatment rooms for About. Deployment, domain and email set-up are outward-facing and wait for the user.
- **2026-11-30** — V2 (`claude/v2-content-53a607`): items 1–5 done. 8 problem pages + `/problems/` hub (`urgent` is call-first, emergency styling); 11 aftercare guides + `/aftercare/` hub; Learn listing + 6 articles incl. the caregiver piece; front-desk WhatsApp templates (EN + HI) in `docs/front-desk/`; `ClinicWalkthrough` video section (placeholder, on `/learn/`). Shared components in `src/components/content/`; schema additions in `src/collections/library.ts` (`signedOff` review gate on all three collections, `getHelpToday`, `keyPoints`, `callUsIf`, `treatments` on learn). Build passes (28 V2 pages), internal links all resolve to V2 pages or fixed V1 URLs, banned-words grep clean, checked at 360px and desktop. 14 integration requests filed. **Left:** item 6 (Hindi treatment pages, after V1 merge + rebase); dentist sign-off of every V2 page (all `signedOff: false`, pages show a "Pre-launch draft" line); fluent review of the Hindi front-desk templates. No dependencies added.
- **2026-11-30** — V2: merged `main` (eb5e191: client is Dr. Gagan Dental Care, Guru Nanak Nagar, Jammu; reviewer Dr. Gagan Deep Singh, J&K State Dental Council Reg. No. A-1439). V2 pages already read clinic name, locality, city and council from `site.ts` and the reviewer from `dr-lead-dentist`, so they pick up V1's updates on merge. Copy checked: no hard-coded location, no specialist/implantologist wording; removed two "book you with the right dentist" lines and an orthodontist hint (single known dentist). Front-desk WhatsApp doc now carries the confirmed name, phone, address, Maps link and hours (brand name and WhatsApp number still to confirm).
- **2026-11-30** — V1 and V2 merged into `main` by the user (V2 conflict was only this file: both checklists and both logs kept). Now unblocked on `main`: V2 integration requests #1 (`problemHref()` → `/problems/<key>/`), #2 (mega-menu + mobile menu `/problems/` item), #3 (footer "Learn" / "Aftercare guides"), #5 (hub "More about this" links), #8 (`ClinicWalkthrough` on Contact / First visit), #13 (`localizedPaths` once Hindi treatment pages exist), and V2 item 6 (Hindi treatment pages). V3 paused on the org spend limit with uncommitted work in its worktree.
