# Pre-visit registration: data flow and what must exist before it goes live

Flag: `preVisitForm`. Page: `/register/` (noindex, no analytics, `Referrer-Policy: no-referrer`).

The form collects health information, so it is designed to the strictest reading of the DPDP Act 2023 and DPDP Rules 2025 (notice and consent duties apply from about 13 May 2027; we comply now, report §6). **The page is a design until the server side below exists.** While `featureSettings.preVisitForm.endpoint` is `null` it sends nothing: it uses `method="dialog"`, so even without JavaScript the browser has nowhere to send the answers.

## What the page does now

| Principle | How |
|---|---|
| Notice before collection (Rule 3) | Plain-language box above the first question: what, why, who sees it, where kept, how long, rights, how to withdraw, grievance officer, privacy notice link |
| Purpose limitation | "To prepare for and provide your dental treatment. Never for marketing." |
| Data minimisation | Name, date of birth, mobile; parent/guardian only for under-18s; emergency contact optional. No address, email, sex, ID numbers or insurance details |
| No free-text health data | 10 structured questions (Yes / No / Not sure, "Prefer not to say" where sensitive), all optional; allergy follow-up is a fixed checklist |
| Consent | One required, unticked box; reminders are a separate, optional, unticked box |
| Children (DPDP s.9) | Date of birth under 18 → parent/guardian name, relationship and a separate guardian declaration become required; proof checked at the clinic |
| Check before sending | Review screen listing every answer; "Change my answers" |
| Shared phones | Nothing written to local/session storage; "Clear the form" button; auto-clear after 15 idle minutes; reset on leaving the page; `autocomplete="off"` on health questions |
| Accessibility | Labels say required/optional, inline errors next to the field, focus moves to the first problem, GOV.UK-style date of birth fields |

## Server side required before switching it on

1. **Private link.** Send a unique link after the appointment is confirmed: `/register/?t=<token>`. The token is random (≥ 128 bits), tied to one appointment, single use, expires in 72 hours. The function rejects missing, used or expired tokens. The page stays noindex.
2. **Transport.** HTTPS only (Vercel), HSTS, same-origin POST, body ≤ 8 KB, rate limit per token and per IP.
3. **Handler** (a `/api/register` Vercel Function in region bom1, Mumbai; V1 owns the function files): validates against an allowlist of fields and values (the same lists as the page); rejects anything else; **never logs the body**; no third-party form service.
4. **Where it goes.** Preferred: straight into the clinic's practice-management software through its API, then nothing kept by the website. If the software has no API: an encrypted store. The site has **no database** (decision of 16 Dec 2026), so this needs the user's decision first, for example a managed database from the Vercel Marketplace in an Indian region with application-level encryption, key in a Sensitive environment variable; readable only through an authenticated front-desk screen, deleted within 7 days of being copied into the patient record. **Never email health answers.**
5. **Access control.** Only the treating dentist and front desk, each with their own login; an access log.
6. **Retention.** As part of the dental record for the clinic's stated period (DCI minimum 3 years; `featureSettings.preVisitForm.retention`, CLIENT). Unsent forms: nothing is kept.
7. **Consent record.** Store the consent time, the notice version (`site.lastUpdated`), the purpose and, for children, the guardian declaration. Withdrawal by WhatsApp "STOP" or phone, as easy as giving consent; acted on within the period the privacy notice states.
8. **Rights requests.** Access, correction, erasure (where the law allows) and nomination, answered within 90 days, through the grievance officer.
9. **Breach plan.** Notify the Data Protection Board and affected patients without delay (Rule 7, detailed report within 72 hours).
10. **Processors.** Written contracts (Vercel's DPA) with Vercel and the software vendor; check where data is stored; list processors in the privacy notice (V1's `/privacy/` needs a paragraph about this form).
11. **Language.** Notice available in Hindi (or the confirmed local language) before launch.
12. **Test.** Flag on in a preview environment, `npm run test:features`, a manual run on a mid-range Android phone, then a review by the clinic's grievance officer.

## Still needed from the client

Records system name and whether it has an API; retention period; who at the clinic can see submissions; grievance officer name and email; processor contracts; whether the clinic wants this form at all (it is optional for patients either way).
