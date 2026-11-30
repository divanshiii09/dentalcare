# Premium independent dental clinic websites: Bengaluru, Hyderabad, Chennai, Pune, Kolkata (site-by-site teardown, as live 30 Nov 2026)

Method note: each site was fetched on 30 Nov 2026. The homepage and 4 to 8 inner pages per site (treatment, doctor/about, contact, booking, price/safety where present) were downloaded as raw HTML. Colours and fonts come from each site's own CSS: CSS custom properties, hex frequency counts and font-family declarations. The hero, sticky bars and mobile layout were checked in a real browser at desktop width (800px pane) and at mobile width (375x812). "Observed in browser" means a screenshot or rendered-DOM check on 30 Nov 2026. Google ratings are the figures each site claims about itself. I did not cross-check them on Google Maps (see Gaps).

The five sites chosen (5 cities, no national chains):

| # | Clinic | City | Size | URL |
|---|---|---|---|---|
| 1 | Smiline Dental Hospitals | Hyderabad | Small group: 3 "dental hospitals" | https://www.smiline.com/ |
| 2 | Dr Mukesh's Dental Solutions (Advanced Implant & CBCT Centre) | Pune (Kothrud) | Single clinic, led by one specialist | https://drmukeshdental.com/ |
| 3 | Apurva Dental Care | Kolkata (Kankurgachi) | Single clinic, 7 in-house specialists | https://www.apurvadentalcare.com/ |
| 4 | Rajan Dental | Chennai (Mylapore) | Single-site dental hospital/institute, 30+ specialists | https://rajandental.com/ |
| 5 | Credence Dental | Bengaluru (RR Nagar) | Single clinic, 9 dentists | https://credencedental.com/ |

Candidates seen but not used: Dr. Gowd's Dental Hospitals, Hyderabad (https://drgowdsdental.com/). Its nav is organised by problem (Teeth / Gums / Cosmetic) and it has "Celebrity Visits" and "Dental Finance" items. Dentistree, Chennai (https://dentistree.in/), was dropped because it has 10 branches plus Dubai and is closer to a chain. Amma Naana Dental Clinic, Chennai (https://ammanaanadentalclinic.com/), is an Invisalign "Platinum Provider" showing 4.9 from 100 Google reviews. Smilekraft, Pune (https://smilekraftdental.com/), was dropped because its raw HTML is an empty client-side app shell whose meta description still reads "Lovable Generated Project".

---

## What do these 5 well-regarded independent clinic sites do? (site-by-site teardown)

### Takeaway
The strongest independent sites in late 2026 share six things: real doctor or clinic photography in the hero, a sticky 2–3 button mobile bar (Call / WhatsApp / Book), and Google-rating counts used as the main trust stat. They also give the founder an MDS-led story, run long FAQ blocks on every page, and publish price ranges (three of the five). The differences are in how they organise care: by problem (Smiline "Start Here"), by specialty (Rajan) or by category (Apurva). They also differ in how they book: a 7-field form at Smiline, WhatsApp-only at Dr Mukesh's, a 4–6-field form at Apurva, and GoHighLevel forms plus a popup at Credence.

### Cited Findings

