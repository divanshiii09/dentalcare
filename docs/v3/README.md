# V3 — Advanced features and quality tooling

Everything in V3 is **off by default** and switched on per feature in `src/config/features.ts`. With every flag off, the built site has the same pages and the same HTML as V1/V2 produce (checked against `main`; see "Flags off" below).

## Features and flags

| Flag | What it adds | Where it shows | Before switching it on |
|---|---|---|---|
| `slotPicker` | Date tabs + Morning / Afternoon / Evening time chips, keyboard accessible | Inside V1's `/book/` form (integration request), `/video-consult/` | The clinic's practice-management software must expose its diary through an API; write its adapter ([scheduling.md](scheduling.md)) and set `featureSettings.slotPicker.adapter = 'http'`. Until then the picker shows **sample** times and says so on screen. |
| `costEstimator` | Ticks treatments, adds up the published fee ranges, shows the written-estimate line | `/fees/` and `/hi/fees/` (integration request) | Real fee ranges in `src/content/treatments/*.md` (V1). Until they exist it uses sample ranges and says so. |
| `videoConsult` | `/video-consult/`: what a call can and can't do, emergency box, request form | New page | Video fee, platform (Google Meet / WhatsApp video), "not recorded" confirmation, who takes the calls (`featureSettings.videoConsult`). V1's `/api/book` patch for `type=video` and international numbers. |
| `internationalPage` | `/international/`: hours in your time zone, typical visits, plan-a-visit form | New page | Only if the clinic serves patients abroad. Confirm "same fees for every patient" and which cards from abroad work. Same `/api/book` patch. |
| `preVisitForm` | `/register/`: registration + structured health questions, guardian consent for under-18s, review step | New page (noindex, link sent after booking) | **Every item in [pre-visit-data-flow.md](pre-visit-data-flow.md).** Until `featureSettings.preVisitForm.endpoint` is set it never sends anything. |
| `analytics` | Vercel Web Analytics: page views + tap events (call, emergency call, WhatsApp, directions, form submit), same-origin, cookieless | All pages via `BaseLayout`, never on `/register/` | Vercel **Pro** project with Web Analytics enabled and redeployed (tap events need Pro), privacy-notice paragraph V3-18 ([analytics.md](analytics.md)). |
| `cms` | Decap CMS at `/admin/` | `/admin/`, `/admin/config.yml` | GitHub repo + OAuth proxy ([cms.md](cms.md)). |

Internal preview pages (noindex, not linked, only built when their flag is on): `/v3-preview/` lists what's on; `/v3-preview/slot-picker/`, `/v3-preview/cost-estimator/` (+ `-hi`), `/v3-preview/analytics/` show the pieces that will live inside V1 pages.

### Try them locally

```bash
V3_FEATURES=all npm run dev -- --port 4323 --ignore-lock
```

`V3_FEATURES` is a build-time override for previews and tests only (`all`, `none`, or a list such as `slotPicker,costEstimator`). Never set it in the production environment; change the defaults in `features.ts` instead.

### Flags off

