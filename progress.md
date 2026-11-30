# Progress

Shared progress log for the dental clinic website. Rules (from [CLAUDE.md](CLAUDE.md)): each version session ticks **only its own section**, adds rows to **Integration requests** when it needs a file it doesn't own, and **appends** to the **Log** in the same commit as the work.

## Status board

| Phase | Scope | Branch | Session | Status |
|---|---|---|---|---|
| 0. Research & plan | 26 Indian dental sites analysed + 13 screened; full website plan | `main` | Coordinating session | ✅ Done (2026-11-30) |
| Foundation | Astro 7 + Tailwind 4 scaffold, design tokens, layout shell, i18n, content schemas, CLAUDE.md | `main` | Coordinating session | ✅ Done (2026-11-30) |
| V1 — Launch | All "Must" features (§8) | `v1-launch` | "V1 Launch build" | 🟡 Started 2026-11-30 |
| V2 — Content depth | All "Should" content (§8) | `claude/v2-content-53a607` | "V2 Content depth" | 🟡 Items 1–5 done 2026-11-30 · Hindi treatment pages wait for V1 merge · all clinical copy awaits dentist sign-off |
| V3 — Advanced & hardening | "Later" features behind flags + CMS, analytics, tests | `v3-advanced` | "V3 Advanced features" | 🟡 Started 2026-11-30 |

Merge order (the user merges): **V1 → V2 → V3**. V2 and V3 rebase onto `main` after V1 lands.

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

- [ ] Treatments mega-menu ("What's bothering you?" + Treatments A–Z) in Header
- [ ] Homepage: all 14 sections (§3), mobile first screen fits 360×740 with sticky bar
- [ ] "What brings you in today?" router (8 tiles; `urgent` → Emergency in red outline)
- [ ] Treatments hub (`/treatments/`, grouped by problem with `#<key>` anchors + A–Z)
- [ ] Treatment page template (§4: key-facts box, fee range, options, steps with diagrams, comfort, aftercare, cost, risks, FAQ, review stamp)
- [ ] 11 treatment entries (placeholder clinical copy, marked for dentist review)
- [ ] Dentists directory + profile template (council + registration no., degrees, languages, consulting hours, "Book with Dr X")
- [ ] Fees & Payment page (consultation first, ranges, inclusions, payment modes, EMI line, last updated)
- [ ] Patient Safety page (numbered sterilisation steps with named equipment)
- [ ] Contact & directions (landmarks, map on tap, hours table, access, photo tour, official-numbers note)
- [ ] Book page + request form + DPDP notice + `/book/received/` + Cloudflare Pages Function handler
- [ ] Emergency page (first-aid steps signed off by dentist, call first)
- [ ] First visit & FAQ page; About page
- [ ] Legal: Privacy notice, Terms, Grievance officer, Accessibility statement, Editorial policy
- [ ] Hindi: Home, Fees, Book (+ received), Contact, Emergency, Privacy
- [ ] JSON-LD (Dentist, Person + hasCredential, BreadcrumbList), sitemap, robots.txt, 404
- [ ] Accessibility + performance pass against CLAUDE.md budgets

## V2 — Content depth (`claude/v2-content-53a607`)

- [x] Problem landing page template + 8 problem pages (`/problems/<key>/`) + `/problems/` hub; `urgent` is call-first with emergency styling
- [x] Aftercare guide template + guides per procedure (`/aftercare/<id>/`, all 11 treatment ids) + `/aftercare/` hub
- [x] "Learn" article template + listing + 6 starter articles (byline, review stamp, related treatments)
- [x] Caregiver content ("choosing treatment for a parent": `/learn/dental-treatment-for-elderly-parent/`)
- [x] Front-desk WhatsApp templates: confirm / 24h reminder / reschedule / cancel, English + Hindi (`docs/front-desk/whatsapp-templates.md`)
- [x] Clinic walk-through video section (`src/components/content/ClinicWalkthrough.astro`; placeholder until filmed; shown on `/learn/`)
- [x] Integration requests filed for V1 files (router tiles → `/problems/<key>/`, nav/footer links, aftercare links, sticky-bar emergency call, WhatsApp message, `localizedPaths`)
- [ ] After V1 merge + rebase: Hindi versions of all 11 treatment pages (Hindi for now; the client may choose Dogri or Punjabi — content stays in `hi/` folders)
- [ ] Client: the clinic's dentist reviews and signs off every V2 page (set `signedOff: true` + `lastReviewed`), together with V1's `/emergency/` page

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
| 13 | V2 | `src/i18n/ui.ts` → `localizedPaths` | Add the 11 `/treatments/<id>/` paths when V2's Hindi treatment pages land (after V1 merge). | Hindi treatment pages | Later |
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
- **2026-11-30** — V2 (`claude/v2-content-53a607`): items 1–5 done. 8 problem pages + `/problems/` hub (`urgent` is call-first, emergency styling); 11 aftercare guides + `/aftercare/` hub; Learn listing + 6 articles incl. the caregiver piece; front-desk WhatsApp templates (EN + HI) in `docs/front-desk/`; `ClinicWalkthrough` video section (placeholder, on `/learn/`). Shared components in `src/components/content/`; schema additions in `src/collections/library.ts` (`signedOff` review gate on all three collections, `getHelpToday`, `keyPoints`, `callUsIf`, `treatments` on learn). Build passes (28 V2 pages), internal links all resolve to V2 pages or fixed V1 URLs, banned-words grep clean, checked at 360px and desktop. 14 integration requests filed. **Left:** item 6 (Hindi treatment pages, after V1 merge + rebase); dentist sign-off of every V2 page (all `signedOff: false`, pages show a "Pre-launch draft" line); fluent review of the Hindi front-desk templates. No dependencies added.
- **2026-11-30** — V2: merged `main` (eb5e191: client is Dr. Gagan Dental Care, Guru Nanak Nagar, Jammu; reviewer Dr. Gagan Deep Singh, J&K State Dental Council Reg. No. A-1439). V2 pages already read clinic name, locality, city and council from `site.ts` and the reviewer from `dr-lead-dentist`, so they pick up V1's updates on merge. Copy checked: no hard-coded location, no specialist/implantologist wording; removed two "book you with the right dentist" lines and an orthodontist hint (single known dentist). Front-desk WhatsApp doc now carries the confirmed name, phone, address, Maps link and hours (brand name and WhatsApp number still to confirm).