#### 1. Smiline Dental Hospitals, Hyderabad (https://www.smiline.com/)
- **Size/positioning:** A multi-specialty "dental hospital network" with three locations: Panjagutta, Hitech City and Nanakramguda. In operation since 1996; the site claims "30+ years" and "8,000+ Google reviews" with "A 4.9 out of 5 average". — [Smiline home](https://www.smiline.com/)
- **Top bar:** "Book Appointment", phone numbers "770 242 5551" and "6363643636", and Facebook/Instagram/YouTube/LinkedIn icons. — [Smiline home](https://www.smiline.com/) (observed in browser)
- **Main nav (exact labels, in order):**
  - About › Company History, Our Doctors (Dr. Ramakrishna Nalluri, Dr. Sunitha Nalluri, Individual Specialist Bios), Hygiene and Safety, Gifting Smiles (CSR), Careers, FAQ
  - **Start Here** › My Child Needs Dental Care, Straighten My Smile, Replace Missing Teeth, Transform My Smile, I'm in Pain or Have a Problem, Routine and Preventive Care
  - Treatments: a mega-menu by specialty. Dental Implants (Single Tooth Implant, Full-Arch / All-on-4, Implant-Supported Dentures, Same-Day Teeth, Bone Grafting, Implant Cost and Financing); Cosmetic Dentistry (incl. Zoom Whitening, CEREC Same-Visit Crowns); Prosthodontics; Orthodontics (incl. Invisalign, Early Orthodontic Assessment); Pediatric Dentistry; Periodontics; Endodontics; Oral and Maxillofacial Surgery; Preventive and General Dentistry; and technology items Digital Imaging, Intraoral Scanners, Laser Dentistry
  - Locations › Panjagutta, Hitech City, Nanakramguda
  - International Patients · Patient Stories · Blog · Contact · Book Appointment
  - Source: [Smiline home](https://www.smiline.com/)
- **Homepage sections, top to bottom:**
  1. Hero
  2. Trust strip: "30+ Years of Care", "3 Hospitals Across Hyderabad", "Comprehensive Dental Care", "8,000+ Google Reviews"
  3. "What Brings You to Smiline?", subtitled "Tell us what's going on. We'll point you to the right care, no dental terms required." Six problem tiles: My Child Needs Dental Care / I Want to Straighten My Smile / I Need to Replace Missing Teeth / I Want to Transform My Smile / I'm in Pain or Have a Problem / Routine and Preventive Care
  4. About Smiline: "Complete Dental Care. One Trusted Team."
  5. "Comprehensive Dental Care at Every Smiline Hospital" (Explore All Services)
  6. "Why Patients Across Hyderabad Choose Smiline"
  7. "Meet Our Founders" (2 founder cards), then "What Coordinated Care Looks Like"
  8. "Three Hospitals. One Standard of Care." (3 location cards)
  9. "What Our Patients Are Saying" (Google review quotes plus a photo wall)
  10. CTA band: "Looking for a Trusted Dentist in Hyderabad?" (Book an Appointment / Contact Us / WhatsApp Us)
  11. FAQ with 8 questions, e.g. "Is Smiline a dental hospital or a dental clinic?", "Can one hospital see my records if I usually visit another?"
  12. Footer: Quick Links / Our Hospitals / New Patients
  - Source: [Smiline home](https://www.smiline.com/)
- **Hero:**
  - Headline: H1 "Hyderabad's Trusted Multi-Specialty Dental Hospital Since 1996". "Multi-Specialty" is set in orange italic, and the line types itself out with a typewriter cursor.
  - Subtext: "Real specialists, modern technology, and one connected team across three Hyderabad hospitals…"
  - CTAs: "Book an Appointment" and "Call Now".
  - Background: a dimmed photo or video of the real clinic lobby (Smiline logo wall) under a dark teal overlay, with a pause control.
  - Source: [Smiline home](https://www.smiline.com/) (observed in browser)
- **Imagery:** Real team and clinic photos. Alt text includes "Two Smiline dentists standing together in the treatment…" and "Smiling Smiline dentist standing in a corridor…". There are founder portraits, photos of each of the 3 hospitals, and a photo wall with file names like wall-in-scan-consult, band-in-microscope and band-in-procedure. — [Smiline home](https://www.smiline.com/)
- **Booking page form, 7 fields:**
  - Fields: Your Name, Your Phone, Your Country (select), Choose Your Center (select), Appointment Date (dd/mm/yyyy), Preferred Time (time input), Your Time Zone (select).
  - Page H1: "Book Your Appointment Without the Hassle". Sections: "Choose Your Nearest Hospital", "How Booking Works", "What to Expect at Your First Visit", plus an FAQ.
  - WhatsApp link pre-filled with "Hi Smiline, I'd like to request an appointment."
  - It asks for a preferred date and time; there is no live slot availability.
  - Source: [Smiline Book Appointment](https://www.smiline.com/book-appointment/)
- **Contact page:** A 4-field form (Name, Phone, Choose Your Center, Appointment Date) plus addresses and hours: "Monday to Saturday, 9am to 8:30pm, closed Sundays", with a dedicated new-patient hotline +91 63636 43636. — [Smiline Contact](https://www.smiline.com/contact/)
- **Mobile:** A sticky bottom bar with two buttons, "Book Appointment" (orange) and "Call Us" (dark teal). The top mini-bar has calendar, phone and accessibility icons. — [Smiline home](https://www.smiline.com/) (observed in browser at 375px)
- **Accessibility widget:** The page loads UserWay (cdn.userway.org). — [Smiline home](https://www.smiline.com/)
- **Chat/popups:** No chatbot or lead-capture modal script was found in the homepage HTML. — [Smiline home](https://www.smiline.com/)
- **Doctors and trust:**
  - Founder page: Dr Nalluri Ramakrishna, "orthodontist with 34 years of experience and Diplomate of the Indian Board of Orthodontics". It has a biography, Work Experience, and Awards & Achievements. — [Dr Ramakrishna page](https://www.smiline.com/about-us/doctor-ramakrishna/)
  - Team page: specialists grouped by specialty (General Dentists, Prosthodontists, Endodontists, Pediatric Dentists, Periodontists, Orthodontists, Oral and Maxillofacial Surgeons). Most are listed by first name only (e.g. "Dr. Preethi, Dr. Sonika Tiwari, Dr. Haritha…") with no degrees or photos on that page. — [Smiline Our Team](https://www.smiline.com/our-team/)
- **Hygiene page:** H1 "Your Safety Is Our Priority, at Every Step". It covers "Class B autoclaves and a multi-step sterilisation process", single-use/disposable materials, air purification, and digital X-rays with lower radiation. — [Smiline Patient Safety](https://www.smiline.com/patient-safety/)
- **Treatment page depth (Dental Implants):**
  - Trust strip, then "Which Situation Sounds Like You?" with three situations: One missing tooth / Loose or uncomfortable dentures / Several missing or badly damaged teeth.
  - Implant patient reviews; Implant Solutions (5); "Meet the Implant Team".
  - A 6-step "Your Planning and Treatment Timeline": Assessment and Imaging → Treatment Planning → Implant Placement → Healing → Restoration → Long-Term Maintenance.
  - "Costs, Suitability, and Maintenance", then 17 FAQs.
  - WhatsApp CTA: "Talk to Our Implant Team on WhatsApp".
  - Source: [Smiline Dental Implants](https://www.smiline.com/dental-implants/)
- **Prices/EMI:**
  - The cost page's meta description says: "Single implants from around Rs. 35,000, All-on-4 from Rs. 2.2 lakh."
  - Sections: "Financing Through Bajaj Finserv", "What Is Included in Your Estimate", "Why We Do Not Quote a Single Price Upfront". It promises a "written, itemised estimate before any treatment starts".
  - Source: [Smiline Implant Cost and Financing](https://www.smiline.com/dental-implants/cost-and-financing/)
- **Problem-led landing pages:** Each "Start Here" page is a problem-framed landing page. Example H1: "Missing One Tooth, or Several? You Do Not Have to Live With the Gap", with sections such as "Planned With You, Not Just for You". — [Start Here: Replace Missing Teeth](https://www.smiline.com/start-here/replace-missing-teeth/)
- **Location info:** No Google Maps embed on the homepage; it uses maps.app.goo.gl links. Location cards give metro context, e.g. Hitech City is "about 1.2 km from Hi-Tech City Metro Station". No parking information was found. For emergencies: "call ahead so our team can see you as quickly as possible". — [Smiline home](https://www.smiline.com/)
- **Visual design:**
  - Colour tokens in the header CSS:
    - `--color-first:#102037` (deep navy)
    - `--color-second:#0e7a72` (teal)
    - `--color-third:#053535` (dark teal)
    - `--color-accent:#f26c33` (orange); accent-light `#f9a06c`, accent-pale `#f9ba9f`, accent-ink `#d2541c`
    - `--color-mint:#dae9e9`, `--color-grey-bg:#eef6f4`
  - Font: Figtree (Google Fonts, variable 300–900).
  - Icons: Font Awesome 7 Pro.
  - Built on the Openvio website platform (cdn.openviowebsites.com).
  - Sources: [Smiline header CSS](https://cdn.openviowebsites.com/source/sites/bbdf39a6-046f-48d7-8f51-122dcefb0e6c/css/header.min.css); [Smiline home](https://www.smiline.com/)
- **Language:** English only (`lang="en"`). No language switcher or translate plugin was found. — [Smiline home](https://www.smiline.com/)

#### 2. Dr Mukesh's Dental Solutions, Pune (Kothrud) (https://drmukeshdental.com/)
- **Size/positioning:** A single specialist-led clinic: "Dr. Mukesh Chute MDS (Periodontist & Oral Implantologist)… 5,100+ implants placed with CBCT-guided precision". It claims "4.9 · 200+ Google Reviews", "20 Years of Experience" and "10,000+ Happy Patients". — [Dr Mukesh home](https://drmukeshdental.com/)
- **Nav (exact labels):**
  - Home · About
  - Implants › Dental Implants (All Implants), All-on-4 Implants (Full Arch), Single Tooth Implant, Multiple Tooth Implants, Immediate Loading (Same Day), CBCT 3D Imaging Centre, Free Implant Guide (PDF)
  - Treatments › Smile Design, Invisalign Clear Aligners, Root Canal Treatment, Full Mouth Rehabilitation, Kids Dentistry, Teeth Whitening, Gum Treatment, Dental Bonding, "View all 14 treatments →"
  - Invisalign · Technology · Gallery · Dental Tourism · Blog
  - Phone "+91 74472 86845" and button "Book Consultation"
  - Source: [Dr Mukesh home](https://drmukeshdental.com/)
- **Homepage sections, top to bottom:**
  1. Hero
  2. Trust chips: 5,100+ Implant Cases, 20 Years Experience, Implant Specialist, CBCT Guided Surgery, 3D Precision Planning, "EMI Available Easy Monthly Payments", "Best Dentist · Pune West Health Icons 2022 · Pune Times Mirror"
  3. "Comprehensive Dental Care Tailored for You" (8 treatment cards)
  4. "Advanced Implant Solutions Under One Roof" (6 cards)
  5. "Where Artistry Meets Digital Precision": a technology accordion with CBCT 3D Imaging, Intraoral Scanner, Digital Smile Design, Laser Dentistry, Rotary Endodontics, Dental Microscope, "3D Printer — Formlabs" and "PRP & PRF Centrifuge"
  6. "The Difference You Feel Immediately": Genuinely Painless Treatment / Advanced Digital Technology / Hospital-Grade Sterilization / Transparent Pricing / 20 years of Expertise / Open 6 Days a Week
  7. "Still have questions? We'd love to talk." (Call Us / WhatsApp)
  8. "Patient Stories — Real People, Real Transformations": Google review cards tagged by treatment, "4.9 / 5 Based on 200+ Google Reviews", and a "Leave a Review" link
  9. Lead magnet: "Complete Guide to Dental Implants Pune · 2026 Free · 17 Pages… Used by 1,200+ patients"
  10. Closing CTA: "Ready for a beautiful smile?"
  11. Footer with "Areas We Serve: Kothrud, Bavdhan, Warje, Erandwane, Karve…"
  - Source: [Dr Mukesh home](https://drmukeshdental.com/)
- **Hero:**
  - Dark navy background.
  - Large serif headline (Cormorant Garamond): "Advanced Dental Implants" in cream, then "& CBCT Centre, Pune" in gold italic. Eyebrow: "Periodontist & Oral Implantologist · 20 years". Then a 5-star line "4.9 · 200+ Google Reviews".
  - CTAs: "Book Consultation →" (primary) and "WhatsApp Us".
  - Imagery: a real photo of the doctor holding his Health Icons 2022 award, plus glassy stat cards (20 / 5,100+ / 4.9★ / 10,000+).
  - Source: [Dr Mukesh home](https://drmukeshdental.com/) (observed in browser)
- **Conversion:**
  - Desktop: a floating right-edge stack of WHATSAPP (green), CALL NOW (gold) and BOOK, plus a vertical left-edge tab "FREE IMPLANT GUIDE".
  - Mobile: a sticky bottom bar with three equal buttons, CALL NOW / WHATSAPP / BOOK.
  - Source: [Dr Mukesh home](https://drmukeshdental.com/) (observed in browser)
- **WhatsApp-first booking:**
  - The /book page has no web form. It says: "Choose your treatment below. WhatsApp opens instantly with your request — our team confirms your slot within minutes."
  - Three-step strip: "Tap your treatment → WhatsApp opens pre-filled → We confirm your slot".
  - Treatment tiles include "Dental Implant Consultation" (tagged MOST POPULAR), "All-on-4 / Full Mouth", "CBCT Scan & Implant Assessment", "Root Canal Treatment" and "Smile Design / Cosmetic". Each opens wa.me with a message written for that treatment, e.g. "Hello! I'd like to book a *Dental Implant Consultation* with Dr. M…".
  - Microcopy: "Typically replies within a few minutes".
  - Sources: [Dr Mukesh Book](https://drmukeshdental.com/book) (rendered DOM showed no input fields); [Dr Mukesh Book](https://drmukeshdental.com/book) (observed in browser)
- **Other forms:** The implant page has a "Request a Call Back" form with 2 fields (Full Name, phone placeholder "+91 XXXXX XXXXX"). The free-guide download also asks for name and phone. — [Dr Mukesh Dental Implants](https://drmukeshdental.com/dental-implants)
- **Doctor profile:**
  - Title: "Dr. Mukesh Chute, MDS – Periodontist & Oral Implantologist in Pune".
  - Qualifications: "BDS, followed by an MDS in Periodontics & Oral Implantology from Government Dental College & Hospital…".
  - Sections: "What you can expect", "Areas of clinical expertise", "How treatment is planned", "Qualifications and memberships", FAQ.
  - No dental council registration number was found.
  - Source: [Dr Mukesh About](https://drmukeshdental.com/about)
- **Treatment page (Dental Implants):**
  - Byline: "Treated by Dr. Mukesh Chute, MDS".
  - **"Medically reviewed by Dr. Mukesh P. Chute, MDS · Last reviewed: 30 Sept 2026"**.
  - Prices: "A single dental implant ranges from ₹25,000–₹55,000 (implant + crown); full-arch All-on-4 is ₹3,75,000–₹6,00,000"; "Itemised quote at consultation, with EMI options available".
  - Sections: "The Gold Standard in Tooth Replacement", "From Consultation to Your New Smile", FAQ.
  - Source: [Dr Mukesh Dental Implants](https://drmukeshdental.com/dental-implants)
- **Technology page:** CBCT, intraoral scanner, DSD, laser, rotary endo, microscope, Formlabs 3D printer, PRP/PRF centrifuge, and "hospital-grade B-class autoclave sterilization after every use. Single-use disposables". — [Dr Mukesh Technology](https://drmukeshdental.com/technology)
- **Location/hours:**
  - "Monday – Saturday 10:00 AM – 2:00 PM, 4:00 PM – 8:30 PM, Sunday closed".
  - "Emergency appointments available throughout the day. Call us directly…".
  - Phones: +91 74472 86845, +91 91465 99799, +91 20 2991 0612.
  - No map iframe on the contact page; it uses a "Get Directions" link.
  - Sources: [Dr Mukesh Contact](https://drmukeshdental.com/contact); [Dr Mukesh home](https://drmukeshdental.com/)
- **Visual design:**
  - Built with Next.js and Tailwind.
  - Colours:
    - navy `#0c1623`
    - golds `#8b6000` (most used), `#b88a10`, `#deb020`, `#f0d080`
    - deep brown-gold `#4e3500` / `#6a4800`
    - cream `#f5f0e8` / `#f9f6f1`
    - WhatsApp green `#25d366`
  - Fonts: **Cormorant Garamond** (display serif), **Syne** (labels/caps) and **DM Sans** (body).
  - Feel: a dark, gold, editorial luxury aesthetic.
  - Sources: [Dr Mukesh CSS](https://drmukeshdental.com/_next/static/chunks/091ojnj3po73c.css); [Dr Mukesh home](https://drmukeshdental.com/)
- **Mobile:** In the first 375px viewport, the award photo card and the four stat cards come before the H1, so the headline is not visible above the fold. The sticky 3-button bar is always visible. — [Dr Mukesh home](https://drmukeshdental.com/) (observed in browser at 375px)
- **Structured data:** JSON-LD Dentist/LocalBusiness schema with `inLanguage: en-IN`. English only. — [Dr Mukesh home](https://drmukeshdental.com/)

#### 3. Apurva Dental Care, Kolkata (Kankurgachi) (https://www.apurvadentalcare.com/)
- **Size/positioning:**
  - Single clinic founded in 2006 by Dr. Ruchi Lohia, BDS. The site claims "7 In-house Specialists", "20000 Happy Smiles" and "1,100+ five-star patient reviews".
  - Moved from Salt Lake to a larger space on Maniktala Main Road, Kankurgachi.
  - Sources: [Apurva home](https://www.apurvadentalcare.com/); [T2 Online feature](https://t2online.in/goodlife/fitness-health/kolkata-dental-care--why-apurva-dental-care-is-a-total-game-changer/2007863)
- **Top bar:** The full address ending "…Near Bengal Chemical Metro Station" plus phone/WhatsApp/Instagram/Facebook/YouTube icons, on a maroon background. — [Apurva home](https://www.apurvadentalcare.com/) (observed in browser)
- **Nav (exact labels):**
  - Home · About
  - Treatments: a mega-menu in 5 columns:
    - General & Preventive: Dental Consultation & Check-up, Scaling & Polishing, Fluoride Treatment, Tooth Extractions, Wisdom Tooth Extraction, Digital X-Rays & OPG
    - Cosmetic & Smile Design: Teeth Whitening, Dental Veneers, Smile Designing, Composite Bonding, Gap (Diastema) Closure, **Mock Veneers / Trial Smile**
    - Root Canal & Restorative
    - Implants & Surgery
    - Orthodontics & Kids (incl. TMJ & Bruxism Care)
  - Our Doctors · Patient Resources · Patient Stories · **Clinic Tour** · Contact · Book Appointment
  - Source: [Apurva home](https://www.apurvadentalcare.com/)
- **Homepage sections, top to bottom:**
  1. Hero
  2. A marquee of trust chips: "Near Bengal Chemical metro station · Experienced & Licensed Doctors · Sterilisation-first protocol · National Dental Excellence Award Recipient · Easy to reach · Safe Dental Care for all ages · Multispecialty Dental Clinic · Minimal Waiting Time · 100+ Dental Treatments under one roof"
  3. "What We Treat — Safe Dental Care for All Ages": 12 treatment cards with category tags and "Read Full Guide"; intro "explore by category or jump straight to a concern"
  4. "The Founder": "Built on one dentist's belief that care should feel personal", with a pull-quote from Dr. Lohia
  5. "Meet the specialists behind every smile": 6 doctor cards with role eyebrow, one-line credential, specialty tags and View Profile
  6. "Clinic Tour — A calm, modern space, built around infection control" (embedded YouTube video)
  7. "Why Apurva": 6 reasons, including "Real, documented patient results — Our smile gallery shows actual before-and-after cases treated at this clinic — not stock photography"
  8. "Your dental care journey, in four steps": Book Your Visit → Consultation & Diagnosis → Your Treatment Plan → Smile With Confidence
  9. "What patients say on Google": "Verified Google Review" cards, View All Reviews, then 3 embedded YouTube videos
  10. Pediatric section: "Your Little Ones are in Safe Hands!" (kids' sitting area with games; TV above the kids' chair)
  11. "Our Technology": OPG, Lateral Cephalogram, Portable X-ray, Dental Microscope
  12. "Our Safety Process — How We Keep Your Instruments Clean & Safe", 5 steps: Thorough Cleaning → Ultrasonic Cleaning → Sealed Before Sterilization → Class B Autoclave Sterilization → Protected Storage in UV chambers
  13. "See Our Patient Resources": 3 YouTube videos plus blog cards, e.g. "23.11.2026 · EMERGENCY DENTIST MANIKTALA KOLKATA — Toothache at 2 AM: Temporary Relief and When to Seek Urgent Care"
  14. Footer
  - Sources: [Apurva home](https://www.apurvadentalcare.com/) (rendered text in browser); [Apurva home](https://www.apurvadentalcare.com/) (iframe positions in HTML)
- **Hero:**
  - Blush-cream background. Eyebrow: "✦ KANKURGACHI, KOLKATA · SINCE 2006".
  - Serif headline in maroon: "Premium dental care, *designed* around your smile." ("designed" is in italic).
  - Subtext: "Seven specialists, one calm clinic. From a routine clean to a full smile transformation, Apurva Dental Care blends advanced technology with the kind of unhurried, honest treatment planning every patient deserves."
  - CTAs: "Book Appointment" (solid maroon pill) and "Call +91 90510 25025" (outline pill).
  - Imagery: a real photo of the founder in the clinic beside a dental microscope, in an arch-shaped frame, with floating badge cards ("National Dental Excellence Award Recipient", "Sterilisation-first protocol", "Experienced & Licensed Doctors").
  - Stats: "20 Years of Serving", "7 In-house Specialists".
  - Source: [Apurva home](https://www.apurvadentalcare.com/) (observed in browser)
- **Conversion:**
  - Forms:
    - About and treatment pages: Contact Form 7 with 4 fields (your-name, your-phone, your-subject select, your-email).
    - Contact page: 6 fields (adds date and your-message), H1 "Book your appointment at Apurva Dental Care." / H2 "Request an Appointment".
  - Map: Google Maps embed on the contact page.
  - "Book an Appointment" opens a modal (close "×").
  - WhatsApp: wa.me/919051025025 float.
  - Mobile: a sticky bottom bar with Call / WhatsApp / Book Appointment (maroon).
  - Sources: [Apurva Contact](https://www.apurvadentalcare.com/contact-apurva-dental-care/); [Apurva About](https://www.apurvadentalcare.com/about-apurva-dental-care-kolkata/); [Apurva home](https://www.apurvadentalcare.com/) (observed in browser at 375px)
- **Doctors:**
  - Founder profile: "BDS, graduated 1999; Advanced training in Aesthetic Dentistry, CODS, Manipal…", with Areas of Expertise, Education & Credentials, Treatment Focus, FAQ, and "Other Specialists You May Want to Meet". — [Dr Ruchi Lohia page](https://www.apurvadentalcare.com/dr-ruchi-lohia-dentist-kolkata/)
  - Team cards: e.g. "Dr. Pooja Singh MDS — Gold medallist paediatric specialist", "Dr. Manish Jha — Associate Professor of Orthodontics with 17+ years", "Dr. Vishal Singh — Key Opinion Leader in implantology with 12+ years…". — [Apurva home](https://www.apurvadentalcare.com/)
  - No registration numbers.
- **Virtual tour:** The About page has a "Take the Virtual Tour" button and a YouTube clinic-tour embed. — [Apurva About](https://www.apurvadentalcare.com/about-apurva-dental-care-kolkata/)
- **Treatment page (Dental Implants):**
  - Sections: "What Is Dental Implants?", "Signs You May Need Dental Implants", "What Happens, Step by Step", "Common Questions About Dental Implants".
  - The FAQ includes "How much does a dental implant cost in Kolkata in 2026?". Answer: "roughly range from ₹25,000 to ₹65,000 or more".
  - Other FAQs: "Are dental implants better than dentures for my parents?" and "Can I get same-day dental implants in Kolkata?".
  - Source: [Apurva Dental Implants](https://www.apurvadentalcare.com/dental-implants-kankurgachi-kolkata/)
- **Hours/emergency:**
  - Hours: "Monday – Saturday: 8:45 AM – 7:00 PM, Sunday: 8:45 AM – 2:30 PM, Thursday: Closed".
  - A "Dental Emergency?" note says to call directly.
  - Source: [Apurva Contact](https://www.apurvadentalcare.com/contact-apurva-dental-care/)
- **Visual design:**
  - CSS variables `--maroon:#8b2b4b`, `--maroon-dark:#6b1f3a`, `--maroon-deep:#521730`.
  - Inline palette: blush `#f4e4ea` / `#faf1f4`, warm beige `#f9f0eb`, muted gold `#a3814f` / `#b9986a`, charcoal greys `#262a2a` to `#767c7c`.
  - Fonts: `--font-display: "Fraunces"` (serif) and `--font-body: "Manrope"`.
  - Icons: Font Awesome 6.7.2.
  - Sources: [Apurva aggregated CSS](https://www.apurvadentalcare.com/wp-content/cache/tw_optimize/css/two_front_page_aggregated_5031697833a1b266bf9fe4d7a52cf38e_delay.min.css?date=1796018953); [Apurva home](https://www.apurvadentalcare.com/)
- **Language:** English only (`lang="en"`). No Bengali or Hindi option was found. — [Apurva home](https://www.apurvadentalcare.com/)

#### 4. Rajan Dental, Chennai (Mylapore) (https://rajandental.com/)
- **Size/positioning:**
  - Founded 1962 by "Prof. B.P. Rajan, former President, Dental Council of India".
  - "Zygomatic implant pioneer in India since 2007"; "40,000+ patients treated".
  - Infrastructure: "30+ specialists including prosthodontists and medical anaesthesiologists, and in-house CBCT, laboratory and operating theatre".
  - Sources: [Rajan About](https://rajandental.com/about-us/); [Rajan home](https://rajandental.com/)
- **Top bar:** A scrolling dark ticker: "For enquiries: +91 9789 001 100 • For emergencies: +91 9840 244 864". — [Rajan home](https://rajandental.com/) (observed in browser)
- **Nav (exact labels):** Home · About Us (dropdown) · Specialities · International Patients · Mentorship · Blogs · "Book a Consultation". — [Rajan home](https://rajandental.com/)
- **Homepage sections, top to bottom:**
  1. Hero: eyebrow "60+ Years of Excellence", H1 "Your Best Smile Begins Here", counters "1,45,500 Smiles transformed · 22,000 Implants Placed · 1,500 Zygoma Implants Placed", "Book a Consultation"
  2. **"AI Smile Makeover — Redefine your Future Smile"**: "Experience how our AI visualizes a naturally perfect smile while preserving your real facial identity", button "See Your New Smile" (links to app.rajandental.com)
  3. Testimonials: "Exceptional Care with Unmatched Expertise". Named stories with country, e.g. "Joyce's Story — United States", "Valerine's Transformation — United States", "R.Sampath's Journey — India", "Renee's Transformation — Australia"
  4. "Comprehensive Dental Care Solutions": 10 specialities with Explore links
  5. **"Sterilization Is Not a Feature. It's a Standard."**: Single-Use Instruments / UV Water Purification / Surface Disinfection ("EPA-approved disinfectants") / HEPA Air Filtration ("Operating rooms…") / PPE Protocols
  6. "India's Premier Dental Clinic for full mouth implant treatment": claims "the record for providing the world's youngest patient (with PL Syndrome) with zygomatic implants"
  7. Before/after image pairs (Before01–Before10 / After01–After10)
  8. "Dentistry for Everyone Across the World": an interactive globe ("Globe not available on mobile. View on desktop/tablet.") and a "5-step" international patient journey
  9. FAQ ("COMMON INQUIRIES")
  10. Closing CTA: "Your smile is worth protecting. Schedule your visit today."
  - Source: [Rajan home](https://rajandental.com/)
- **Hero imagery:** A full-bleed, warm-lit close-up portrait of a smiling young woman. It reads as a model or stock shot, not a doctor or the clinic. At 375px the first viewport is entirely this image, and the counter shows a placeholder "1,234+" while it animates. — [Rajan home](https://rajandental.com/) (observed in browser at 800px and 375px)
- **Conversion:**
  - "Book a Consultation" buttons throughout.
  - The contact page embeds its form via an iframe from contact.rajandental.com; the fields could not be captured.
  - An orange chat bubble sits bottom-right.
  - The International page lists "Online Chat Available on our website", email and a WhatsApp number. Pre-travel video consultations are offered.
  - No sticky mobile CTA bar was observed.
  - Sources: [Rajan Contact](https://rajandental.com/contact-us/); [Rajan International Patients](https://rajandental.com/international-patients/); [Rajan home](https://rajandental.com/) (observed in browser)
- **Specialities page:**
  - Organised into 10 departments with item counts: Anaesthesiology and sleep dentistry 02, Conservative Dentistry and Endodontics 06, Implantology 06, LASER Dentistry 01, Oral and Maxillofacial Surgery 05, Oral Medicine and Radiology 03, Orthodontics and Dentofacial Orthopaedics 03, Pedodontics and Preventive Dentistry 01, Periodontology 02, Prosthodontics Crown and Bridge 04.
  - Treatments can be filtered (All / Advanced Implant therapy and Full arch rehabilitation…).
  - Items include ZyRAX (in-house protocol), Zygoma Implant, Intravenous Sedation, General Anesthesia, and "TMJ problems and Sleep apnoea management (Snoring Dentistry)".
  - No prices shown.
  - Source: [Rajan Specialities](https://rajandental.com/specialities/)
- **Doctors:** A list of 28 doctors with specialty labels (e.g. "Dr. Gunaseelan Rajan — Maxillofacial Surgeon & Implantologist", "Dr. Kavitha Iyer — Orthodontics", and several anaesthesiologists), each with "Read more". Degrees are not shown on the listing. — [Rajan Staff](https://rajandental.com/staff/)
- **International patients:** "Welcoming Smiles From Around the World", "Your Smile Journey With Us" (step 1: Initial Contact, "Our doctors review your case and provide an estimate before you travel"), "Advanced Dentistry in a City of Heritage and Coastline", "Places Around Chennai". — [Rajan International Patients](https://rajandental.com/international-patients/)
- **Location:** "121/46, Dr Radhakrishnan Salai, Opposite to Citi Centre Mall, Mylapore". The contact page has an "Open in Google" button. — [Rajan Contact](https://rajandental.com/contact-us/); [Rajan home](https://rajandental.com/)
- **Visual design:**
  - Built on WordPress with the Divi theme (ETmodules icon font).
  - Colours:
    - `--gcid-primary-color:#ea541f` (orange)
    - `--gcid-secondary-color:#f8f1ec` (cream)
    - `--zr-accent:#E0552B`
    - `--zr-title:#1A1A1A`, `--zr-text:#7C7C7C`, `--zr-line:#D8D8D8`
  - Font: Montserrat.
  - Logo: an orange fan/lotus-like mark.
  - Sources: [Rajan CSS](https://rajandental.com/wp-content/litespeed/css/6640a00c487566ee4f3414e70a0f0833.css?ver=abdb8); [Rajan home](https://rajandental.com/)
- **Language:** English only (`lang="en-US"`). — [Rajan home](https://rajandental.com/)

#### 5. Credence Dental, Bengaluru (RR Nagar) (https://credencedental.com/)
- **Size/positioning:**
  - "A Specialist-Led Dental Clinic in RR Nagar, Bengaluru". Copy says root canals go to an endodontist, gums to a periodontist, implants to a prosthodontist/implantologist, and so on. "Nine dentists work across these specialties".
  - Stats: "9+ Expert Dentists, 30+ Dental Services, 3+ National Awards, 15+ Years of Experience".
  - Google widget: "Credence Dental 4.9 Based on 504 reviews".
  - Source: [Credence home](https://credencedental.com/)
- **Nav (exact labels, in DOM order):**
  - Home
  - About Us › About Dr. Pavan T.P, Our Team, Gallery
  - Clinical Services › Cosmetic Dentistry, Pit and fissure sealants, Pediatric Dentistry, Dental Implants, General Dentistry Treatments, Preventive Dentistry Treatments, Gum Care and Periodontics, Root Canal Treatment and Endodontics, Dentures, Crowns and Bridges, Wisdom Tooth Management and Oral Surgery, Dental Braces, Clear Aligners, Orthodontist, Dental Veneers, Teeth Whitening
  - Patient Resources › Patient Registration, Aftercare (Root Canal Treatment, Tooth Extractions, Pulpectomy, Space Maintainers, Invisalign, Braces), Price List, Happy Patients, Smile Transformations, **COVID Precautions (COVID Protection @Credence, 6 Point Safety Check)**, FAQ's, Blogs, Mini Molar
  - Contact Us · Appointment
  - Source: [Credence home](https://credencedental.com/)
- **Homepage sections, top to bottom:**
  1. Revolution Slider hero
  2. "Give Us a Call" (2 numbers) and "We are certified, well renowned dental professionals in Bangalore", plus Opening Hours
  3. "Who we are — A Specialist-Led Dental Clinic in RR Nagar, Bengaluru"
  4. "OUR SERVICES — The milestone in excellent health care." (10 cards, each titled "… in RR Nagar")
  5. Stats counters
  6. "SIMPLE PROCESS — How Credence help You maintain Strong and Healthy Teeth": Registration & Screening / Consultation & Counselling / Treatment / After-Care
  7. "What Dental Problem Bought You Here?" (problem tiles; the typo is on the live site)
  8. Certified Dentists / Innovative Technology / Experienced Professionals
  9. Testimonials (Google reviews widget with reviewer photos and owner replies)
  10. Why Choose Us?
  11. Our Dental Services
  12. "What Should You Look for In the Best Dental Clinic in RR Nagar?"
  13. Awards
  14. Visit Our Clinic
  15. Schedule Your Visit
  16. "Our Blog — Read Our Latest Articles" (3 posts, e.g. "Invisalign vs. Braces…" dated 16 Oct 2026)
  17. Footer: About US / Opening Hours / Quick Navigation / Press & Media Recognitions / Services / Appointment Form
  - Source: [Credence home](https://credencedental.com/)
- **H1:** The H1 is keyword-stuffed: "Credence Dental - Credence Dental Bangalore | Braces Specialist | Kids Dentist | orthodontists | endodontics | periodontics | Preventive Den…". — [Credence home](https://credencedental.com/)
- **Hero:** At both 800px and 375px the slider still showed a grey loading placeholder 3–5 seconds after load, so the hero headline and CTA could not be captured. — [Credence home](https://credencedental.com/) (observed in browser)
- **Conversion:**
  - Forms: LeadConnector (GoHighLevel) iframes, used for the footer "Appointment Form", a modal, and the contact page.
  - The WP Booking Calendar plugin CSS is loaded, but no slot UI was confirmed.
  - Desktop: right-edge sticky tabs "Appointment" and "Request a Call Back" (lime).
  - Mobile: a sticky bottom bar "CALL NOW | Book Appointment" (lime).
  - Joinchat WhatsApp widget ("Hello 👋 Can we help you? Open chat").
  - A scroll-triggered popup ("PopupOnScroll" in source).
  - Click-to-call to +91 91411 60212 / +91 93802 84212.
  - Sources: [Credence home](https://credencedental.com/) (HTML and observed in browser); [Credence Contact](https://credencedental.com/contact-us/)
- **Prices (uncommon):**
  - A full itemised "Price List" table with "Treatment / Price in INR" and roughly 66+ numbered rows.
  - Examples:
    - "Consultation including Intra Oral Scan and Intra oral X-rays 500"
    - "Root Canal Treatment (RCT) 6000"
    - "Teeth whitening 12,000 to 25000"
    - "Metal self-ligating Braces (without retainers) 60,000-65,000"
    - "Invisalign (Without retainers) 99,999"
    - "Implant - Dentium or Equivalent (without crowns/Bridges) 35000"
  - The implant page mentions "transparent pricing and EMI options".
  - Sources: [Credence Price](https://credencedental.com/price/); [Credence Dental Implants](https://credencedental.com/service/dental-implants/)
- **Team page:** Specialists by role, e.g. "Prosthodontist and Implantologist Dr Pavan TP", "Maxillofacial Surgeon Dr. Kishan Panicker", "Orthodontics and Dentofacial Orthopaedics Dr. Suhas A S", "Pedodontist Dr Rashmi", plus Senior Residents. No degrees or registration numbers. — [Credence Our Team](https://credencedental.com/our-team/)
- **Treatment page (Implants):** Shallower than the others. Sections: "Implants vs. Bridges vs. Dentures", "Book Your Consultation Today", and a FAQ ("What is the cost of dental implants in Bangalore? The cost varies…"). — [Credence Dental Implants](https://credencedental.com/service/dental-implants/)
- **Location:**
  - Address: "No 1132, 1st Floor, Jawaharlal N[ehru Road]…, BEML Layout 3rd Stg, RR Nagar".
  - Map embed on the contact page.
  - Hours: "Mon – Sat: 10:00am – 8:00pm, Sunday: Closed".
  - Emergency: "book an emergency dental visit in RR Nagar".
  - Email: a personal mailto "pavantalanki@yahoo.co.in" alongside contact@credencedental.com.
  - Sources: [Credence home](https://credencedental.com/); [Credence Contact](https://credencedental.com/contact-us/)
- **Footer link:** The LinkedIn link points to an admin URL: linkedin.com/company/107490139/admin/dashboard/. — [Credence home](https://credencedental.com/)
- **Visual design:**
  - Built on ThemeForest's "Dentiq" theme with WPBakery, plus the twenty20 before/after slider and widget-google-reviews plugins.
  - Colours: lime `#b0cb1f` (dominant, 40 uses in theme CSS), navy `#130947`, greens `#578e16` / `#7bb932`, dark `#09162a`, text `#4a4a4a`, light `#f1f6fb`.
  - Font: Mulish/Muli (Roboto secondary).
  - Sources: [Credence theme CSS](https://credencedental.com/wp-content/cache/background-css/1/credencedental.com/wp-content/thsn-dentiq-css/theme-style.min.css?ver=533576&wpr_t=1796009819); [Credence home](https://credencedental.com/)
- **Language:** English only. — [Credence home](https://credencedental.com/)

#### Cross-site checks
- **Registration numbers:** None of the 5 sites showed a State Dental Council or DCI registration number for any doctor. A grep for "Reg. No / Registration No / Dental Council / KSDC / TSDC / MSDC / WBDC" found only Rajan's founder biography ("former President, Dental Council of India"). — [Rajan About](https://rajandental.com/about-us/); [Smiline home](https://www.smiline.com/); [Dr Mukesh About](https://drmukeshdental.com/about); [Apurva Dr Ruchi Lohia](https://www.apurvadentalcare.com/dr-ruchi-lohia-dentist-kolkata/); [Credence Our Team](https://credencedental.com/our-team/)
- **NABH/ISO:** No NABH or ISO accreditation claim appeared on any of the 5 homepages or the inner pages fetched. — same pages as above
- **Languages:** None offers a regional language (Kannada/Telugu/Tamil/Marathi/Bengali/Hindi). All declare English only and load no translate plugin. — [Smiline](https://www.smiline.com/); [Dr Mukesh](https://drmukeshdental.com/); [Rajan](https://rajandental.com/); [Apurva](https://www.apurvadentalcare.com/); [Credence](https://credencedental.com/)
- **Parking:** None of the sites mentions parking. Two give metro proximity instead: Apurva ("Near Bengal Chemical Metro Station") and Smiline ("about 1.2 km from Hi-Tech City Metro Station"). — [Apurva home](https://www.apurvadentalcare.com/); [Smiline home](https://www.smiline.com/)

### Inferences

These are scores and judgments from the evidence above, not facts from the sites.

**Scores (out of 10: credibility / ease of use / modern visual design)**

| Clinic | Medical credibility | Ease of use | Modern visual design | Overall feel |
|---|---|---|---|---|
| Smiline (Hyderabad) | 8 | 9 | 8 | Clinical-modern: navy/teal and orange, real clinic, plain-language problem routing |
| Dr Mukesh's (Pune) | 8 | 8 | 9 | Luxury/editorial: dark navy and gold serif; reads like a premium implant boutique |
| Apurva (Kolkata) | 8 | 8 | 9 | Warm boutique-medical: maroon/blush with Fraunces serif, founder-led, very process-transparent |
| Rajan Dental (Chennai) | 9 | 6 | 7 | Prestige institute: lifestyle hero; heavy credibility content underneath |
| Credence (Bengaluru) | 7 | 6 | 5 | Template-WordPress / salesy-local-SEO, but unusually price-transparent |

**Worth copying, by site**
- **Smiline:**
  - "Start Here" problem-first menu and homepage tiles ("no dental terms required").
  - A dedicated cost-and-financing page that explains *why* there is no single price, with a written itemised estimate.
  - Every page ends in a FAQ.
  - Booking form with Country and Time Zone fields, useful for NRI patients.
  - Shared records across locations, stated as a selling point.
  - Accessibility widget.
- **Dr Mukesh's:**
  - WhatsApp booking with treatment-specific pre-filled messages. This is very Indian-market-appropriate and has almost no friction.
  - "Medically reviewed by … Last reviewed" stamp.
  - Price ranges on treatment pages.
  - Technology accordion with named equipment (e.g. "3D Printer — Formlabs").
  - A 17-page PDF lead magnet.
  - 3-button sticky mobile bar.
  - "Areas We Serve" list for local SEO.
- **Apurva:**
  - "Clinic Tour" as a top-level nav item plus a video tour.
  - A numbered 5-step sterilisation process (UV storage chambers is a concrete detail).
  - Founder quote, and specialists shown with specialty tags.
  - Kids' environment details.
  - A FAQ written for adult children deciding for their parents.
  - An explicit "not stock photography" promise.
  - Treatment taxonomy that includes "Mock Veneers / Trial Smile".
- **Rajan:**
  - A separate emergency phone line in the always-visible ticker.
  - AI smile preview tool.
  - Sterilisation list with concrete engineering controls (UV water lines, HEPA in ORs).
  - International-patient journey and pre-travel video consults.
  - Big outcome counters (implants placed, zygoma cases).
- **Credence:**
  - A full public price list, including a ₹500 consultation that bundles an intraoral scan and X-rays.
  - Aftercare pages per procedure.
  - Online "Patient Registration".
  - A visible 4-step process.

**Weaknesses and anti-patterns, by site**
- **Smiline:**
  - The team page lists most dentists by first name only, without photos or degrees, which weakens the "specialists" claim.
  - Typewriter and video hero motion.
  - No map embed.
- **Dr Mukesh's:**
  - On mobile the H1 is pushed below the fold by the award photo and stat cards.
  - No web booking form: you either have WhatsApp or you call.
  - No map embed.
  - The dark gold look is less "clinical".
  - Unverifiable totals ("10,000+ happy patients").
- **Apurva:**
  - A very long homepage with 7 YouTube embeds (lazy-loaded, but still heavy).
  - Some team cards lack degrees.
  - Typos on one card ("Certfied", "Persuing").
  - Unusual Thursday closure that has to be stated everywhere.
- **Rajan:**
  - The hero is a model portrait with no headline or CTA visible on mobile.
  - No sticky mobile CTA and no WhatsApp float.
  - "Mentorship" in the patient nav.
  - The globe feature is desktop-only.
  - The PPE Protocols card repeats the Single-Use Instruments copy.
  - Second H1 used for the FAQ.
  - Doctor list has no degrees.
- **Credence:**
  - COVID pages still in the nav in late 2026.
  - Keyword-stuffed H1; "Bought" typo.
  - Slow-loading slider hero.
  - Personal Yahoo email address.
  - LinkedIn link pointing to an admin dashboard.
  - Scroll popup.
  - Third-party GoHighLevel form iframes.
  - Lime-and-navy ThemeForest look.

**Common patterns**
- Three of five show explicit implant price ranges. Smiline: from ~Rs 35,000 single, Rs 2.2 lakh All-on-4. Dr Mukesh's: ₹25k–55k single, ₹3.75–6L All-on-4. Apurva: ₹25k–65k. Credence goes furthest with a line-item list. Only Rajan, the most premium positioning, shows no prices at all.
- EMI is mentioned by three: Smiline (Bajaj Finserv named), Dr Mukesh's and Credence.

### Gaps
- **Google ratings unverified:** Ratings and review counts are what each site claims: Smiline 4.9/8,000+; Dr Mukesh's 4.9/200+; Credence 4.9/504; Apurva "1,100+ five-star". I could not check them against live Google Maps listings, which were not fetched.
- **Credence hero:** The Revolution Slider never rendered during capture, so the headline text, CTA wording and imagery type are unknown.
- **Rajan forms and chat:** The contact form fields could not be read because the form is embedded from contact.rajandental.com. The chat bubble vendor was not identified.
- **Rajan hero video:** Whether Rajan's homepage "Story"/"Transformation" testimonials are videos or text was not confirmed; they appear as text in the HTML.
- **Apurva videos:** Whether Apurva's 3 post-review YouTube embeds are patient testimonials was not confirmed from the video content. Placement right after the Google reviews suggests they are.
- **Credence slot picker:** Whether Credence's Appointment page has a working slot calendar (WP Booking Calendar CSS is loaded) was not tested. No form was submitted on any site.
- **Bengaluru coverage:** Only one clinic was assessed, and it is the weakest design. A stronger independent Bengaluru site may exist; no other polished candidate surfaced in the searches run.

---

## Which of these feels the most "modern but medical", and what specifically creates that feel?

### Takeaway
**Smiline (Hyderabad)** is the clearest "modern but medical" site. **Apurva (Kolkata)** is a close second that reads as "modern, warm, boutique-medical". Dr Mukesh's (Pune) is the most *premium-looking* but tips into luxury-boutique rather than clinical. Rajan has the deepest medical substance but a lifestyle-ad hero.

### Cited Findings
- **Smiline palette:** A clinical palette of deep navy `#102037`, teal `#0e7a72` / dark teal `#053535`, pale mint/grey-teal backgrounds `#dae9e9` / `#eef6f4`, and a single warm accent, orange `#f26c33`, used for CTAs and the italic highlight word. Clean sans: Figtree. — [Smiline header CSS](https://cdn.openviowebsites.com/source/sites/bbdf39a6-046f-48d7-8f51-122dcefb0e6c/css/header.min.css); [Smiline home](https://www.smiline.com/)
- **Smiline photography:** All real: lobby, team, 3 hospital exteriors/interiors, scan consultation, microscope and procedure shots. — [Smiline home](https://www.smiline.com/)
- **Smiline plain-language routing:** "Tell us what's going on. We'll point you to the right care, no dental terms required." Six patient-language entry points sit alongside a full specialty taxonomy. — [Smiline home](https://www.smiline.com/)
- **Smiline clinical proof in patient language:** A "Class B autoclaves and a multi-step sterilisation process" safety page, a 6-stage implant timeline, and 17 implant FAQs including "What happens if an implant doesn't integrate?". — [Smiline Patient Safety](https://www.smiline.com/patient-safety/); [Smiline Dental Implants](https://www.smiline.com/dental-implants/)
- **Smiline honest pricing stance:** "Why We Do Not Quote a Single Price Upfront", with "starting ranges" and "Financing Through Bajaj Finserv". — [Smiline Implant Cost and Financing](https://www.smiline.com/dental-implants/cost-and-financing/)
- **Apurva:** Pairs an editorial serif (Fraunces) and maroon `#8b2b4b` on blush with medical substance:
  - a real founder photo beside a dental microscope
  - a "Sterilisation-first protocol" badge
  - a 5-step instrument process ending in "Class B Autoclave Sterilization" and "UV chambers"
  - named diagnostics (OPG, lateral ceph, portable X-ray, microscope)
  - specialist cards
  - Sources: [Apurva home](https://www.apurvadentalcare.com/); [Apurva CSS](https://www.apurvadentalcare.com/wp-content/cache/tw_optimize/css/two_front_page_aggregated_5031697833a1b266bf9fe4d7a52cf38e_delay.min.css?date=1796018953)
- **Dr Mukesh's:** Navy `#0c1623` with gold `#8b6000` / `#deb020`, Cormorant Garamond serif and Syne caps. Medical signals include MDS credentials, "CBCT-guided", a named equipment list and a "Medically reviewed … Last reviewed: 30 Sept 2026" stamp. — [Dr Mukesh CSS](https://drmukeshdental.com/_next/static/chunks/091ojnj3po73c.css); [Dr Mukesh Dental Implants](https://drmukeshdental.com/dental-implants)
- **Rajan:** The hero is a warm close-up portrait of a smiling woman with no clinical context. The medical depth (operating theatre, anaesthesiologists, HEPA, zygoma record) sits further down the page. — [Rajan home](https://rajandental.com/)

### Inferences
- What creates "modern but medical" in this set:
  1. **A cool clinical base colour** (navy or teal) plus **one warm accent** used only for action.
  2. **Real clinic and doctor photography** instead of model smiles.
  3. **Plain-language, problem-first navigation** next to a proper specialty taxonomy.
  4. **Procedural transparency**: sterilisation steps, a treatment timeline, cost logic and FAQs, written calmly rather than as promises.
  5. **Restrained type**: one modern sans (Figtree/Manrope), or a serif used sparingly for headlines only (Apurva).
- Serif-heavy dark/gold design (Dr Mukesh's) signals "premium/luxury" more than "medical".
- Lifestyle model heroes (Rajan) signal "cosmetic/aesthetic" more than "clinical".
- Lime-green ThemeForest styling (Credence) signals "generic/salesy".
- The best synthesis for a new clinic: Smiline's palette logic and information architecture, Apurva's warmth and founder-led photography, and Dr Mukesh's medical-review stamp and sticky 3-button bar.

### Gaps
- "Feel" is a qualitative judgment from screenshots and CSS. No user testing or analytics data (bounce rate, conversion) was available for any site.

---

## What uncommon but genuinely useful features do any of them have?

### Takeaway
The standouts are WhatsApp booking with pre-filled, treatment-specific messages (Dr Mukesh's) and problem-first "Start Here" routing (Smiline). Others worth taking: a transparent "why we don't quote one price" cost page with a named EMI partner (Smiline), a full public price list (Credence), and "medically reviewed / last reviewed" stamps (Dr Mukesh's). Also: a separate emergency phone line in a sticky ticker and an AI smile-preview tool (Rajan), and a top-level "Clinic Tour" plus a numbered sterilisation process (Apurva). NRI-friendly booking fields (country and time zone) appear only on Smiline.

### Cited Findings
- **WhatsApp booking by treatment (Dr Mukesh's):** Tiles open WhatsApp pre-filled, e.g. "Hello! I'd like to book a *Dental Implant Consultation* with Dr. M…" or "…interested in *All-on-4 / Full Mouth Implants*…". A 3-step explainer sits above them, with "Typically replies within a few minutes". — [Dr Mukesh Book](https://drmukeshdental.com/book)
- **Medical review stamp (Dr Mukesh's):** "Medically reviewed by Dr. Mukesh P. Chute, MDS · Last reviewed: 30 Sept 2026" on the implant page. — [Dr Mukesh Dental Implants](https://drmukeshdental.com/dental-implants)
- **Lead-magnet PDF (Dr Mukesh's):** "Complete Guide to Dental Implants Pune · 2026 Free · 17 Pages… ✓ Implant types & costs in Pune ✓ All-on-4 vs traditional implants ✓ CBCT 3D-guided surgery explained ✓ EMI & insurance options… Used by 1,200+ patients". — [Dr Mukesh home](https://drmukeshdental.com/)
- **Problem-first "Start Here" (Smiline):** Six landing pages including "I'm in Pain or Have a Problem" and "My Child Needs Dental Care". — [Smiline home](https://www.smiline.com/); [Start Here: Replace Missing Teeth](https://www.smiline.com/start-here/replace-missing-teeth/)
- **NRI/international booking fields (Smiline):** "Your Country" and "Your Time Zone" selects next to "Choose Your Center", "Appointment Date" and "Preferred Time". — [Smiline Book Appointment](https://www.smiline.com/book-appointment/)
- **Cost explainer (Smiline):** "What Determines the Cost of Your Implants", "Typical Starting Ranges", "What Is Included in Your Estimate", "Why We Do Not Quote a Single Price Upfront", "Planning Treatment Around Your Budget". — [Smiline Implant Cost and Financing](https://www.smiline.com/dental-implants/cost-and-financing/)
- **Shared records across sites (Smiline):** A homepage FAQ, "Can one hospital see my records if I usually visit another?", and copy saying "your records and imaging are accessible wherever you visit". — [Smiline home](https://www.smiline.com/)
- **Accessibility overlay (Smiline):** UserWay widget loaded, with an accessibility icon in the mobile top bar. — [Smiline home](https://www.smiline.com/)
- **AI smile preview (Rajan):** "AI Smile Makeover… visualizes a naturally perfect smile while preserving your real facial identity", button "See Your New Smile", linking to app.rajandental.com. — [Rajan home](https://rajandental.com/)
- **Emergency line always visible (Rajan):** The ticker repeats "For emergencies: +91 9840 244 864". — [Rajan home](https://rajandental.com/)
- **International patient journey (Rajan):** A 5-step journey, "Our doctors review your case and provide an estimate before you travel", plus "Places Around Chennai". — [Rajan International Patients](https://rajandental.com/international-patients/)
- **Clinic tour (Apurva):** A top-level "Clinic Tour" nav item and "Take the Virtual Tour" with an embedded video. — [Apurva home](https://www.apurvadentalcare.com/); [Apurva About](https://www.apurvadentalcare.com/about-apurva-dental-care-kolkata/)
- **Numbered sterilisation process (Apurva):** "01 Thorough Cleaning … 05 Protected Storage — instruments are stored in UV chambers". — [Apurva home](https://www.apurvadentalcare.com/)
- **Caregiver FAQ (Apurva):** "Are dental implants better than dentures for my parents?" — [Apurva Dental Implants](https://www.apurvadentalcare.com/dental-implants-kankurgachi-kolkata/)
- **Trial-smile treatment (Apurva):** "Mock Veneers / Trial Smile" as a standalone treatment page. — [Apurva home](https://www.apurvadentalcare.com/)
- **Public price list (Credence):** About 66+ itemised rows, from "Consultation including Intra Oral Scan and Intra oral X-rays 500" to "Invisalign (Without retainers) 99,999". — [Credence Price](https://credencedental.com/price/)
- **Per-procedure aftercare pages (Credence):** Aftercare › Root Canal Treatment, Tooth Extractions, Pulpectomy, Space Maintainers, Invisalign, Braces. — [Credence home](https://credencedental.com/)
- **Treatment-tagged reviews (Dr Mukesh's):** Review cards labelled by treatment ("Dental Implants · Google review", "General Dentistry · Google review") plus a "Leave a Review" link to the Google review URL. — [Dr Mukesh home](https://drmukeshdental.com/)

### Inferences
- **Highest-value features to copy for an Indian clinic site:**
  1. WhatsApp booking with pre-filled messages per treatment, alongside a 2–4 field web form for people who won't use WhatsApp.
  2. Problem-first entry tiles.
  3. Price *ranges* plus the "why it varies" explainer, with a named EMI partner.
  4. A "medically reviewed by [MDS], last reviewed [date]" stamp on every treatment page.
  5. A numbered sterilisation process with a clinic video tour.
  6. A separate emergency number in a persistent bar.
  7. Country and time-zone fields for NRI patients.
- **Gaps across the whole set a new site could own:**
  - dental council registration numbers on doctor profiles
  - regional-language versions
  - real-time online slot booking
  - parking/accessibility details
  - Google rating pulled live rather than stated as a static number

### Gaps
- Not tested end to end: whether Rajan's AI smile tool works (photo upload and output quality), and whether any WhatsApp flow actually replies "within minutes". Doing either would mean uploading data or messaging the clinic.
- No site exposed real-time slot availability. None was confirmed to have a chatbot beyond basic chat/WhatsApp launchers. Rajan's chat vendor is unknown.