Compared with a build of `main`: same files outside `_astro/`, identical HTML for every page (apart from the stylesheet's file name), identical layout script. Two differences remain and are expected:

- The shared stylesheet is ~1.3 KB larger gzipped, because Tailwind compiles the classes the flagged components use. Unused rules; no visual change.
- `_astro/` contains a few script files for the flagged pages. No page references them, so nothing downloads them.

## Quality tooling

| Command | What it checks |
|---|---|
| `npm run check:words` | Banned words (the CLAUDE.md grep, plus "unmatched", "most trusted", "success rate"…) in `src/` and in the visible text of the built pages. Words that depend on context ("first", "hospital", "top") are listed for a human to read. Exceptions: `banned-words-ignore` on the line (V3 files) or `scripts/banned-words.allow.json` (other owners' files, exact line). |
| `npm run check:links` | Internal links in the build resolve and end with `/`. Links to V1/V2 pages not built on this branch are listed as "pending"; after the merge run `node scripts/check-links.mjs --strict`. |
| `npm run check:cms` | The CMS config matches the content (every frontmatter key declared, relations valid, Decap pinned). |
| `npm run check:budget` | Word budget (CLAUDE.md → "Scan first"): visible words per page as a phone (360 px) shows them, inside `<main>` only (no utility bar, header, footer or sticky bar). Closed `<details>` count only their summary; `sr-only`, `hidden`, `hidden md:block`, scripts and `<noscript>` don't count; on `/fees/` and `/hi/fees/` the fee table (cells, its `md:hidden` phone list, or anything marked `data-fee-table`) doesn't count. Budgets: home 300, `/treatments/<id>/`, `/problems/<id>/`, `/aftercare/<id>/` (+ Hindi) 250, legal pages exempt, everything else 300; internal pages skipped. Also lists headings over 6 words and red boxes (`border-emergency` + `bg-emergency-tint`, or `data-red-box`) with more than 3 bullets. Warns by default; `npm run check:budget -- --strict` exits 1 (part of `qa`). |
| `npm run test:smoke` | Playwright on every built page at 360 px and 1280 px: status, one h1, lang, description, skip link, no console errors, no cookies or web storage, no `aggregateRating`, no banned words, no sideways scroll, ≤ 2 third-party requests, Call/WhatsApp in the sticky bar; routes of flags that are off don't exist; unit tests for the V3 libraries. |
| `npm run test:a11y` | axe-core, WCAG 2.0/2.1/2.2 A + AA, every page at both widths, plus interactive states (selected slot, ticked estimator, form errors, review step). |
| `npm run test:features` | Builds with every flag on (`tests/.dist-features/`) and runs all of the above plus each feature's behaviour tests. |
| `npm run lighthouse` | Lighthouse CI, mobile: all four category scores ≥ 95, LCP ≤ 2.0 s, CLS ≤ 0.05, TBT ≤ 100 ms (lab stand-in for INP), JS ≤ 30 KB, page ≤ 500 KB, ≤ 2 third-party requests. Internal pages (`/styleguide/`, `/v3-preview/`) are checked for the accessibility and the browser-practice categories only. `DIST_DIR=tests/.dist-features npm run lighthouse` audits a flags-on build. |
| `npm run qa` | Build + all of the above on the default build (`check:budget` in strict form, so `qa` fails until every page is within budget). |
| `npm run check:launch` | **Launch gate, run before going live (expected to fail until then).** Fails if any built page still has `data-review-pending` (a clinical page whose `signedOff` is false; V2 request #14) or a placeholder (`[Name]`, `[lender]`, `example.com`, all-zero numbers). Prints the list of what's still missing. Not part of `qa`. |

Playwright and Lighthouse use the installed Google Chrome, so nothing large is downloaded. On a CI machine without Chrome: `PW_CHANNEL=bundled npx playwright install chromium` (about 150 MB) and set `CHROME_PATH` for Lighthouse.

### Known issues baseline

If the tooling finds a real problem in a file V3 doesn't own, list it with its integration request in `KNOWN` at the top of `tests/a11y.spec.ts` or `lighthouserc.cjs`. Matching results are reported as warnings so the suites still fail on anything new; V3's own pages are never covered. Remove an entry when its request is applied. `A11Y_STRICT=1 npm run test:a11y` and `LH_STRICT=1 npm run lighthouse` ignore the baseline. Both lists are empty since 1 Dec 2026: the five issues found so far (V3-10 link underlines, V3-11 style guide swatch, V3-15 utility-bar layout shift, V3-16 dentist-card `<dl>`, V3-17 treatment tables) were fixed on the V3 branch with the user's OK.

## What each feature still needs from the client

See progress.md → Log (V3 entries) and the per-feature docs. In short: practice-management software name and API access; video fee, platform and who takes calls; whether the clinic serves patients abroad; retention period, records system and processor contracts for the registration form; a domain (for analytics and the CMS); GitHub access for staff who will edit content.
