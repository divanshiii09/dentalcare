# Specifics, not superlatives, win Indian dental patients

We analysed 26 Indian dental websites in depth and screened 13 more. The sites that feel like genuine medical providers are not the biggest or the flashiest. They are the ones with **specifics a patient can check**: dental-council registration numbers, published fees, named sterilisation equipment, real clinic photos and short phone-first booking. Those specifics are rare. Only **3 of 26** sites publish a dentist's council registration number, **12 of 26** publish treatment prices, **2 of 21** clinic or chain sites offer real online slot booking, and **none** has hand-written regional-language pages. That means one well-built clinic site can look more credible than chains with hundreds of branches. Meanwhile, the usual dental marketing playbook has become a regulatory liability. That playbook is "Best clinic in X" headlines, testimonial carousels, before/after galleries, celebrity tiles and "FREE consultation" banners. The National Dental Commission's **14 October 2026 advisory** flags testimonials and before/after photos. The NMC's **6 October 2026 guidelines** ban "best", "painless", "100% success" and discounts. They bind doctors, not dentists, but are the current Indian benchmark.

**Our decision:** build a calm, light site in teal and navy, set in a single sans-serif font.
- It borrows hospital cues: credentials on every dentist, red used only for emergencies, published fees and a numbered safety process.
- It uses Indian-market mechanics: a sticky Call / WhatsApp / Book bar, WhatsApp messages prefilled for each page, a short request form with day and time chips, and confirmation on WhatsApp.
- It launches in English plus the client's local language for the core pages, on a static Astro build aiming for "good" Core Web Vitals.

The legal grey areas go to the client (full list in §6). The main ones are dentist photos, quoting reviews, "no-charge consultation" wording, EMI wording and the "hospital" label. We have already chosen a conservative default for each.

*Method note: the research team downloaded live HTML and CSS on 30 Nov 2026 and rendered a subset in a browser. The scores below are the analysts' judgement, not measured data. Google ratings quoted are each site's own claim.*

---

## 26 sites, one shared baseline, three distinct "tribes"

The sample covers six groups: national chains, premium independents in Delhi NCR, Mumbai, Hyderabad, Pune, Kolkata, Chennai and Bengaluru, tier-2 city clinics, hospital dental departments, a D2C aligner brand, and Practo as the booking benchmark.

### Comparison of every site analysed in depth

Scores are out of 10, in the order medical credibility / ease of use / modern design. "Reg. no." means a State or Dental Council registration number is shown on the site.

| # | Site | City | Type | Booking method | Prices shown | Reg. no. shown | Primary colours | Fonts | Scores |
|---|---|---|---|---|---|---|---|---|---|
| 1 | [Clove Dental](https://clovedental.in/) | National (730+ clinics, 26+ cities) | Mass chain | 3-step online: city + mobile OTP → clinic + date/slot → name; CAPTCHA callback forms elsewhere | Y (ranges) | N | Orange #F58420, brown #462512, cream #FFFAF5 | Figtree (legacy Raleway, Open Sans) | 7/8/7 (second reviewer 7/6/6) |
| 2 | [Sabka Dentist](https://sabkadentist.com/) | Mumbai HQ; ~100 clinics West + Bengaluru | Mass chain | 3–4-field callback form | N (gated behind form) | N | Orange #FE5000, aubergine #262332, lime #99C221 | Montserrat, Open Sans | 4/6/5 |
| 3 | [Apollo Dental](https://apollodental.in/) (replaces dead Apollo White Dental) | 220+ centres, 45 cities | Hospital-group chain | 3-field callback + per-doctor Book; pop-up and location prompt on load | N (pricing page blank) | 1 card only | Teal #35A8C4 / #137B9A, amber #FDB92F | Poppins (+Roboto, Open Sans) | 6/4/4 |
| 4 | [FMS Dental](https://www.fmsdental.com/) | Hyderabad, Secunderabad, Kochi (13) | Regional group with dental hospital | 8-field form, free-typed date/time; callback with concern dropdown; WhatsApp | Y (itemised) | Y (profile) | Navy #081726, gold #E8B96A | Inter, Manrope, Fraunces | 9/5/7 |
| 5 | [Partha Dental](https://parthadental.com/) | Telangana, AP, Karnataka, TN (120+) | Mass chain (+ hair care) | 7-field form + CAPTCHA; WhatsApp | N | N | Brown #432514, orange #F27822 | Montserrat, Open Sans | 4/6/4 |
| 6 | [Dentzz](https://www.dentzz.com/) | Mumbai (2), Delhi (1), Dubai | Boutique chain | 4-field "we'll get in touch" form | N | N ("on request") | Gold #AA8453, charcoal #282828 | Libre Caslon Display, Outfit | 6/6/8 |
| 7 | [Nanda Dental](https://www.nandadental.com/) | Gurugram + South Delhi (2) | Premium independent | 3-field form (WhatsApp number); floating WhatsApp/Call | Y (FAQ ranges) | N (homepage) | Navy #0D2442, gold #B89150 | Fraunces, Instrument Sans | 9/8/8 |
| 8 | [Smile Oracles](https://www.smileoracles.com/) | Delhi, GK-II (1) | Premium independent | 3-field callback + consent box; WhatsApp/Call floats | Y (prose ranges) | N | Petrol #06394A, teal #0090AE, pale #E2F2F7 | Playfair Display, DM Sans | 8/8/7 |
| 9 | [Dazzle Dental](https://www.dazzle.dental/) | Mumbai (2) | Premium independent | Calendly slot picker (+ Google Meet), 4-field form, WhatsApp | Y (Fees page, ~30 items) | N | Navy #03192C, taupe #B69F8F, sand #EBE3DE | Gilda Display, Inter | 9/8/8 |
| 10 | [Blanco Aesthetics](https://blancoaesthetics.in/) | Mumbai, Khar W (1) | Dental + skin/hair studio | 5-field form, WhatsApp launcher, quiz | N | N ("DCI Registered", no number) | Aqua #64B5C9, ink #10232B | Manrope | 7/8/8 |
| 11 | [The White Tusk](https://www.thewhitetusk.com/) | Mumbai, Bandra W (1) | Premium independent | 5-field form; pop-up with date/time + maths CAPTCHA; photo-upload quote | N | Y (MSDC A-21799) | Gold #D49C51, black #0B0B0B | Montserrat, Lato | 8/6/6 |
| 12 | [Smiline](https://www.smiline.com/) | Hyderabad (3) | Small multispeciality group | 7-field request (date, time, country, time zone); WhatsApp; sticky Book/Call | Y (implant cost page) | N | Navy #102037, teal #0E7A72, orange #F26C33 | Figtree | 8/9/8 |
| 13 | [Dr Mukesh's Dental Solutions](https://drmukeshdental.com/) | Pune (1) | Specialist implant clinic | WhatsApp only, with a prefilled message per treatment; 2-field callback | Y (ranges) | N | Navy #0C1623, gold #8B6000, cream #F5F0E8 | Cormorant Garamond, Syne, DM Sans | 8/8/9 |
| 14 | [Apurva Dental Care](https://www.apurvadentalcare.com/) | Kolkata (1) | Founder-led multi-specialist | 4–6-field form in a pop-up; WhatsApp; sticky Call/WhatsApp/Book | Y (FAQ range) | N | Maroon #8B2B4B, blush #F4E4EA, gold #A3814F | Fraunces, Manrope | 8/8/9 |
| 15 | [Rajan Dental](https://rajandental.com/) | Chennai (1) | Dental institute (operating theatre, anaesthesia) | Form embedded from another site; chat bubble; no sticky bar | N | N | Orange #EA541F, cream #F8F1EC | Montserrat | 9/6/7 |
| 16 | [Credence Dental](https://credencedental.com/) | Bengaluru (1) | Specialist-led clinic | GoHighLevel embedded forms + pop-up on scroll; WhatsApp; sticky Call/Book | Y (66+ line list) | N | Lime #B0CB1F, navy #130947 | Mulish | 7/6/5 |
| 17 | [Apollo Hospitals: Institute of Dental Care](https://www.apollohospitals.com/departments/dental-care) | National | Hospital department | Pop-up: name, mobile, OTP, email, T&C; doctor slot widget, "Call to book" if no slots | N (dental) | N | Teal #047C9E, deep teal #002D39, amber CTA #FCD34D | Figtree, Roboto | 9/6/7 |
| 18 | [Max Healthcare: Dental](https://www.maxhealthcare.in/our-specialities/dental-care) | Delhi NCR + others | Hospital department | Date strip → hospital card with fee and time window → mobile + OTP | Consult fee only | N | Blue #0082A8, navy #003A70, red #C13434 (emergency) | proxima-nova | 8/7/6 |
| 19 | [Manipal: Dental Medicine](https://www.manipalhospitals.com/oldairportroad/specialities/dental-medicine/) | Bengaluru | Hospital department | 5 filter dropdowns first → name, mobile, OTP, mandatory email | N | N | Blue #034EA1, teal #00B7AC, red #C61C1A | Montserrat | 8/5/5 |
| 20 | [makeO toothsi](https://makeo.app/toothsi) | National | D2C aligner brand | 3-field wizard with pre-ticked consents | Y (from ₹52,999 + EMI) | N | Red #E03C31, baby blue #ACE0F0 | Poppins | 6/8/9 |
| 21 | [Practo](https://www.practo.com/bangalore/dentist) | National | Booking platform | Date tabs + time chips → mobile + OTP; fee and cancellation policy shown | Consult fee | "Registration verified" badge | Cyan #14BEF0, navy #28328C | Lato | 8/9/7 |
| 22 | [Dr. Kochar's House of Smiles](https://drkochars.com/) | Chandigarh (1) | NABH-accredited clinic | Off-site booking wizard; 3-field form with no phone field | N (plan price only) | N | Pink #EA86B1 (template green #88AF0C) | Montserrat, Tangerine | 6/5/3 |
| 23 | [YouDent Hospital](https://youdent.in/) | Jaipur (+ Dausa) | NABH dental hospital | 4-field form, no email; sticky Call/Location/WhatsApp | Y (full charges page) | Y (DCR A-6442 + NABH cert. no.) | Teal-navy #0D3F5E, green #1A7F5C | Figtree | 9/7/6 |
| 24 | [Echo Dental](https://echodentalclinic.com/) | Lucknow (1) | Clinic | Off-site HubSpot form; 5-field form with free-typed date | N | N | Blue #0557BC, navy #1C2440 | Inter, Open Sans | 6/5/5 |
| 25 | [Elite Dental Studio](https://elitedentalstudio.co.in/) | Kochi + Calicut, Kannur, Coimbatore (4) | Small group | 2-step 5-field form + date field; sticky Call/WhatsApp/Book | N (EMI only) | N | Teal #29696D / #174E53, aqua #25BFAE, mint #F2F9F7 | Poppins | 8/8/8 |
| 26 | [32 PEARLS](https://www.32pearlsdental.com/) | Ahmedabad (4) | Multi-centre clinic | ~8-input form; policy says bookings by phone only | Y (implant range) | N | Navy #062A4E, orange #FF8900 | Montserrat | 7/5/4 |

**Only screened briefly (not scored):**
- Delhi NCR: [Luxe Dentaire](https://luxedentaire.com/), [Smile Studio Delhi](https://smilestudiodelhi.com/), [Fortino Dental](https://fortinodental.in/).
- Mumbai: [Symphony Dental Care](https://symphonydentalcare.in/), [Dr. Teeth](https://www.drteeth.co/).
- Gurugram: [Cosmodontist](https://cosmodontistdental.com/). Excluded, because its domain now redirects to gambling sites.
- Hyderabad: [Dr. Gowd's](https://drgowdsdental.com/).
- Chennai: [Dentistree](https://dentistree.in/), [Amma Naana](https://ammanaanadentalclinic.com/).
- Pune: [Smilekraft](https://smilekraftdental.com/). Its HTML is an empty app shell still described as "Lovable Generated Project".
- Jaipur: [Soni Dental Hospital](https://sonidentalhospital.com/).
- Chandigarh / Panchkula: [DentaFix](https://dentafix.in/).
- Kochi: [Scientific Dental Clinic](https://www.scientificdentalclinic.com/).

**Unreachable:**
- apollowhitedental.com failed with a TLS certificate error.
- Fortis's dental page returned HTTP 403.

**Caveats:**
- Most pages were analysed from HTML and CSS rather than screenshots, so real-device mobile rendering was only partly checked.
- No Lighthouse scores could be collected, because the PageSpeed API quota was exceeded.

### The baseline patients now expect
All six national chains share the same core kit, so these are table stakes, not differentiators ([Clove](https://clovedental.in/), [Sabka](https://sabkadentist.com/), [FMS](https://www.fmsdental.com/)):
- Click-to-call plus a "Book Appointment" button in the header.
- A 3–4 field callback form.
- A treatments menu with one page per treatment.
- A branch locator.
- Testimonials and doctor cards.

Across the 26 sites:
- **WhatsApp** appears on 21. It is the real conversion channel; one Jaipur clinic books *only* through WhatsApp ([Soni Dental](https://sonidentalhospital.com/)).
- **Sticky or floating Call / WhatsApp / Book controls** appear on most sites. The best are mobile-only bars with three equal buttons ([Elite](https://elitedentalstudio.co.in/), [Dr Mukesh's](https://drmukeshdental.com/), [Apurva](https://www.apurvadentalcare.com/)).
- **Google ratings** are the main social proof. Patients are explicitly told to check them ([YouDent](https://youdent.in/)).
- **EMI messaging** is close to standard for implants and orthodontics ([Sabka](https://sabkadentist.com/), [Elite](https://elitedentalstudio.co.in/)).

### Three tribes, three very different "feels"

| Tribe | Members | What it looks like | How it books | Verdict for us |
|---|---|---|---|---|
| Lead-generation chains | Clove, Sabka, Partha, Apollo Dental, makeO | Warm, saturated orange/red/brown; stats counters; "FREE" and EMI in the hero; celebrities; Hinglish campaign lines | Callback forms, often with CAPTCHA; Clove alone has OTP slot booking | Reads as retail. Copy their need-picker and price ranges, nothing else |
| Specialist-led independents | Nanda, Smile Oracles, Dazzle, Smiline, Apurva, Elite, YouDent, Dr Mukesh's | Navy/teal (or maroon) with a serif + sans or a single sans; named MDS dentists; real clinic photos; prices at the top end | Short WhatsApp-first forms; Dazzle uses Calendly | Closest to our brief. Borrow structure and transparency |
| Hospital departments and platforms | Apollo Hospitals, Max, Manipal, Practo | Cool blue/teal on white, red only for "Emergency", one sober sans, credential strings, breadcrumbs | Real slot booking (Max, Practo) with the fee shown before login | Borrow the *visual language* and booking mechanics, not the text-wall density |

Two outliers matter:
- **Dark gold "luxury" sites** (Dentzz, Dr Mukesh's) read as premium boutiques rather than medical providers ([Dr Mukesh's](https://drmukeshdental.com/)).
- **Lifestyle model heroes** read as cosmetic: Rajan's homepage opens with a stock-style smiling woman and no clinical context ([Rajan](https://rajandental.com/)).

---

## Checkable specifics, not budget, separate the best sites

The two strongest tier-2 sites show what wins: a hand-built Kochi group and a Jaipur hospital running on a stock WordPress theme. Neither won through spending. They win on **specifics a patient can verify**:
- YouDent puts the founder's degree, council registration "DCR: A-6442" and "Last Reviewed: November 29, 2026" in a strip above the navigation. It also links its NABH certificate number to the government PDF ([YouDent](https://youdent.in/)).
- Elite names its autoclave: "Every instrument passes through the W&H Lina Eco, a Class B autoclave" ([Elite Patient Safety](https://elitedentalstudio.co.in/patient-safety)).

The weakest sites lean on adjectives and template leftovers:
- A Chandigarh clinic with NABH accreditation and 23 staff runs a reskinned spa template, with images hotlinked from a US paediatric practice ([Dr. Kochar's](https://drkochars.com/)).

Patient data points the same way:
- In an Andhra Pradesh study, **58%** used digital media to choose a dentist. Of those, **27.75%** ranked reviews first and **18.59%** ranked qualifications first ([JIAPHD study](https://www.citedrive.com/en/discovery/marketing-of-dentistry-role-of-digital-media-in-the-patients-choice-of-oral-health-care-facilities-in-andhra-pradesh-state-india/)).
- NN/g's credibility research names "upfront disclosure" of costs and policies as one of four trust factors, along with real photos of the actual service and people ([NN/g](https://www.nngroup.com/articles/trustworthy-design/)).

In the analysts' own scores, the 16 sites built on a cool navy, teal or blue base averaged **7.9 for credibility**. The 10 built on a warm or saturated base (orange, red, gold, maroon, pink, lime) averaged **6.5**. Content probably drives that gap as much as colour does. It still matches experimental evidence that blue schemes are rated most trustworthy, though colour's effect is "statistically significant but limited" ([Technical Communication](https://www.ingentaconnect.com/contentone/stc/tc/2011/00000058/00000002/art00004)).

### Best-in-class features worth taking

| Feature | Best example | What we take |
|---|---|---|
| Problem-first entry ("What brings you in?") | Smiline: "Tell us what's going on… no dental terms required" with 6 problem tiles ([Smiline](https://www.smiline.com/)); Clove's "How can we help you today?" ([Clove](https://clovedental.in/)) | 8 problem tiles on the homepage and in the Treatments menu |
| Public fee list as a top-level page | Dazzle "Fees" in the main nav, ~30 priced lines ([Dazzle fees](https://www.dazzle.dental/fees)); YouDent charges in INR and USD ([YouDent charges](https://youdent.in/charges/)) | A "Fees & Payment" nav item with ranges and what's included |
| Explaining *why* a price varies | Smiline: "Why We Do Not Quote a Single Price Upfront", plus a "written, itemised estimate" ([Smiline cost](https://www.smiline.com/dental-implants/cost-and-financing/)) | Same logic on every treatment page |
| Registration number + review date byline | YouDent header strip ([YouDent](https://youdent.in/)) | A byline on every treatment page and dentist card |
| "Medically reviewed by … Last reviewed" stamp | Dr Mukesh's implant page ([Dr Mukesh's implants](https://drmukeshdental.com/dental-implants)) | The same stamp on all clinical pages |
| WhatsApp booking with a message per treatment | Tiles that open WhatsApp prefilled, e.g. "I'd like to book a *Dental Implant Consultation*…" ([Dr Mukesh's book](https://drmukeshdental.com/book)) | Per-page prefilled messages |
| Short form with no email | 4 fields: name, phone, treatment, optional message ([YouDent](https://youdent.in/)); 3 fields + consent + hidden anti-spam field ([Smile Oracles](https://www.smileoracles.com/)) | 2 required fields + optional tap choices |
| Slot-picker interaction | Practo: "Today – 23 Slots Available", then Morning/Afternoon/Evening chips ([Practo profile](https://www.practo.com/bangalore/doctor/dr-mallayya-pujari-dentist)); Max shows the fee before login ([Max booking](https://www.maxhealthcare.in/book-an-appointment/doctor/2dac3e5a-0298-4a32-a4b7-5ffc44f08991)) | Day chips + time-of-day chips now; real slots later |
| Numbered sterilisation process naming the equipment | Elite (Class B autoclave by model); Apurva's 5 steps ending in UV storage ([Apurva](https://www.apurvadentalcare.com/)) | Patient Safety page |
| Captioned photo tour | Smile Oracles "A look around before you arrive": staircase, door, reception, framed qualifications ([Smile Oracles](https://www.smileoracles.com/)) | Photo tour on the Contact page |
| Landmark directions and access details | Elite: nearest auto stand ≈300 m and bus stop ([Elite Kochi](https://elitedentalstudio.co.in/kochi)); Nanda: parking, step-free access, accessible toilet ([Nanda clinic page](https://www.nandadental.com/dentist-golf-course-road-gurgaon/)) | Contact page template |
| Doctor cards in hospital style | Apollo Hospitals: education, languages, OPD hours, per-doctor Book ([Apollo doctor](https://www.apollohospitals.com/doctors/dentist/pune/dr-shirish-game)); Smile Oracles "Book with Dr. X" | Dentist card template |
| Treatment timeline in visits | Blanco: veneers "3 to 4 Visits… 7 to 10 Days Total" ([Blanco](https://blancoaesthetics.in/)) | Key-facts box on treatment pages |
| Decision content | Clove: "RCT vs Filling vs Extraction" ([Clove RCT](https://clovedental.in/specialties/root-canal-treatment)) | "Your options" section |
| Always-visible emergency number | Rajan ticker "For emergencies: +91…" ([Rajan](https://rajandental.com/)); Max red EMERGENCY tab ([Max](https://www.maxhealthcare.in/our-specialities/dental-care)) | Utility bar + Emergency page |
| Clinical approach stated as principles | Elite: "We diagnose before we treat", "One specialist, one field" ([Elite](https://elitedentalstudio.co.in/)) | "How we work" block |
| First-visit FAQ | Manipal: "What should I bring for my first consultation?" ([Manipal](https://www.manipalhospitals.com/oldairportroad/specialities/dental-medicine/)) | First-visit page |
| Official-channels note | 32 PEARLS warns about third-party booking listings ([32 PEARLS](https://www.32pearlsdental.com/)) | One line on Contact and Book |

---

## Eighteen habits make clinic sites look like sales funnels

| Anti-pattern | Where seen | Why it hurts |
|---|---|---|
| "Best … in [city]" headlines | FMS, Blanco, White Tusk, YouDent, Echo, Elite, Apollo Hospitals, Dentzz: at least 8 of 26 ([FMS](https://www.fmsdental.com/), [Echo](https://echodentalclinic.com/)) | Unverifiable; unethical under DCI 8.2.7/8.2.8 |
| Numbers that contradict each other | Clove 1000+ vs 1700+ doctors ([Clove doctors](https://clovedental.in/doctor-listing-page)); Partha 120+ vs 130+ clinics; makeO EMI ₹1,490 vs ₹1,499 ([makeO](https://makeo.app/toothsi)) | One inconsistency undermines every other claim |
| CAPTCHAs on short forms | Clove, Partha, White Tusk maths CAPTCHA ([White Tusk booking](https://www.thewhitetusk.com/book-appointment-online/)) | Friction; goes against WCAG 3.3.8 accessible authentication |
| Pop-ups or location prompts on load; pop-ups on scroll | Apollo Dental ([Apollo Dental](https://apollodental.in/)); Credence ([Credence](https://credencedental.com/)) | Interrupts the first screen |
| Booking sent off-site or to embedded third-party forms | Echo → HubSpot ([Echo](https://echodentalclinic.com/)); Kochar → Bestosys; Credence → GoHighLevel | Trust and drop-off risk |
| Pre-ticked consent or DND-override wording | makeO's WhatsApp + T&C boxes arrive ticked ([makeO form](https://makeo.app/toothsi/clear-aligners/check-eligibility/contact-information)); Clove "even if my number is on DND" ([Clove appointments](https://clovedental.in/appointments)) | Fails DPDP consent standards |
| Price list hidden behind a lead form | Sabka ([Sabka prices](https://sabkadentist.com/complete-dental-treatment-pricing-list/)) | Feels like a trap; NN/g says don't force forms for estimates |
| Discount headlines with deadlines | Partha booking page H1 "UP to 50% Off" ([Partha](https://parthadental.com/make-an-appointment/)); makeO "Flat ₹15K off… Valid until 30th Nov" | Inducements (DCI 8.1.3; NMC 8.1(x)) |
| Celebrity carousels | Clove (Amitabh Bachchan, Miss Universe), Dentzz, Nanda, Blanco, Dazzle | Self-aggrandisement (DCI 8.2) |
| Testimonial videos and before/after galleries | Nanda, Blanco, White Tusk, Rajan, YouDent, makeO, FMS, Credence | Now flagged by the NDC (Oct 2026) |
| Non-dental services in the dental nav | Partha hair care, FMS skin & hair, Blanco, makeO laser hair removal | Dilutes the medical identity |
| Text baked into hero images, image-only heroes, stock models | Elite and Kochar (text in JPGs), Rajan (model portrait) ([Elite hero](https://elitedentalstudio.co.in/home/elite%20mob-1-2.jpg)) | Screen readers and search engines can't read it; blurs on mobile |
| Template residue and stale signals | Kochar spa template; 32 PEARLS "© 2014-19"; COVID menus (Partha, Credence, 32 PEARLS) ([32 PEARLS](https://www.32pearlsdental.com/)) | Signals neglect |
| Endless homepages and lists of city links | FMS homepage ≈1,270 lines of text; YouDent ~100 "Dental Clinic in <city>" footer links ([YouDent](https://youdent.in/)) | Exhausting, and looks spammy |
| Thin or missing credentials | A Sabka dentist bio opening "seasoned business development professional" ([Sabka doctors](https://sabkadentist.com/doctors/)); Smiline team listed by first name only ([Smiline team](https://www.smiline.com/our-team/)) | Undercuts any "specialist" claim |
| Accessibility breaks | Kochar blocks pinch-zoom (`user-scalable=0`); Elite spaced small caps; "dummy" image alt text (Partha) | Excludes older users |
| Mandatory email, long forms, marketing questions | Manipal email required ([Manipal doctors](https://www.manipalhospitals.com/oldairportroad/doctors-list/dental-medicine/)); FMS 8 fields incl. "How did you know about us" ([FMS booking](https://www.fmsdental.com/appointment-booking/)) | Every extra field costs completions |
| Visible QA failures | Clove prints raw SQL in a dropdown; Apollo Dental's pricing page is blank and titled "Apollo Spectra" ([Apollo pricing](https://apollodental.in/page/our-implant-pricing)); Blanco's Privacy link goes to "#" | Reads as an unmaintained operation |

The regulatory backdrop makes the testimonial, before/after, "best" and discount rows more than a matter of taste:
- The **National Dental Commission replaced the DCI on 19 March 2026** ([ThePrint](https://theprint.in/india/national-dental-commission-comes-into-force-dci-history/2884516)).
- It has not issued a new code. Its **14 October 2026 advisory** enforces the 2014 DCI clauses against "publishing patient testimonials and before-and-after photographs" and "self-aggrandising publicity". Sanctions run up to removal from the register ([Medical Dialogues](https://medicaldialogues.in/news/health/doctors/national-dental-commission-warns-dentists-against-unethical-social-media-advertising-181335)).
- Most sites in this sample therefore carry content that is now risky. Section 6 below sets out the rules and our compliant replacements.

---

## Our website plan: ten firm decisions

The plan below is decisive by design: one choice per decision, each tied to evidence. It assumes a single-location clinic of unknown size. Where a decision depends on facts we don't yet have (for example whether the clinic qualifies as a "hospital", or which local language), the default is stated and the item appears in the client checklist (§10).

| # | Decision | Our choice | Evidence |
|---|---|---|---|
| 1 | Positioning | "A neighbourhood dental clinic that shows its working": verifiable dentists, fees on the site, every step explained | Checkable specifics separate the top sites; superlatives are now unethical |
| 2 | Navigation | **Treatments · Our Dentists · Fees & Payment · Patient Safety · Contact** + phone + **Book appointment** | Hospital-style, 5 items; fees as a top-level item, as Dazzle does |
| 3 | Homepage | Text-first hero → problem router → treatments with fees → dentists → first visit → safety → fees → tour → Google rating → visit us → FAQ | Smiline/Nanda structure without testimonials |
| 4 | Templates | Treatment page with a key-facts box and review stamp; dentist profile with registration number; Contact page with landmarks | YouDent, Dr Mukesh's, Elite, Nanda |
| 5 | Booking | A request form (2 required fields + day/time chips), confirmed by the clinic on WhatsApp; no CAPTCHA, OTP or pop-ups; real slots only once the clinic's practice-management software supports them | Every peer sends patients to a human anyway; complex self-scheduling backfires |
| 6 | Compliance | No testimonials, before/after, offers, "best" or "painless"; registration numbers everywhere; public fees; a DPDP-style notice on every form | DCI 2014, NDC 2026, NMC 2026, DPDP Rules |
| 7 | Design | Teal #0B6B66 + navy #102A43 on white/mist; amber #F2B33D only for "Book"; red #B42318 only for emergencies and errors; Figtree; 8 px radius; real photos; almost no motion | Hospital palettes; contrast computed to WCAG AA |
| 8 | Features | Must-have: fees page, safety page, emergency info, problem router, review stamp, local language for core pages, WCAG 2.2 AA. Later: live slots, video consults | Gaps no peer fills |
| 9 | Technical | Astro static site + Decap CMS on Cloudflare Pages; LCP ≤2.0 s at the 75th percentile; Dentist JSON-LD; cookieless analytics | CWV pass rates; Google structured-data rules |
| 10 | Client inputs | Registration numbers, fee list, hours, professional photos, sterilisation details, a reviewing dentist, the local language | Nothing above works without them |

### 1. Positioning and tone: a calm clinic that shows its working

**Positioning statement (internal):** *A neighbourhood dental clinic run with the discipline of a hospital department: dentists whose registration you can check, fees you can see before you come, and a clean, calm process explained step by step.* It is "specialist-led" **only if** the clinic has MDS dentists in the relevant branches. The DCI code bars claiming a specialty without a recognised qualification in it (8.3.3), so a BDS-only practice positions as "dentist-led" ([DCI Code 2014](https://www.ida.org.in/pdf/4_Code_of_Ethics_2014.pdf)).

**Voice rules**
- **Facts instead of adjectives.** Write "Class B autoclave, sealed pouches", not "world-class hygiene". This mirrors Elite and YouDent.
- **Who, what, how long, how much** on every clinical page.
- **Reassure through process, not promises.** Patients rank painless treatment highly ([Nair et al.](https://www.bohrium.com/scholar/SY9768408/Admaja_K_Nair)), but "painless treatment" is a banned claim under the NMC benchmark ([NMC guidelines](https://medicaldialogues.in/pdf_upload/2026/10/07/nmc-guidelines-on-ethical-advertising-and-public-communication-478642.pdf)). So we describe the anaesthesia and pacing instead.
- **Plain word first, dental term second:** "root canal treatment (RCT)".
- Short sentences, second person, honest about limits ("Implants are not right for everyone; we check the bone on an X-ray first").
- **No fear marketing.** Partha warns that skipping RCT may cause "heart disease and stroke" ([Partha RCT](https://parthadental.com/root-canal-treatment-rct/)).
- **One source of truth for numbers** (CMS fields), so nothing contradicts itself the way Clove's figures do.

**Wording to avoid, and what to say instead**

| Avoid | Rule or evidence | Say instead |
|---|---|---|
| best, No. 1, top, leading, most trusted, unmatched, first | DCI 8.2.7 / 8.2.8; NMC 8.1(ix) | "Dental clinic in [locality]"; state facts (years open, dentists, equipment) |
| painless, pain-free | NMC 8.1(iii) | "We numb the area with local anaesthesia and check you're comfortable before starting" |
| 100%, guaranteed, assured results, success rate | NMC 8.1(iii); makeO "guarantees results" | "What results to expect, and what can affect them" |
| FREE check-up, % off, offer, limited period, hurry, only X slots left | DCI 8.1.2 / 8.1.3; NMC 8.1(x) | The fee, stated plainly in the fee table |
| world-class, state-of-the-art, advanced, gold standard | Unverifiable (analyst judgement) | Name the device: "digital X-ray (RVG)", "intraoral scanner" |
| celebrity dentist, "trusted by stars" | DCI 8.2 (self-aggrandisement) | Nothing |
| smile transformation, makeover results | Implies before/after | "Cosmetic treatment options" |
| dental hospital | DCI 8.10: only for clinics doing surgery under LA/GA *with in-patient post-operative care* | "Dental clinic", unless the client qualifies |
| specialist (for a BDS dentist) | DCI 8.3.3 | "Dentist" / "General dental surgeon" |

**Hero copy pattern (factual):**
- **H1:** "Dental clinic in [Locality], [City]"
- **Sub-line:** "Check-ups, fillings, root canals, implants and braces, by dentists registered with the [State] Dental Council. Fees listed. Open Mon–Sat, 10 am–8 pm."

### 2. Sitemap and navigation: five labels, problem-first entry

**Top navigation, desktop (exact labels, left to right):**
- `Treatments ▾`, `Our Dentists`, `Fees & Payment`, `Patient Safety`, `Contact`.
- On the right: phone number as text (`+91 98xxx xxxxx`, a `tel:` link) and the amber button `Book appointment`.
- **Utility bar above it:** `Open today · 10:00 am – 8:00 pm` (live status), `Emergency: +91 …` (red text, the only red in the header) and a language link written in its own script (`हिंदी` / `English`).
- **Treatments ▾ mega-menu:** two columns.
  - *What's bothering you?* lists the 8 problems from the homepage router.
  - *Treatments A–Z* lists every treatment page.
  - This merges Smiline's "Start Here" idea into one familiar label ([Smiline](https://www.smiline.com/)).
- **Mobile header:** logo, language link, `Menu`. Calling and booking live in the sticky bar (§5).
- **Mobile menu order:** `Book appointment` (button), *What's bothering you?*, Treatments, Our Dentists, Fees & Payment, Patient Safety, Contact, Emergency, First visit & FAQ, language.

**Sitemap**

| Page | URL | Launch? |
|---|---|---|
| Home | `/` | Must |
| Treatments hub (by problem + A–Z) | `/treatments/` | Must |
| ~11 treatment pages: check-up & cleaning, fillings, root canal treatment, extraction & wisdom teeth, implants, crowns & bridges, dentures, braces & clear aligners, gum treatment, children's dentistry, teeth whitening (adjust to the client) | `/treatments/root-canal-treatment/` etc. | Must |
| Problem landing pages (6–8) | `/problems/tooth-pain/` etc. | Should |
| Our Dentists directory + one profile per dentist | `/dentists/`, `/dentists/dr-name/` | Must |
| Fees & Payment | `/fees/` | Must |
| Patient Safety (sterilisation & hygiene) | `/patient-safety/` | Must |
| Contact & directions (incl. photo tour) | `/contact/` | Must |
| Book appointment + confirmation | `/book/`, `/book/received/` | Must |
| Emergency dental care | `/emergency/` | Must |
| First visit & FAQ | `/first-visit/` | Must |
| About the clinic (approach, registrations, memberships) | `/about/` | Must |
| Aftercare guides per procedure | `/aftercare/…` | Should |
| Articles ("Learn"), medically reviewed | `/learn/…` | Should |
| Privacy notice, Terms, Grievance officer, Accessibility statement, Editorial policy | `/privacy/` etc. | Must |
| Local-language mirror of the core pages (Home, Fees, Book, Contact, Emergency, Privacy) | `/hi/…` (or state language) | Must |

There will be **no city doorway pages**. Nearby localities are mentioned in Contact page text ("Convenient for X, Y"), as Nanda does, instead of YouDent's ~100 city links ([Nanda](https://www.nandadental.com/), [YouDent](https://youdent.in/)).

### 3. Homepage: text-first hero, problem router, then proof

*(Update 16 Dec 2026: after reviewing the built site, the team found it too wordy. The homepage is being cut to about 6 sections with icon tiles and short labels, and long text across the site is folded into "More detail" sections. The rules are in CLAUDE.md under "Scan first". The table below is the original plan.)*

| # | Section | Contents |
|---|---|---|
| 1 | Utility bar | Live "Open today / Closed now · opens 10 am" status; emergency number; language link |
| 2 | Header | Logo, 5 nav items, phone, `Book appointment` |
| 3 | Hero | H1 and sub-line (§1). Desktop buttons: `Book appointment` (amber), `WhatsApp us` (outline), phone number. A fact row: "Dentists registered with the [State] Dental Council · Fees listed · ★ 4.x on Google (N reviews) →". A **real photo of the clinic** (reception or operatory, no patient), not a dentist glamour portrait |
| 4 | "What brings you in today?" | 8 tiles: Tooth pain or sensitivity · Broken or chipped tooth · Missing teeth · Bleeding or swollen gums · Crooked or gapped teeth · My child's teeth · Check-up & cleaning · **Urgent: severe pain, swelling or injury** (red outline → Emergency). Footer line: "Not sure? Describe it on WhatsApp" |
| 5 | Treatments | 8–12 cards: name, one plain-language line, "Typical fee from ₹X", link |
| 6 | Our dentists | Uniform portrait, name, recognised degrees, area of practice, **council + registration no.**, languages, consulting days, `Book with Dr X` |
| 7 | How your first visit works | 4 numbered steps: Book → Examination & X-ray (consultation fee ₹X) → Written estimate and options → Treatment & aftercare. Plus "What to bring" |
| 8 | Patient safety snapshot | 5 numbered sterilisation steps with named equipment (autoclave class and model) → Patient Safety page |
| 9 | Fees snapshot | Consultation fee + 5 common treatments with ranges; payment modes (UPI, cards, cash); EMI partner line → Fees page |
| 10 | Inside the clinic | 6 captioned photos from entrance to treatment room → full tour on Contact |
| 11 | Google rating | "★ 4.x from N Google reviews", `Read reviews on Google` (external link). No quoted reviews |
| 12 | Visit us | Address with PIN, landmark directions, a map that loads on tap, hours table (split shifts, Sunday, holidays), parking and step-free access, `Get directions` |
| 13 | FAQ (6) | Consultation fee? Emergencies? EMI? Parking? Languages spoken? Can I choose my dentist? |
| 14 | Footer | Legal name, address, phones, hours, link to dentists' registration details, clinic establishment registration (if the state requires one), Privacy / Terms / Grievance officer / Accessibility / Editorial policy, "Page last updated" |

**Mobile first screen** (must fit in 360 × 740 CSS px without scrolling):
1. The utility bar: open/closed status and the emergency number.
2. The header: logo, language link, Menu.
3. The **H1** in at most 2 lines at 32 px.
4. The sub-line naming the locality, services and hours.
5. The fact row: council registration, "Fees listed" and the Google rating.
6. The top edge of the clinic photo.
7. The **sticky action bar** (Call · WhatsApp · Book), visible from first paint.

Not allowed in the first screen:
- Pop-ups.
- Cookie banners (we set no cookies; see §9).
- Carousels.
- Animated counters.
- Text baked into images.

This fixes Dr Mukesh's mobile layout, where stat cards push the H1 below the fold, and Rajan's, where a photo fills the first screen ([Dr Mukesh's](https://drmukeshdental.com/), [Rajan](https://rajandental.com/)).

### 4. Page templates: treatment, dentist profile, contact (plus fees and safety)

**Treatment page, top to bottom**
1. Breadcrumb (Home › Treatments › Root canal treatment).
2. H1 with the plain name, and a one-sentence "what it is".
3. **Key-facts box:**
   - Who treats it (dentist name and area of practice).
   - Typical number of visits and time per visit.
   - Anaesthesia used.
   - Recovery time.
   - **Typical fee ₹X–₹Y, final cost after examination**.
   - `Book appointment` and `WhatsApp about this`.
   - This combines Blanco's visit counts with Clove's price range ([Clove RCT](https://clovedental.in/specialties/root-canal-treatment)).
4. Signs you may need it.
5. Your options: types of treatment, plus alternatives compared (e.g. RCT vs filling vs extraction).
6. What happens, step by step: numbered steps with **diagrams or illustrations**. Sketches and diagrams are explicitly allowed under DCI 8.3.1.
7. Comfort and anaesthesia: factual, with a "raise your hand to pause" signal.
8. Aftercare and recovery (link to the aftercare guide).
9. Cost: what affects it, what's included, payment and EMI, and the written-estimate policy (as Smiline does).
10. Risks, and when to call us.
11. FAQs (5–8).
12. **"Medically reviewed by Dr A. B., BDS, MDS (Endodontics) · [State] Dental Council Reg. No. A-xxxxx · Last reviewed 30 Nov 2026"**.
13. Related treatments, then a CTA band.

No testimonials and no before/after anywhere on the page.

**Dentist profile, top to bottom**
1. A uniform, modest portrait: same background, clinical attire, chest-up. See the flag in §6.
2. Name and role, e.g. "Consultant Orthodontist", used only with an MDS in Orthodontics.
3. **Recognised qualifications with university and year.** Memberships such as MIDA or FICOI are listed *separately*, not after the name. DCI 3.4.2 / 8.9.3 says these are "not academic qualifications" ([DCI Code](https://www.ida.org.in/pdf/4_Code_of_Ethics_2014.pdf)).
4. **State Dental Council name and registration number** (DCI 3.4.1; NMC 9.1 treats a directory with registration details as distinct from advertising) ([NMC](https://medicaldialogues.in/pdf_upload/2026/10/07/nmc-guidelines-on-ethical-advertising-and-public-communication-478642.pdf)).
5. Areas of practice (linked to treatment pages).
6. Languages spoken.
7. Consulting days and hours at the clinic, as Apollo Hospitals shows them.
8. Years in practice.
9. `Book with Dr X`, which preselects the dentist in the form.

No awards wall, achievement lists, celebrity patients or testimonials.

**Contact & directions page**
- Address with PIN.
- A **landmark-based "How to reach us"**: nearest metro/bus stop/auto stand with distances, and a well-known landmark.
- A map that loads on tap, plus `Get directions`.
- Hours table with split shifts, Sunday status and public holidays.
- Appointment phone, emergency phone, official WhatsApp number, email.
- Parking, lift, step-free access, accessible toilet.
- Languages spoken at the front desk.
- Payment modes.
- "What to bring".
- A **captioned photo tour**: "A look around before you arrive".
- The short form (same as Book).
- An "official numbers" note warning about third-party listings.
- The grievance officer contact.

**Fees & Payment page**
- Table columns: Treatment / Typical fee / What's included / Visits.
- The consultation fee comes first.
- Standing line: "Final cost after examination; you get a written estimate before treatment starts", matching DCI 5.7.1 ([DCI Code](https://www.ida.org.in/pdf/4_Code_of_Ethics_2014.pdf)).
- Payment modes.
- EMI stated factually ("EMI available through [lender] on eligible treatments; lender's terms apply").
- A "last updated" date.
- A local-language version, since Clinical Establishments Rule 9(i) asks for rates in the local language and English where the state has adopted it ([Medical Dialogues](https://medicaldialogues.in/amp/news/health/hospital-diagnostics/mandatory-display-of-charges-by-private-hospitals-under-clinical-establishments-act-mos-health-160239)).

Published peer figures help the client set ranges:

| Item | What peers publish |
|---|---|
| Consultation | ₹500 incl. intraoral scan and X-rays ([Credence](https://credencedental.com/price/)); ₹500 with RVG X-ray ([YouDent](https://youdent.in/charges/)); ₹1,000 ([Dazzle](https://www.dazzle.dental/fees)); ₹1,000–1,200 at Max hospitals ([Max](https://www.maxhealthcare.in/book-an-appointment/doctor/2dac3e5a-0298-4a32-a4b7-5ffc44f08991)) |
| Root canal | ₹5,500–12,500 ([Clove](https://clovedental.in/specialties/root-canal-treatment)); ₹6,000 ([Credence](https://credencedental.com/price/)); from ₹7,000 ([Dazzle](https://www.dazzle.dental/fees)) |
| Single implant | ₹25,000–55,000 incl. crown ([Dr Mukesh's](https://drmukeshdental.com/dental-implants)); ₹25,000–65,000 ([Apurva](https://www.apurvadentalcare.com/dental-implants-kankurgachi-kolkata/)); ₹45,000–75,000 ([YouDent](https://youdent.in/charges/)); from ₹45,000 ([Dazzle](https://www.dazzle.dental/fees)) |
| Aligners | From ₹52,999 ([makeO](https://makeo.app/toothsi)); Invisalign from ₹1,50,000 ([Dazzle](https://www.dazzle.dental/fees)) |

**Patient Safety page**
- The numbered sterilisation sequence: clean → ultrasonic → pouch → Class B autoclave (with the model) → sealed storage.
- Single-use items.
- Water-line and surface disinfection.
- Biomedical-waste handling.
- Real photos of the sterilisation room.
- Factual, with no "zero bacteria" claims of the kind FMS makes ([FMS](https://www.fmsdental.com/)).

### 5. Booking and contact: a request confirmed by a human, not a fake slot picker

**Decision: no live slot picker at launch.**
- We use a "preferred day + time of day" request, which the front desk confirms on WhatsApp or by phone.
- We will add a Practo-style real-time slot picker **only when the client's practice-management software exposes its live diary**.
- Reasons:
  - Only 2 of 21 clinic sites have real slots.
  - Every hospital keeps a human fallback ("Call To Book", "Request a call back") ([Apollo doctor](https://www.apollohospitals.com/doctors/dentist/pune/dr-shirish-game)).
  - In a US survey, 61% of patients skipped care because online self-scheduling was too complicated ([PatientEngagementHIT](https://patientengagementhit.com/news/online-appointment-scheduling-falls-short-dissuades-care-access-for-61)).
  - The tier-2 analysis concluded that even "a simple morning/evening pick on a chosen date, confirmed by WhatsApp" beats every peer.

**Form fields on `/book/` and inline (exact)**

| # | Label | Type | Required? | Notes |
|---|---|---|---|---|
| 1 | Your name | text | **Required** | One field, not first/last |
| 2 | Mobile number | tel, `+91` shown | **Required** | One field that accepts spaces and hyphens. Helper text: "Used only to confirm and remind you about this appointment." Explaining why you need the phone number is Baymard's recommendation ([Baymard](https://baymard.com/blog/explain-phone-number-field)) |
| 3 | What do you need help with? | select | Optional | Tooth pain / Check-up & cleaning / Broken tooth / Missing teeth / Braces or aligners / Gums / Child's teeth / Root canal / Other / Not sure. **Prefilled from the page the patient came from** |
| 4 | Preferred day | chips | Optional | `Earliest available` (default) · Today · Tomorrow · next 5 days; closed days greyed and labelled "Closed" |
| 5 | Preferred time | chips | Optional | `Any time` (default) · Morning · Afternoon · Evening, labelled with the clinic's real hours |
| 6 | Dentist | select | Optional, shown only from a profile | Defaults to "No preference" |
| — | Consent | checkbox, **unticked** | **Required** | "I agree to [Clinic] using these details to arrange my appointment." |
| — | Recall reminders | checkbox, **unticked** | Optional | "Also send me check-up reminders on WhatsApp/SMS." |
| — | Button | — | — | `Request appointment` (amber, full width) |

The form is labelled with both "Required" and "Optional". Marking only optional fields led to 32% of users hitting a validation error in Baymard's testing ([Baymard](https://baymard.com/blog/required-optional-form-fields)).

There is **no email field**. YouDent omits email ([YouDent](https://youdent.in/)), and fewer fields generally convert better: 1 field 18.2% vs 5 fields 8.1% in NP Digital's sample ([NP Digital](https://neilpatel.com/marketing-stats/conversion-rate-by-form-fields/)). That is not a law; CXL saw one test where removing fields *lowered* conversion ([CXL](https://cxl.com/blog/reduce-form-fields/)).

**Above the button: the DPDP notice box**, in plain language:
- What we collect: name, mobile, concern, preferred time.
- Why: to arrange and remind you about this appointment.
- How long we keep it.
- How to withdraw ("message STOP or call …").
- The grievance officer's name and email.
- A link to the full privacy notice.

Under the button: "Prefer to talk? Call +91 … · WhatsApp us".

**Confirmation flow**
1. **On screen (`/book/received/`).**
   - "Request received. We'll confirm your exact time on WhatsApp from +91 [official number], or by phone, within 1 hour during clinic hours. Requests after 8 pm are confirmed after 10 am."
   - A summary card (concern, day, time, dentist).
   - "What to bring", `Get directions`, `WhatsApp us now`.
   - The fee is shown up front, as Max shows it before login ([Max](https://www.maxhealthcare.in/book-an-appointment/doctor/2dac3e5a-0298-4a32-a4b7-5ffc44f08991)).
2. **Clinic confirmation on WhatsApp**, a fixed template: "Hello [Name], your appointment at [Clinic] is confirmed for [Day, date] at [time] with [Dr X]. Address: … Map: [link]. Consultation fee ₹X, payable at the clinic. To change it, reply here or call +91 …".
3. **A reminder 24 hours before**, sent from the clinic's software. Indian dental software such as Smart Dental Desk offers WhatsApp reminders ([Capterra India](https://www.capterra.in/software/1095932/Smart-Dental-Desk)).
4. **Pay at the clinic**, no advance payment. If a cancellation policy exists, it is stated before the request, as Practo does ("free… till 2 hours before") ([Practo booking](https://www.practo.com/appointment/dr-mallayya-pujari-dentist/149529/book)).

**WhatsApp prefilled-message pattern**
- Link format: `https://wa.me/91XXXXXXXXXX?text=<URL-encoded message>`. Each template ends with a prompt so the patient types the rest.
  - **Sticky bar and generic pages:** "Hello [Clinic], I'd like to book an appointment. Preferred day/time: "
  - **Treatment page:** "Hello [Clinic], I'd like to book an appointment for root canal treatment. Preferred day/time: "
  - **Dentist profile:** "Hello [Clinic], I'd like an appointment with Dr [Name]. Preferred day/time: "
  - **Fees page:** "Hello [Clinic], I have a question about the fee for: "
  - **Emergency page:** "Hello [Clinic], I have a dental emergency: ". Calling stays the primary action on this page.
  - **Hindi pages, gender-neutral:** "नमस्ते [Clinic], मुझे अपॉइंटमेंट चाहिए। पसंदीदा दिन/समय: "
- Rules:
  - Messages stay under 200 characters.
  - We never prefill a name or health details.
  - No tracking codes go in the text. We count the tap as an analytics event instead.
  - Desktop shows "Opens WhatsApp" next to the number.
- This follows Dr Mukesh's per-treatment pattern and Nanda's and Smiline's generic one ([Dr Mukesh's](https://drmukeshdental.com/book), [Nanda](https://www.nandadental.com/), [Smiline](https://www.smiline.com/book-appointment/)). In India, 91% of online adults chat with businesses weekly ([Meta](https://about.fb.com/news/2025/09/bringing-new-tools-to-help-businesses-boost-engagement-customer-support-and-discoverability/)).

**Click-to-call**
- `tel:+91…` in the header (shown as text on desktop), in every CTA band and in the sticky bar.
- The emergency number is separate, and is the only red link.
- In a Google/Ipsos survey, 47% of mobile searchers would look elsewhere if a business showed no phone number ([Google](https://adwords.googleblog.com/2013/09/new-research-shows-that-70-of-mobile.html)).

**Sticky mobile action bar**
- Three equal buttons, 64 px tall including safe-area padding:
  - **`Call`**: teal, white text.
  - **`WhatsApp`**: white with a teal border; the glyph in #128C7E.
  - **`Book`**: amber, navy text.
- The order is the same on every page (WCAG 3.2.6 Consistent Help). On `/book/` it shrinks to Call · WhatsApp. It hides while the on-screen keyboard is open.
- It never covers a focused field: `scroll-padding-bottom` handles WCAG 2.4.11.
- No social-media icons in the bar, unlike White Tusk ([White Tusk](https://www.thewhitetusk.com/)).
- Desktop has no floating bar. The header carries the phone number and Book.

**What we will not do**
- CAPTCHAs: we use a hidden anti-spam field, rate limiting and server-side validation, as Apollo Hospitals does ([Apollo](https://www.apollohospitals.com/departments/dental-care)).
- OTP at the request stage. Instant-booking systems need it, but our request is confirmed by a human.
- Pop-ups on load or on scroll, and location prompts.
- Pre-ticked consent boxes or "even if on DND" wording.
- A mandatory email field.
- Off-site or embedded third-party forms.
- "How did you hear about us?" questions.
- Free-text medical history on a public form.
- "Only 2 slots left" urgency.
- A chatbot giving clinical advice.

### 6. Trust and compliance: what the rules allow and what we use instead

**The current legal position, in brief:**
- Dentists remain bound in practice by the **DCI Revised Dentists (Code of Ethics) Regulations 2014**. The **NDC** (in force since 19 March 2026) has issued no new code. Its **14 Oct 2026 advisory** enforces clauses 8.1–8.3 ([Medical Dialogues](https://medicaldialogues.in/news/health/doctors/national-dental-commission-warns-dentists-against-unethical-social-media-advertising-181335)).
- The **NMC guidelines of 6 Oct 2026** bind doctors, not dentists. Their stated aim is "ethical parity across all systems of medicine", so we treat them as the likely direction of travel ([NMC](https://medicaldialogues.in/pdf_upload/2026/10/07/nmc-guidelines-on-ethical-advertising-and-public-communication-478642.pdf)).
- **DPDP Rules** were notified in November 2025. The notice and consent duties (Rule 3 onward) apply from **about 13 May 2027** ([PIB](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf), [Patient Square](https://patientsquare.com/in/blog/dpdp-rules-2025-clinic-timeline/)).

We build to the strictest of the three now.

| Topic | What the rules say | What we will do |
|---|---|---|
| Testimonials | The 2014 code has no explicit clause. The NDC advisory flags "publishing patient testimonials". NMC Explanation V: shall not "request or share patient testimonials"; NMC 6.2: patient consent doesn't make them permissible | No testimonial carousels, video testimonials or quoted reviews on the site |
| Before/after photos | Flagged by the NDC. NMC 8.1(v): only "for scientific or educational purposes with anonymized patient consent" | None. Procedure **diagrams or illustrations** instead (DCI 8.3.1 allows "sketches, diagrams") ([DCI Code](https://www.ida.org.in/pdf/4_Code_of_Ethics_2014.pdf)) |
| Reviews | Google: reviews an entity controls about itself are ineligible for star snippets; undisclosed incentivised reviews are banned ([Google](https://developers.google.com/search/docs/appearance/structured-data/review-snippet)). NMC 8.1(xii): no fake reviews | Show the Google rating and count with a link out; **no `aggregateRating` markup**; never incentivise; reply to Google reviews without disclosing any patient detail (DCI 4.2 confidentiality) |
| Superiority claims | DCI 8.2.7 ("best" or "first"), 8.2.8 ("any claim to superiority… unethical"); NMC 8.1(ix) | The banned-words list in §1; factual H1s and title tags |
| "Painless" | NMC 8.1(iii) lists "painless treatment" | A "Comfort & anaesthesia" section that describes the method |
| Offers, discounts, "free" | DCI 8.1.2 (claim vouchers, camps), 8.1.3 (inducements, rebates), 8.6.1 (referral commissions); NMC 8.1(x) bans discounts, limited-period offers, free procedures, referral benefits | No offers, coupons, countdowns or refer-a-friend rewards. Fees stated plainly. EMI described factually on the Fees page only |
| Registration numbers | DCI 3.4.1: display the State Dental Council registration number; NMC Explanation IV: establishments disclose their doctors' registration numbers | Council name + number on every dentist card, profile and treatment-page review stamp |
| Qualifications and "specialist" | DCI 3.4.2 / 8.9.3: only recognised degrees as suffixes, memberships are "not academic qualifications"; 8.3.3: specialist only with a recognised specialty qualification | Degrees with university and year; memberships listed separately; "specialist" only with a matching MDS |
| Fee display | DCI 8.2.9: websites "can also carry details of treatment facilities available and the fees"; 5.7.1: indicate cost and estimate; 3.8: announce fees before service | Public Fees page and ranges on every treatment page; written-estimate policy |
| Appointment-form consent | DPDP Rule 3: a standalone, itemised notice in plain language, with withdrawal "comparable" in ease to giving consent ([Rule 3 text](https://www.dpdpa.com/dpdparules/rule3.html)); grievance contact; rights requests answered within 90 days; notice available in English and, on request, the 22 Eighth Schedule languages ([dcomply](https://dpdpa.dcomply.in/rules/)); penalties up to ₹250 crore ([PIB](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf)) | Notice box + unticked required consent + separate unticked recall opt-in; privacy notice in English + local language; named grievance officer; no personal data sent to analytics |
| Awards and celebrities | DCI 8.2 bars publicity of "achievements… honors"; NMC 8.1(ix): awards must be independently verifiable | None on the site |
| AI imagery and tools | NMC 7.2: AI promotional campaigns prohibited; AI must not manipulate patient images | No AI smile preview, no AI-generated people |
| Filmed procedures | Flagged by the NDC | No procedure or consultation videos |
| The word "hospital" | DCI 8.10: only with surgery under LA/GA plus in-patient post-operative care and state requirements | "Dental clinic" unless the client qualifies. The site can *look* hospital-grade without *claiming* to be one |

**Items where the legal position is uncertain. The client decides; our default is stated.**

| Item | Why it's uncertain | Our default |
|---|---|---|
| Dentist photos | DCI 8.3.1 bars self-photographs on letterheads and signboards and is silent on websites. NMC 9.2 bars a doctor's photo where it amounts to self-advertisement, while 9.1 allows a factual directory | Uniform, modest portraits on the directory and profiles only; never in the hero |
| Quoting Google reviews (embedded widget) | They are still testimonials reproduced by the clinic, which the NDC flags | Rating number + link only; no quotes |
| A "no consultation charge" line | Factual if true, but "free" is listed as an inducement (NMC 8.1(x)) | If true, state "Consultation: no charge" in the fee table only, never as a headline or button |
| "No-cost EMI" wording | Interest subsidised by the lender or clinic can read as an inducement | "EMI available through [lender]; lender's terms apply" |
| Asking patients for Google reviews | NMC Explanation V bars requesting reviews for promotion (doctors); Google bans incentives | No automated review requests; never incentivise |
| Educational videos by the dentist (no patients) | DCI 8.1.8 (surrogate advertising) and the NDC advisory suggest caution; NMC 8.2(iii) allows awareness talks | Not at launch |
| Membership or annual check-up plans | Plans with "worth ₹X for ₹Y" framing look like rebates or inducements (DCI 8.1.3) | Not at launch |
| Consent checkbox vs DPDP "legitimate use" (s.7(a)) | Commentators split on whether data requested through a form counts as "voluntarily provided" ([LiveLaw](https://www.livelaw.in/articles/interpreting-voluntarily-provided-section7a-dpdp-act-524783)) | Use the checkbox (the safer reading) |
| DPDP compliance date | MeitY consulted on shortening the 18-month window; no amendment notified ([S.S. Rana](https://ssrana.in/articles/meity-plans-to-cut-short-dpdp-compliance-timeline-and-notify-cross-border-restrictions-for-sdfs/)) | Comply at launch |
| Local-language fee display | Clinical Establishments Rule 9(i) applies only in adopting states; Kerala requires Malayalam + English | Publish the Fees page in both languages regardless |
| Mandatory accessibility standard | Supreme Court rulings push toward mandatory standards; draft ICT rules not finalised ([AZB](https://www.azbpartners.com/bank/bridging-the-digital-divide-indias-evolving-accessibility-framework/)) | Build to WCAG 2.2 AA anyway |

### 7. Design system: hospital calm with one warm action colour

**Why this look:**
- Hospital sites use one cool primary on white, red only for emergencies and at most one warm CTA accent. Apollo Hospitals, for example, uses an amber #FCD34D button with deep-teal text ([Apollo](https://www.apollohospitals.com/departments/dental-care)).
- The best "modern but medical" independents use the same logic with a deep teal or navy base: Smiline, Smile Oracles, Elite ([Smiline](https://www.smiline.com/), [Smile Oracles CSS](https://www.smileoracles.com/assets/css/v3.css), [Elite](https://elitedentalstudio.co.in/)).
- We choose **teal for the brand, navy for text and amber for the single "Book" action**.

**Colour palette (contrast ratios computed to WCAG 2.x)**

| Role | Token | Hex | Used for | Contrast (AA needs 4.5:1 for text, 3:1 for UI) |
|---|---|---|---|---|
| Primary | `teal-700` | **#0B6B66** | Brand, links, Call button, icons, selected-chip border, focus ring | White text on it 6.35:1; as text on white 6.35:1; on mist 5.87:1 |
| Primary hover | `teal-900` | #084F4B | Hover and pressed states | White text 9.42:1 |
| Primary tint | `teal-50` | #E1EFEC | Selected chips, info boxes | Teal text on it 5.37:1 |
| Secondary / ink | `navy-900` | **#102A43** | Headings, header text, footer background | 14.64:1 on white; white on navy 14.64:1 |
| Body text | `slate-700` | #3A4F5E | Paragraphs | 8.54:1 white; 7.89:1 mist |
| Muted text | `slate-500` | #5B6F7D | Captions, helper text | 5.23:1 white; 4.83:1 mist |
| Surface | `white` | #FFFFFF | Page background | — |
| Surface alt | `mist` | #F2F7F6 | Alternating section bands, cards | — |
| Divider | `line` | #CFE0DE | Decorative lines only | 1.37:1, so **never** the only edge of a control |
| Input border | `line-strong` | #6B8A87 | Form fields, chip outlines | 3.74:1 on white |
| Accent / CTA | `amber-400` | **#F2B33D** | **Only** the `Book appointment` / `Request appointment` buttons | Navy text on it 7.87:1. Add a 1 px #B7791F border (3.64:1 vs white) so the button edge meets 3:1. Hover #E09E1F (navy text 6.33:1) |
| Emergency only | `red-700` | **#B42318** | Emergency number, emergency tile and banner, form-error text | 6.57:1 on white; white on red 6.57:1; on tint #FDECEA 5.75:1. Never used for offers, badges or decoration |
| Success | `green-700` | #18794E | "Open now" dot, confirmation states | 5.41:1 both ways; on tint #E7F4EE 4.78:1 |
| WhatsApp glyph | — | #128C7E | Icon only | 4.14:1 on white |

Teal on navy is only 2.31:1, so footer links use white or #A9C7C3 (8.12:1). The theme is light only; there is no dark mode at launch.

**Typography: one family**
- **Figtree** (variable, self-hosted, Latin subset) for all English text. It is the face used by three of the most hospital-like sites in the sample: Apollo Hospitals, Smiline and YouDent ([Apollo](https://www.apollohospitals.com/departments/dental-care), [Smiline](https://www.smiline.com/), [YouDent](https://youdent.in/)).
- The matching **Noto Sans** script family for local-language pages (Noto Sans Devanagari for Hindi; Tamil, Telugu, Bengali, Gujarati, Malayalam, Kannada or Gurmukhi as needed).
- We use no serif: serif and gold pairings pushed Dr Mukesh's and Dentzz toward "luxury boutique" rather than "medical".

| Style | Mobile | Desktop | Weight / line-height |
|---|---|---|---|
| H1 | 32 px | 44 px | 700 / 1.2 |
| H2 | 26 px | 34 px | 600 / 1.25 |
| H3 | 20 px | 24 px | 600 / 1.3 |
| Body | 18 px | 18 px | 400 / 1.6 (Devanagari 1.7) |
| Small / helper (minimum size) | 15 px | 15 px | 400 / 1.5 |
| Button / label | 17 px | 17 px | 600 |
| Fee figures | 18 px | 18 px | 600, tabular figures where the font supports them |

Measure is capped at about 70 characters. No weights below 400. No all-caps letter-spaced labels: Elite's "A L L S E R V I C E S" is read out letter by letter by screen readers ([Elite](https://elitedentalstudio.co.in/)). The type is large because older users struggle with small, low-contrast text and small targets ([NN/g](https://www.nngroup.com/articles/usability-for-senior-citizens/)).

**Shape, space, depth, icons, photography, motion**
- **Corner radius:**
  - 8 px for buttons, inputs and cards.
  - 12 px for photos.
  - Full pill shape only for day and time chips.
  - Hospital sites sit at 5–10 px ([Manipal CSS](https://www.manipalhospitals.com/oldairportroad/assets/css/style.css)); consumer brands go to 16 px and beyond ([makeO](https://makeo.app/toothsi)).
- **Spacing:**
  - Scale: 4, 8, 12, 16, 24, 32, 48, 64, 96 px.
  - Section padding 48 px on mobile, 80 px on desktop.
  - Side margins 16 / 24 px.
  - Content width at most 1,200 px.
  - Touch targets at least 48 px (WCAG 2.5.8 requires 24 px; we double it for older users).
- **Shadows:** none by default; 1 px dividers instead. One shadow, `0 2px 8px rgba(16,42,67,.08)`, only for the sticky bar, the scrolled header and dialogs. No gradients, no frosted glass.
- **Icons:** one line-icon set (e.g. Lucide, 1.75 px stroke, rounded caps, 24 px, teal), plus simple tooth line icons drawn in the same stroke. No emoji, no 3D, no cartoon tooth mascots.
- **Photography:**
  - A professional shoot in the clinic: entrance and signboard, reception, each treatment room, the sterilisation room, equipment, the team at work.
  - No identifiable patients without written consent.
  - Uniform portraits.
  - Daylight, neutral-cool colour grading.
  - **No stock smiling models, no before/after, no AI-generated people.**
  - Procedures are shown as teal-and-navy line illustrations.
  - NN/g: real photos of the actual service and people build credibility ([NN/g](https://www.nngroup.com/articles/trustworthy-design/)).
- **Motion:**
  - 150–200 ms ease-out on hover, focus and accordions only.
  - No autoplay carousels, background video, typewriter headlines, count-up counters or parallax. Smiline's typewriter, Rajan's "1,234+" counter placeholder and Blanco's video hero are what we avoid ([Smiline](https://www.smiline.com/), [Rajan](https://rajandental.com/), [Blanco](https://blancoaesthetics.in/)).
  - Respect `prefers-reduced-motion`. Nothing moves for more than 5 seconds (WCAG 2.2.2).

**Medical vs edtech/fintech/startup: visual do's and don'ts**

| Do (reads "medical") | Seen at | Don't (reads "startup/retail") | Seen at |
|---|---|---|---|
| One cool primary on white; warm colour only on the main action | Apollo Hospitals, Smiline | A saturated warm brand colour everywhere | makeO red, Clove and Partha orange-brown |
| Red only for emergencies | Max EMERGENCY tab, Manipal Emergency button | Red or orange for offers and badges | makeO promo banner |
| One sober sans-serif | Max (proxima-nova), Apollo / Smiline / YouDent (Figtree) | Emoji icons, quiz emojis, playful display fonts | Nanda header emoji, Blanco quiz, Kochar's Tangerine script |
| Credential strings on every doctor card | Manipal "QUALIFICATION : BDS / MDS"; Practo "Medical Registration Verified" | Celebrity tiles, "celebrity dentist" | Clove, Dentzz, Dazzle, Nanda |
| Real, captioned clinic photos | Smile Oracles tour | Stock smiling models; AI smile previews | Rajan hero; makeO and Rajan AI tools |
| Line-art medical icons | Max tooth-and-magnifier | 3D blobs, frosted glass, neon or purple gradients | Startup conventions (best-practice review) |
| Numbered patient journey and sterilisation steps | Apollo Hospitals, Apurva | Countdowns, "valid until", wallet credit | makeO "Valid until 30th Nov" |
| Fees as a plain table with inclusions | Dazzle, YouDent | EMI-per-month as the headline price | makeO "Starting at 1499/month", Sabka hero |
| Breadcrumbs, first-visit FAQ | Apollo Hospitals, Max, Manipal | App-style bottom tab bar | makeO |
| 6–8 px corners, borders instead of shadows | Manipal, Smile Oracles | 16 px+ rounding and pills everywhere | makeO, Blanco |
| A still, text-first hero | YouDent | Video backgrounds, typewriter text, animated counters | Blanco, Dentzz, Smiline, Rajan |
| Light theme | All hospital sites | Dark mode by default, dark-gold luxury | Dr Mukesh's |
| Proper Hindi or local language | (gap: no site does it) | Hinglish slogan headlines | Clove "Ab sochna nahi" |

### 8. Features: what ships at launch, what follows, and what we never build

| Priority | Feature | Why |
|---|---|---|
| **Must (launch)** | Sticky Call / WhatsApp / Book bar; click-to-call; WhatsApp prefilled per page | The Indian conversion channels (§5) |
| Must | Request form + on-screen confirmation + WhatsApp confirmation | §5 |
| Must | **"What's bothering you?" router**: 8 homepage tiles + Treatments menu column | Smiline and Clove; patients don't know dental terms |
| Must | ~11 treatment pages with a key-facts box and fee range | Clove, Dr Mukesh's, YouDent |
| Must | **Fees & Payment page** with EMI stated factually | Only 12 of 26 publish prices; DCI 8.2.9 endorses it |
| Must | **Patient Safety (sterilisation) page** with named equipment | Elite, Apurva; 5 of 6 chains make hygiene claims |
| Must | **Emergency**: number in the utility bar + an Emergency page with first-aid steps signed off by the dentist | Rajan, Max, Nanda |
| Must | Dentist directory + profiles with **registration numbers** | Only 3 of 26 do it |
| Must | **"Medically reviewed by… · Last reviewed" stamp** on clinical pages | YouDent, Dr Mukesh's |
| Must | **Clinic tour**: captioned photo set on Contact + 6 photos on Home | Smile Oracles |
| Must | Google rating + "Read reviews on Google" link | Main Indian trust proof |
| Must | **Local language (Hindi or the state language) for the 6 core pages**, translated by people, not a translate widget | 98% of internet users access Indic content; 57% of urban users prefer regional content ([Business Standard](https://business-standard.com/india-news/india-s-internet-users-to-exceed-900-mn-in-2025-driven-by-indic-languages-125011600835_1.html)); no peer does it |
| Must | **Accessibility to WCAG 2.2 AA**, plus an accessibility statement | §9 |
| Must | Live "Open now" status; first-visit page; privacy notice and grievance officer | Max-style upfront disclosure; DPDP |
| **Should (1–3 months)** | Problem landing pages (6–8) | Smiline "Start Here" pages |
| Should | Local language for all treatment pages | Extends the core-page lead |
| Should | Aftercare guides per procedure | Credence |
| Should | "Learn" articles, 1–2 a month, bylined by the dentist and medically reviewed | Manipal's dentist-bylined blogs |
| Should | Caregiver content ("choosing treatment for a parent") | Apurva FAQ |
| Should | Reschedule and cancel by WhatsApp reply; automated 24-hour reminders through the clinic's software | Practo-style flexibility |
| Should | Walk-through video of the empty clinic (no patients) | White Tusk and Apurva tours |
| **Later** | Real-time slot picker connected to the clinic's software (date tabs + Morning/Afternoon/Evening chips) | Practo / Max pattern, once the diary is digital |
| Later | Video consultation option (out-of-town or NRI patients) | Dazzle Google Meet, Practo video consult |
| Later | NRI / international page with time-zone field (only if the client serves that segment) | Smiline, Dazzle |
| Later | Secure pre-visit registration form | Credence; needs a DPDP-grade data flow |
| Later | Cost estimator, as a factual range calculator with disclaimers | Best-practice review |
| Later | Per-campaign call-tracking numbers | Dazzle |
| **Never** | Before/after galleries, testimonial carousels and videos, celebrity sections, AI smile previews, offer pop-ups and countdowns, clinical-advice chatbots, auto-rotating carousels, machine-translation widgets, gated price lists or PDF "lead magnets", accessibility overlay widgets | Compliance (§6) or anti-patterns. Overlays add scripts and don't make a site conformant on their own (analyst judgement) |

### 9. Technical: static, fast, cookieless

**Stack**
- **Astro** (static output) with Tailwind CSS mapped to the tokens above.
- Content in Markdown collections, edited by the clinic through **Decap CMS**. The clinic changes fees, hours, dentists and notices without a developer.
- Hosted on **Cloudflare Pages**. *(Update 16 Dec 2026: the team chose **Vercel** instead (Pro plan, since Vercel's free plan excludes commercial sites). The form posts to a Vercel Function in the Mumbai region, and analytics is Vercel Web Analytics. Elsewhere in this report, read "Pages Function" as the Vercel Function and "Cloudflare Web Analytics" as Vercel Web Analytics; everything else still applies.)*
- The form posts to a **Pages Function**. It validates the input, checks the hidden anti-spam field, rate-limits, then emails the front desk. It also pushes into the clinic's practice-management software if that has an API.
- Enquiries are not stored by any third-party form service. Unconverted enquiries are deleted after 90 days. Patient records follow the DCI minimum of 3 years.

Why Astro:
- Static and modern-framework builds pass Core Web Vitals more often than average WordPress. WordPress passed 44.34% (July 2025, HTTP Archive) versus Duda 84.87% ([Search Engine Journal](https://www.searchenginejournal.com/wordpress-versus-everyone-the-top-cms-for-core-web-vitals/555746/)). Another methodology puts WordPress at 60% and React/Next.js at 64% ([corewebvitals.io](https://www.corewebvitals.io/state-of-cwv/technologies)).
- No Astro-specific figure exists. Its zero-JavaScript default is our engineering judgement.
- The peer evidence agrees: the slow, bloated sites were template WordPress (Echo loads 54 scripts, Kochar 45). The lean ones were custom builds (Elite: 17 scripts, 54 of 56 images lazy-loaded) ([Elite](https://elitedentalstudio.co.in/), [Echo](https://echodentalclinic.com/)).

**Performance targets**

Google's "good" thresholds are LCP ≤2.5 s, INP ≤200 ms and CLS ≤0.1, measured at the 75th percentile of page loads ([web.dev](https://web.dev/articles/vitals)). We aim tighter, measured on mobile:

| Metric | Target |
|---|---|
| LCP | **≤2.0 s** |
| INP | **≤100 ms** |
| CLS | **≤0.05** |
| Lighthouse (mobile), all categories | ≥95 |

Budgets:
- Home page under 500 KB on first load, excluding the map.
- Under 30 KB of JavaScript.
- 2 font files, under 80 KB together.
- Hero image under 100 KB (AVIF or WebP, responsive sizes, preloaded); everything below the fold lazy-loaded.
- At most 2 third-party requests.
- Map loads on tap.
- No jQuery, carousels or chat widgets.

India's web traffic is mostly mobile: 84% in StatCounter's October 2026 view ([StatCounter](https://gs.statcounter.com/platform-market-share/desktop-mobile-tablet/india)). We design for 360–412 px mid-range Android phones on patchy 4G.

**SEO and local SEO**
- **JSON-LD `Dentist`** markup per location ([schema.org](https://schema.org/Dentist), [Google](https://developers.google.com/search/docs/appearance/structured-data/local-business)):
  - `name` exactly as on the Google Business Profile.
  - `PostalAddress` with PIN; `geo` to 5 decimal places; `telephone` in +91 format.
  - `openingHoursSpecification`; `priceRange`.
  - `isAcceptingNewPatients: true`; `medicalSpecialty`.
  - `sameAs` linking the Google Business Profile, Practo and Justdial.
  - A `Person` entry for each dentist with `hasCredential`.
  - **No `aggregateRating`.**
  - Add `BreadcrumbList`, plus `reviewedBy` / `lastReviewed` on clinical pages.
- **Google Business Profile:**
  - Same name, address and phone as the site, Practo and Justdial.
  - Primary category "Dentist"; hours including holiday hours.
  - Monthly real photos.
  - Services with ranges that match the Fees page.
  - An appointment link to `/book/?utm_source=gbp`. Most healthcare categories need this manual link ([Zocdoc guide](https://www.zocdoc.com/resources/blog/article/how-to-add-book-an-appointment-on-google-business-profile/)).
  - Factual replies to reviews that never reveal patient details.
- **Page titles:** "Root canal treatment in [Locality], [City] · [Clinic]". No "best".
- `hreflang` en-IN / hi-IN (or the state language); an XML sitemap.
- No city doorway pages.

**Analytics**
- **Cloudflare Web Analytics** (cookieless), so the first screen needs no cookie banner.
- Custom events: call tap, WhatsApp tap, form submit, directions tap, Fees page view.
- Google Search Console.
- **Never send names, phone numbers or treatment details to analytics.** No Meta or Google ad pixels on treatment pages, because they can leak health-related browsing. If ads come later, pixels load behind consent.
- Domain auto-renewal plus uptime and broken-link monitoring: Cosmodontist's domain now redirects to gambling sites ([Cosmodontist](https://cosmodontistdental.com/)).

**Accessibility: WCAG 2.2 AA built in, no overlay**
- Text contrast of at least 4.5:1 (palette verified above).
- Targets at least 24 px under 2.5.8; ours are 48 px.
- Focus is never hidden behind the sticky bar (2.4.11).
- Help (Call / WhatsApp) sits in the same place on every page (3.2.6).
- No CAPTCHA (3.3.8).
- Prefilled concern and dentist fields, so nothing is entered twice (3.3.7).
- Pinch-zoom allowed.
- Real text, never text inside images.
- `lang` attributes on local-language content.
- Plain-language inline errors placed next to the field.
- Phone input that accepts any common format.
- Reduced-motion support.
- Source: [W3C WAI](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/). Indian disability law is moving toward mandatory digital accessibility, and Practo was ordered to fix its app ([AZB & Partners](https://www.azbpartners.com/bank/bridging-the-digital-divide-indias-evolving-accessibility-framework/)).

### 10. What we must collect from the client before building

| Area | Items |
|---|---|
| Identity and status | Legal entity name and brand name; vector logo; whether the clinic meets DCI 8.10 "hospital" criteria (surgery under LA/GA + in-patient care); clinical-establishment registration number if the state requires one; any accreditation (NABH certificate number, ISO) with PDFs |
| Location | Full address with PIN; exact Google Maps pin; manager access to the Google Business Profile (through Google's user-invite feature, never shared passwords); nearest metro/bus stop/auto stand with distances; landmarks; floor and lift; parking; step-free access; accessible toilet |
| Hours and contact | Weekly hours including split shifts, Sunday and public holidays; emergency availability and number; appointment phone; **WhatsApp Business number** (ideally verified); email; front-desk confirmation time we can promise (default "within 1 hour"); who staffs WhatsApp |
| Dentists | Full names; **recognised degrees with university and year**; MDS branch (decides who can be called a "specialist"); **State Dental Council name + registration number**; languages; consulting days and hours; years in practice; memberships (listed separately); consent to a photo shoot and to publishing portraits (the §6 decision) |
| Treatments and fees | Treatments offered and who performs each; typical visits and duration; **fee ranges and what's included**; consultation and X-ray fees; payment modes; EMI partner names and terms; insurance, TPA, CGHS or ECHS empanelments; whether a cancellation policy exists |
| Safety and equipment | Sterilisation steps; **autoclave class and model**; instrument storage; water-line treatment; biomedical-waste contractor; equipment list with models (RVG, OPG, CBCT, intraoral scanner, microscope, laser) |
| Photos | Budget and date for a professional shoot: exterior and signboard, entrance, reception, waiting area, every treatment room, sterilisation room, equipment, team portraits (uniform), kids' area if any. Written consent for anyone identifiable |
| Reviews and listings | Google review link, current rating and count; Practo and Justdial profile URLs (to keep name, address and phone consistent) |
| Content governance | A **named reviewing dentist** for every clinical page and the review cycle (e.g. every 12 months); sign-off on emergency first-aid text; the single source of truth for all numbers (years, patient counts). Claims we can't verify are not used |
| Language | Which local language (state language, or Hindi where relevant); a fluent staff member or translator, plus dentist review of the translated clinical text |
| Data protection | Grievance officer name and email; the clinic's practice-management software and whether it has an API; WhatsApp Business setup; how long the clinic keeps data; the processors it uses |
| Domain and tools | Registrar access with auto-renewal; any existing site, analytics or Google Business Profile accounts (access granted by invite) |
| Decisions only the client can make | The §6 uncertain items: dentist photos, quoting reviews, consultation-charge wording, EMI wording, review requests, videos, membership plans |

---

## Conclusion

The October 2026 rules change the economics of a dental website in India. The levers chains have relied on (superlative headlines, testimonial walls, before/after galleries, celebrity proof, "free" and discount offers) are now the riskiest content a clinic can publish. The things the rules actively endorse are the ones almost nobody does well: published fees, registration numbers, factual descriptions of equipment and process. So transparency is no longer just the ethical choice. It is the strongest differentiation available, and it is cheap. A single clinic that shows its fees, its dentists' registrations and its sterilisation steps, in English and the local language, on a fast mobile site, would be ahead of every one of the 26 sites we analysed on credibility, ease of use and compliance at the same time.

The harder part of this build is not visual design; it is **governance**. The failures that most damaged credibility in the sample were contradictory numbers, stale COVID pages, blank pricing pages, lapsed domains and unreviewed medical claims, not ugly layouts. So our plan puts every number in one CMS field and adds a dentist review stamp with a date to clinical pages. The booking flow depends on a human confirming on WhatsApp rather than a fake real-time calendar. The biggest open risk is outside our control: whether the NDC formally adopts NMC-style rules. Building to the stricter NMC standard now means that change would cost the client nothing.
