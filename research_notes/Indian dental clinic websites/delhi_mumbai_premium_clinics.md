# Premium independent dental clinic websites: Delhi NCR and Mumbai (as live 30 Nov 2026)

Method note: I found candidates through web searches, then downloaded each site's live HTML and CSS with curl on 30 Nov 2026 (homepage plus 2–5 inner pages: treatment, doctor/about, contact/booking, fees, international). I parsed the files for navigation, headings, CTAs, form fields, scripts, hex codes and font declarations. I could not take visual screenshots because the built-in browser's site approval was denied after the first site. So any statement about imagery (real photo vs stock) comes from image filenames and alt text, and statements about "feel" come from CSS, copy and structure, not rendered pixels. Every Google rating or review count below is what the clinic says on its own site. I did not check them against Google Maps.

Final 5: **Nanda Dental** (Gurugram + South Delhi), **Smile Oracles** (Greater Kailash II, Delhi), **Dazzle Dental** (Bandra West + Kemps Corner, Mumbai), **Blanco Aesthetics** (Khar West, Mumbai), **The White Tusk** (Bandra West, Mumbai). Six further sites were screened and are noted at the end of Q0.

---

## Q0. Site-by-site teardown: what do 5 well-regarded independent Delhi NCR / Mumbai clinic websites actually contain?

### Takeaway
The best independent sites are built around named specialists: MDS credentials, a "treated by specialists, not generalists" message, and booking with a specific doctor. They add real clinic photography, WhatsApp-first conversion and an international/NRI section. The strongest two (Nanda, Dazzle) go further and **publish prices**, which is the sharpest contrast with SEO-template clinic sites. Booking is overwhelmingly a short call-back or WhatsApp form (2–5 fields). Only Dazzle has a true online slot picker (an embedded Calendly).

### Cited Findings

#### 1. Nanda Dental: https://www.nandadental.com/ (Gurugram + Delhi; small group of 2 clinics)
- **Size/positioning:** Two clinics, Golf Course Road (DLF Phase 1, Gurgaon) and Defence Colony (South Delhi). Meta description: "Specialist clinic on Golf Course Road, Gurgaon and Defence Colony, Delhi since 2012: Diamond Invisalign Provider, veneers, smile makeovers and dental implants." Claims "13+ Specialist Doctors", "100K+ Patients", "23+ Countries". Title tag: "Nanda Dental | Invisalign, Veneers & Implants, Gurgaon & Delhi" — [Nanda Dental home](https://www.nandadental.com/)
- **Platform:** WordPress + Elementor (generator tag), with a custom-coded homepage (class prefixes `hp-` / `nd-`) — [Nanda home](https://www.nandadental.com/)
- **Top utility bar:** "📞 +91 9821958877" and "✉ info@nandadental.com", using emoji as icons — [Nanda home](https://www.nandadental.com/)
- **Top navigation (exact):** About Us ▾ (About the Clinic, Dr. Prashant Nanda, Dr. Smriti Nanda, Dr. Aastha Sood Agnihotri, Patient Reviews) | Treatments ▾ (Invisalign, Dental Implants, Smile Makeovers, Veneers, Braces, Kids Dentistry, Teeth Whitening, Full-Mouth Rehabilitation, All Treatments) | Our Clinics ▾ (Golf Course Road, Gurgaon; Defence Colony, Delhi; Contact & directions) | International Patients ▾ (Overview, Patients from Bhutan, Japanese & Korean Patients, USA, UK & Europe) | Blog. Header CTAs: "📲 Book a Consultation" and "📞 Call: +91 98219 58877" — [Nanda home](https://www.nandadental.com/)
- **Hero:** Eyebrow "Diamond Invisalign Provider". Headline "Specialist dentists in South Delhi and Gurgaon". CTAs "Book a Consultation" and "Get a Treatment Plan". Supporting line: "Invisalign planned by Dr. Smriti Nanda, orthodontist. Veneers, smile makeovers and implants by Dr. Prashant Nanda, implantologist." Secondary CTAs "WhatsApp us" and "Get a treatment plan". Trust strip: "2500+ 5-star reviews · 14+ years · Golf Course Road · Defence Colony". The image is a real clinic photo (alt "Reception and lounge at Nanda Dental Clinic, Golf Course Road, Gurgaon", caption "Our clinic on Golf Course Road, Gurgaon") — [Nanda home](https://www.nandadental.com/)
- **Homepage sections, top to bottom:**
  1. Hero
  2. Celebrity-patient carousel: Deepinder Goyal (Zomato), Esha Gupta, Nafisa Ali, Aman Gupta (boAt), Rajiv Makhni, Mohammad Kaif, the Bhutan ambassador, influencers
  3. Specialist intro plus Invisalign block with stats (100K+ patients / 23+ countries / 14+ years / 13+ specialist doctors)
  4. Lead form "Start with a specialist opinion"
  5. "The Doctors — Treated by specialists, not generalists"
  6. "Our Invisalign Results" before/after slider (about 15 cases)
  7. "Our Testimonials — Real patients, real results" (video testimonials)
  8. "Our Clients" patient photo wall
  9. "Awards & recognition"
  10. "What We Treat — Four treatments. A specialist for each" (01–04)
  11. "The Appointment Itself — Built for the people who don't like the dentist"
  12. "International Patients — Patients fly in from 23 countries" (flag row)
  13. Review aggregates
  14. "Our Clinics — Two clinics, the same specialists"
  15. FAQ "Answers before you book"
  16. Final CTA "Find out what's actually possible for your teeth"
  17. Footer

  — [Nanda home](https://www.nandadental.com/)
- **Lead form (3 visible fields):** "Name *", "WhatsApp Number *" (country-code dropdown: +91, +1, +44, +971, +65, +61, +49, +33, +81, +82) and "What are you considering?" (Invisalign / Braces / Smile Makeover / Veneers / Dental Implants / Kids Dentistry / Other). Button "Get My Treatment Plan →". Microcopy:
  - "We reply on WhatsApp within a few hours."
  - "a specialist will send back a treatment plan, not a price list."
  - "We charge a consultation fee, which is adjusted against any treatment you go ahead with."
  - "No obligation. Just a specialist response."

  There is no slot picker — [Nanda home](https://www.nandadental.com/)
- **Persistent floating action buttons** (`nd-fab`): WhatsApp (prefilled "Hi, I'd like to book a consultation at Nanda Dental."), Call (tel:+919821958877) and Enquire (jumps to #hp-form). No third-party chatbot script was found — [Nanda home](https://www.nandadental.com/)
- **Doctor credentials:**
  - Dr. Smriti Nanda: "BDS, MDS (Orthodontics), MAACD (USA), FRSH (UK)", "★ Diamond Invisalign Provider", "14+ years of specialist experience".
  - Dr. Prashant Nanda: "BDS, MDS (Periodontics & Oral Implantology), FICOI (USA), FRSH (UK)".
  - Each card has "Book an Appointment" and "Full profile →".
  - No dental-council registration numbers appear on the homepage.

  — [Nanda home](https://www.nandadental.com/)
- **Awards:** "Recognised by Align Technology" (photo with Invisalign award) and "Famdent Excellence in Dentistry Award · 2014". No NABH or ISO claims — [Nanda home](https://www.nandadental.com/)
- **Reviews:** A self-built ratings block reads "Google 4.9 ★ 500+ REVIEWS", "Justdial 5.0 500+ RATINGS" and "practo 5.0 1500+ PATIENT STORIES", with "Read our patient reviews" — [Nanda home](https://www.nandadental.com/)
- **Technology and comfort ("The Appointment Itself"):**
  - "No impression trays" (iTero Lumina 5D)
  - "Ceiling screens… with Netflix"
  - "Sedation & laughing gas"
  - "Play while you wait" (kids' area)
  - "More lounge than clinic"
  - Treatments copy also cites 3D-guided implant surgery and "Digital Smile Design. You approve the result on screen before a tooth is prepared."

  — [Nanda home](https://www.nandadental.com/)
- **Prices on the homepage FAQ:** "Invisalign costs ₹1,50,000 to ₹3,00,000"; "Dental implants start from ₹50,000"; "Porcelain veneers start from ₹16,000". The clinic page adds "We accept cash, cards, UPI and EMI." — [Nanda home](https://www.nandadental.com/); [Nanda Golf Course Road page](https://www.nandadental.com/dentist-golf-course-road-gurgaon/)
- **Location details:**
  - The clinic page embeds a Google Map.
  - "Next to Medanta Mediclinic · Parking and step-free access"; "wheelchair-accessible toilet"; "Monday to Saturday, 10 am to 7 pm · Closed Sunday".
  - The Delhi clinic is described as "Convenient for Lajpat Nagar, South Extension and Jangpura".
  - The footer lists a separate "Emergency: +91-9810039696".

  — [Nanda Golf Course Road page](https://www.nandadental.com/dentist-golf-course-road-gurgaon/); [Nanda home](https://www.nandadental.com/)
- **International:** Nav sub-pages for Bhutan, Japanese & Korean, and USA/UK/Europe patients. Copy: "Talk to a specialist on WhatsApp before you book a flight"; stat "24Hrs WhatsApp reply whatever your time zone" — [Nanda home](https://www.nandadental.com/)
- **Design tokens (inline CSS):**
  - `--navy: #0D2442`, `--gold: #B89150` (plus #D4A85A, #9A6F2E), `--txt: #1A1A2E`, `--txtm: #4A4A6A`, `--txtl: #8A8AAA`, `--grey: #F2F2F4`, `--white: #FFFFFF`.
  - Orange accents #E8742F / #D9662A; WhatsApp green #25D366.
  - Fonts: `--serif: 'Fraunces', 'Cormorant Garamond', Georgia, serif` (headings) and `--sans: 'Instrument Sans', 'Inter', system-ui` (body), loaded from Google Fonts.

  — [Nanda home](https://www.nandadental.com/)
- **Language:** English only (`lang="en-US"`, no hreflang). It does have nationality-specific landing pages — [Nanda home](https://www.nandadental.com/)

#### 2. Smile Oracles: https://www.smileoracles.com/ (Greater Kailash Part 2, New Delhi; single clinic)
- **Size/positioning:** Single founder-led clinic, M-63 Basement, M-Block Market, GK-II. Meta: "Multispeciality Dental Clinic, Greater Kailash". The site is hand-coded, with no CMS generator (`/assets/css/v3.css`, Font Awesome 6.7.2, Cloudflare email obfuscation) — [Smile Oracles home](https://www.smileoracles.com/)
- **Top navigation (exact):** Home | About Us | Services ▾ (Wisdom Tooth Removal, Braces, Transparent Teeth Braces, Dental and Mouth Guard, Root Canal Treatment, Clear Aligners Treatment, Kids Dentistry, Cosmetic Dentistry, Laser Dentistry, Dental Implants, Teeth Cleaning) | Gallery | FAQ's | Blog | Contact Us. Button: "Request Appointment" — [Smile Oracles home](https://www.smileoracles.com/)
- **Hero:**
  - Eyebrow "Multispeciality Dental Clinic · Greater Kailash"; H1 "Excellence in Advanced Dentistry" (serif).
  - Three pills: "Comprehensive Treatment / Personalized Care / Painless Dentistry". Body: "With over 18+ years of clinical experience…".
  - Stat row: "18+ Years Experience", "11 Specialities", "4.9 Rated by our patients". CTAs "Book Appointment" and "Call Now".
  - The image is a real procedure photo (`hero-procedure.webp`, alt "A dentist and assistant treating a patient in a treatment room at the Smile Oracles…"). Badges overlaid: "Painless Dentistry", "Laser & Sedation", "M.D.S. Specialists", "Founder–led care".

  — [Smile Oracles home](https://www.smileoracles.com/)
- **Homepage sections, in order:**
  1. Hero
  2. Four value props: "Founder–led care by M.D.S. Specialists"; "Advanced Technology — Laser & Sedation for anxiety–free visits"; "Hygiene & Safety — Strict sterilisation & infection control"; "Patient First Approach"
  3. Founder card (Dr. Sreenita Chowdhury, Founder · M.D.S.)
  4. About "Best Dental Clinic in Greater Kailash", including "Nitrous Oxide sedation and laser dentistry for anxiety–free visits"
  5. "Common Dental Concerns We Treat", organised by problem: Gum Disease / Missing Teeth / Tooth Pain / Dental Anxiety
  6. "Providing Specialist Dental Care And Training": 4 services (Implants, Laser, Kids, Cleaning)
  7. "Meet Our Founders — The Specialists Behind Your Smile", with per-doctor CTAs "Book with Dr. Pujari" and "Book with Dr. Chowdhury"
  8. "Rated by Our Patients": 4 text testimonials, including patients from Nantes (France) and Suva (Fiji)
  9. "Frequently Asked Questions" (8 accordion items)
  10. Blog teaser "Dental health, explained — Straightforward answers to the questions we are asked most often in the chair" (3 posts dated May–Jul 2026)
  11. "Inside the clinic — A look around before you arrive" (12 real photos)
  12. CTA band "Your Smile Deserves the Best Care"
  13. "Let's Talk — Book Your Visit Today" form with map
  14. Footer

  — [Smile Oracles home](https://www.smileoracles.com/)
- **Photo tour captions:**
  - "Staircase down to the clinic, with the Smile Oracles signboard"
  - "Frosted-glass door at the clinic entrance"
  - "Reception desk and waiting area"
  - "Private consultation room"
  - "Framed qualifications on the wall"
  - "Guided Biofilm Therapy certificate from the Swiss Dental Academy"

  These work as a wayfinding and trust tour of a basement clinic — [Smile Oracles home](https://www.smileoracles.com/)
- **Booking form (3 fields + consent):**
  - Fields: "Name *", "Phone Number *" (placeholder "10-digit mobile number") and "Message" ("Tell us briefly about your concern").
  - Required checkbox: "I agree to be contacted about my enquiry, per the Privacy Policy."
  - A hidden honeypot field "company".
  - Button "Request a call back"; microcopy "our front desk will call you back to confirm a time that works for you."
  - No slot picker.

  — [Smile Oracles home](https://www.smileoracles.com/); [Contact](https://www.smileoracles.com/contact-us/)
- **Floating buttons:** WhatsApp (wa.me/919999927271) and call (tel:01141648080). No chatbot and no pop-up scripts detected — [Smile Oracles home](https://www.smileoracles.com/)
- **Doctors:**
  - Dr Siddhartha Ram Pujari, M.D.S. (Conservative Dentistry & Endodontics; BDS RGUHS 2003; "more than 21+ years").
  - Dr Sreenita Chowdhury, M.D.S. (Preventive & Pediatric Dentistry; BDS Dr MGR Medical University; "18+ years").
  - No registration numbers, NABH or ISO. No CBCT or intraoral-scanner claims on the homepage; lasers and N2O sedation are the technology story.

  — [Smile Oracles home](https://www.smileoracles.com/); [About](https://www.smileoracles.com/about-us/)
- **Treatment page depth (Dental Implants):** A long-form SEO article with FAQ headings: "What Are the Advantages…", "Can Anyone Get Dental Implants?", "Does Insurance Cover the Cost…?", "How Painful Are Dental Implants?". It includes "Types of Dental Implants in Delhi" (All-on-4, titanium) with **price ranges in prose** (e.g., titanium implant "Rs. 20,000 to…") and states "At present, dental insurance does not cover dental implants." — [Smile Oracles implants](https://www.smileoracles.com/services/dental-implants/)
- **Location:** Google Maps iframe embed; "Mon–Sat, 10:00 am – 8:00 pm · Sunday by appointment"; three phone numbers (011-41648080 / 99999 27271 / 99716 33396). No parking info found — [Smile Oracles home](https://www.smileoracles.com/)
- **Design tokens (v3.css):**
  - `--deep #06394A`, `--deep-2 #042A37`, `--deep-3 #0A5166`, `--teal #0090AE`, `--teal-dk #00758E`, `--teal-lt #4FC0D8`, `--teal-pale #E2F2F7`, `--cream #F1F6F9`, `--body #546B76`, `--slate #84A8BA`, `--line #DCE7EC`.
  - Fonts: `--serif "Playfair Display"` (Google Fonts, weights 500–700) and `--sans "DM Sans"`.
  - Small radii (4–6px), pill buttons (999px), Font Awesome icons.

  — [Smile Oracles CSS](https://www.smileoracles.com/assets/css/v3.css)
- **Weakness observed:** The FAQ copy is SEO boilerplate ("Is Smileoracles the best dental clinic in India?") and reads at odds with the restrained visual design — [Smile Oracles home](https://www.smileoracles.com/)

#### 3. Dazzle Dental: https://www.dazzle.dental/ (Mumbai; small group of 2 clinics, Bandra West + Kemps Corner)
- **Size/positioning:** Meta: "Mumbai's premier dental clinic since 1999. 15+ expert dentists across 7 disciplines in Bandra West & Kemps Corner." Built on Webflow — [Dazzle home](https://www.dazzle.dental/)
- **Navigation:**
  - Utility links: "Celeb Patients and Reviews", "CLINIC PHOTOS".
  - Main: Home | About ▾ (About, Team, Expertise, Fees, Gallery, Reviews, Clinics) | Treatments mega-menu (Same-Day Dental Implants, Smile Makeover, Full Mouth Rehabilitation, Full Mouth (All-on-X) Implants, plus 5 "Categories") | INTERNATIONAL CLIENTS | Contact | "Book a Consult".
  - The mobile/overlay menu repeats Home, Treatments, Expertise, About, The Team, Fees, Reviews, Gallery, Clinics, Contact, "Book Online".
  - **"Fees" is a top-level menu item.**

  — [Dazzle home](https://www.dazzle.dental/)
- **Hero:** H1 "World-Class Dental Care in Mumbai"; lines "Trusted Since 1999", "HONEST DIAGNOSIS. TRANSPARENT FEES.", "Advanced Dentistry · Genuine Care"; CTA "Book a Consult". Imagery is real clinic photography (alts "Dazzle Dental Clinic Waiting Area and Lobby", "reception desk with gold Dazzle lettering", "Microscope Assisted Root Canals", "Bandra West Operating Theatre With Patient") — [Dazzle home](https://www.dazzle.dental/)
- **Homepage sections, in order:**
  1. Hero
  2. "1 — Bespoke Dental Clinic / Comprehensive Care", with copy "Most people leave Dazzle saying it didn't feel like a clinic at all" and a "celebrity dentists @ dazzle" link
  3. "Advanced TREATMENTS, Trusted Globally" (clinic photos)
  4. Stats: "10,000+ patients treated", "25+ years of unparalleled service", "15+ Dental Experts & Celebrity Dentists"
  5. "Mumbai's Hub for Comprehensive and Advanced Dental Treatments": 5 category cards (Implant Specialist; Cosmetic & Smile Makeovers; Patient Centered; Full Mouth/All-on-X; Painless & Anxiety Free, which mentions "IV sedation, General Anaesthesia")
  6. "30+ DENTAL TREATMENTS": 4 featured treatments, each with its own CTA ("Book Your Implant Assessment", "Book Your Smile Makeover Consultation", "Start Your Full Mouth Rebuild", "Restore Your Full Mouth Today")
  7. "2 — OUR APPROACH: Digital dentistry, Oral Rehabilitation & Aesthetics" (in-house CAD/CAM lab, "one of very few in private practice")
  8. "Memberships, Certificates and Recognition": "Certified to ISO 9001, ISO 14001 and ISO 45001, and a member of the American Academy of Cosmetic Dentistry"
  9. "Get in Touch" form (Name, Email, Phone, Message = 4 fields)
  10. Blog "From the Practice" (11 clinical articles)
  11. Footer with both addresses, "Mon – Sat, 9:00am – 6:00pm"

  — [Dazzle home](https://www.dazzle.dental/)
- **Online slot picker:** The /appointment page embeds a **Calendly inline widget** (calendly.com/dazzle_dental/30min). Copy: "Please choose date and time to book a dentist appointment. If you are not from Mumbai… select Google Meet" for an online video consult — [Dazzle appointment](https://www.dazzle.dental/appointment)
- **Floating buttons and call tracking:** "Chat with Dazzle on WhatsApp" (wa.me/919322506054), "Call Dazzle on +91 22 4149 8949", "Book a Consult". The script swaps the displayed phone number by `utm_campaign` (about 16 numbers mapped; the code comment says "Phone number mapping for 19 campaigns"). This is per-campaign call attribution — [Dazzle home](https://www.dazzle.dental/)
- **Public price list ("Fees", "Your Guide to Transparent and Fair Pricing"):**

  | Treatment | Listed fee |
  |---|---|
  | Consultation | ₹1,000 |
  | Consultation (Clinical Head) | ₹3,000 |
  | Emergency Home Visit | ₹5,000 |
  | Teeth Cleaning & Scaling | ₹2,500 per sitting |
  | Root Canal Treatment | from ₹7,000 per tooth |
  | Aligners | from ₹75,000 |
  | Invisalign | from ₹1,50,000 |
  | Porcelain Veneers | from ₹12,000 per tooth |
  | 3D Smile Simulation | ₹15,000 |
  | Dental Anxiety Solutions | ₹20,000 per hour |
  | Dental Implant | from ₹45,000 per tooth |
  | All on 4 | from ₹3,50,000 per arch |
  | Zygomatic Implants | ₹6,00,000 per arch |

  The list has about 30 lines in total — [Dazzle fees](https://www.dazzle.dental/fees)
- **Team page:** MDS specialists with specialty labels, e.g. "Dr. Gautam Laud — M.D.S., Oral & Maxillofacial Surgery", "Dr. Anirudh Rao — M.D.S, Prosthodontist", "Dr. Pragya Jain — M.D.S., Endodontist", "Dr. Jaineel Parekh — M.D.S., Orthodontics". Some doctors (e.g. "Dr. Fauzia", "Dr. Fatima Shaikh") have no qualification listed. No registration numbers seen — [Dazzle team](https://www.dazzle.dental/team)
- **International page:**
  - "Book a Free Video Consultation".
  - Price table in ₹ / US$ / £ / A$ with stated conversion rates ("US$1 = ₹95.16, £1 = ₹127 and A$1 = ₹66.87 (October 2026)").
  - "about 20 minutes from Mumbai airport"; stay "3–10 days"; implants "need a second trip after healing"; a "Flights, hotel and meals" section.

  — [Dazzle medical tourism](https://www.dazzle.dental/medical-tourism)
- **Patient education:** 11 long-form, clinically specific blog posts, e.g. "PRF in Dentistry", "Active vs Passive Dental Implants", "The Paulo Maló All-on-X Prosthesis…". One post publishes "single implant from ₹45,000; All-on-4 from ₹3,50,000/arch" — [Dazzle home](https://www.dazzle.dental/)
- **Location:** Google Maps links only (no iframe on the homepage); separate phone lines per clinic (+912241498949 Bandra, +912241498959 Kemps Corner) — [Dazzle home](https://www.dazzle.dental/)
- **Design tokens:**
  - Deep navy **#03192C** (most used), warm neutrals #EBE3DE / #E4D9D1, taupe #B69F8F / #8A7566 / #7D6A5D, dark brown #4A3C33, accent blue #0E4675.
  - Fonts: **Gilda Display** (serif, self-hosted @font-face, fallback Georgia) and **Inter**.
  - Icons are ultra-thin Material Symbols (`emergency_FILL0_wght100`) and tan line icons (`icon-contact-tan`).

  — [Dazzle home](https://www.dazzle.dental/); [Dazzle Webflow CSS](https://cdn.prod.website-files.com/63de83c501f03678f2c0e83b/css/dazzle-dental-clinic.webflow.shared.340499c25.css)

#### 4. Blanco Aesthetics: https://blancoaesthetics.in/ (Khar West, Mumbai; single clinic, "dental-first" plus skin & hair)
- **Size/positioning:** Meta: "a dental-first skin, hair and aesthetic clinic in Khar West, Mumbai". A single lead dentist (Dr. Reshma Chawla). Built with Next.js + Tailwind — [Blanco home](https://blancoaesthetics.in/)
- **Top navigation (exact):** Home | About Us | Why Blanco | Dentistry Treatments ▼ | Skin & Hair ▼ | NRI Patients | Transformations | Blog | Contact, plus "+91 9987 008 111" and a "Book Appointment" button — [Blanco home](https://blancoaesthetics.in/)
- **Hero:**
  - **Background video** (`/videos/blanco-hero.webm` / `.mp4`, with a separate `blanco-hero-mobile.webm`).
  - Eyebrow "Dental • Skin • Hair Clinic in Khar West"; H1 "Best Dental Clinic in Khar West for Confident Smiles, Skin & Hair Care".
  - CTAs "Book Consultation" and "Explore Treatments"; treatment chips; trust chips "Specialist-Led Dental Care", "Painless & Anxiety-Free Care", "Class B Sterilization Standards".

  — [Blanco home](https://blancoaesthetics.in/)
- **Homepage sections, in order:**
  1. Hero
  2. Stats ("5000+ Happy Patients", "2000+ Smiles Transformed", "10+ Years Of Experience", "100% Client Satisfaction")
  3. About, with a real clinic photo carousel (Welcome & Reception, Patient Lounge, Private Suites, Advanced Dental Operatory, Skin & Hair Aesthetic Suite)
  4. "Loved by patients. Backed by Google reviews.": 4 review cards tagged by treatment and "Verified Patient"
  5. "Video Testimonials", including celebrities Palak Tiwari, Nikki Tamboli and Sakshi Malik
  6. 8 dental treatment cards
  7. "Nervous about the dentist? Here's how we help." (Step 01 "Topical Pre-Numbing First", 02 "Silent Laser Dentistry", 03 "The Patient 'Stop-Signal'", 04 "Calm, Private Studio Care"), with a WhatsApp CTA prefilled "Hi Dr. Reshma, I have dental anxiety…"
  8. **Interactive quiz** "Which Smile Treatment Is Right For You? Answer 3 quick questions… (Takes 45 Seconds)"
  9. "Meet the Experts" (Dr. Reshma Chawla, "MDS • DCI Specialist", "12+ Years Of Experience", "Head Cosmetic Dentist")
  10. **Comparison table "Blanco Aesthetics vs. Hospital Dental Departments & Chains"** (6 criteria)
  11. Skin & Hair
  12. "Real transformations. Real smiles.": 12 before/after cases, with the disclaimer "Results vary from person to person. Consultation is required."
  13. **"Your Treatment Journey in Numbers"**: visits and days per treatment, e.g. veneers "3 to 4 Visits… 7 to 10 Days Total", implants "2 Key Sittings… CBCT 3D scan & guided implant fixture placement"; CTA "Plan Around Your Trip →"
  14. 5-step process (Consultation → Examination → Personalized Plan → Treatment → Results & Maintenance)
  15. "Blanco Journal" blog
  16. FAQ "Questions before you book?"
  17. Final CTA
  18. Footer

  — [Blanco home](https://blancoaesthetics.in/)
- **Booking:** The contact form has 5 fields: "Your full name", phone "+91 XXXXX XXXXX", "your@email.com", a treatment select, and "Describe your concerns or targets...". No slot picker. A floating WhatsApp-style chat bubble (bottom-right) shows "Typically replies in minutes" and "Start Chat on WhatsApp". It is a WhatsApp launcher, not an AI bot. The page includes aggregateRating schema — [Blanco contact](https://blancoaesthetics.in/contact/); [Blanco home](https://blancoaesthetics.in/)
- **Trust signals:** A dedicated "Sterilization & Hygiene" page ("Class B"). The treatment page states "DCI Registered • 12+ Yrs Exp" and "Sterile, NABH-aligned clinical protocols". Note: "aligned", not "accredited". The implants page mentions "CBCT scans and digital impressions" — [Blanco sterilization](https://blancoaesthetics.in/sterilization-hygiene/); [Blanco implants](https://blancoaesthetics.in/restorative-dentistry/dental-implants/)
- **Location:** "201, Amore Edge, SV Road, Khar W, Mumbai 400052"; "Monday - Saturday, 10:00 am - 8:00 pm"; Google Maps iframe on the contact page — [Blanco contact](https://blancoaesthetics.in/contact/)
- **Prices:** None on the homepage or implants page; the comparison table claims "All-inclusive, upfront transparent quotes" — [Blanco home](https://blancoaesthetics.in/)
- **Design tokens:**
  - Brand aqua `--brand #64B5C9` / #68B7CA (most used), `--deep/--dark #10232B`, `--light-blue #EAF7FA`, `--soft-aqua #F4FBFD`, #D9EEF3, `--muted #626262`, amber #F59E0B for stars, plus blush accents #E6D2C8 / #C98E7D.
  - A single font family, **Manrope**.
  - Large radii (1.5–2.5rem cards); emoji icons in the quiz (✨💎🦷⚡).

  — [Blanco CSS](https://blancoaesthetics.in/_next/static/chunks/1j_zyogntj3w_.css)
- **Defects observed:**
  - Footer "Privacy Policy" and "Terms & Conditions" link to "#".
  - The homepage implants card links to `/restorative-dentistry-dental-implants/`, which returns a 308 redirect, while the nav uses `/restorative-dentistry/dental-implants/`.

  — [Blanco home](https://blancoaesthetics.in/)

#### 5. The White Tusk: https://www.thewhitetusk.com/ (Bandra West, Mumbai; single clinic)
- **Size/positioning:** A single clinic led by Dr. Vinita Tekchandani. Tagline "premium yet affordable dentistry". Runs on WordPress with a custom theme, Google Tag Manager and a Meta pixel — [White Tusk home](https://www.thewhitetusk.com/)
- **Top navigation (exact):**
  - Home
  - About us ▾: Doctor Profile, Our Brand Story, Certifications, Clinic Photos & Video Tour, Our Smile Gallery, Dental Tourism
  - Treatments ▾, a 3-column mega menu:
    - Cosmetic: Digital Smile Designing, Orthodontic Treatment, Teeth Whitening, Laser Gum Treatment, Veneers, **Bridal Smile Makeover**
    - Restorative: Dental Implants, Dental Crown, Full Mouth Reconstruction, Dentures, Oral Surgery
    - General: Root Canal Treatment, Teeth Cleaning, Teeth Bonding, Dental Fillings, Pediatric Dentistry
  - Blog
  - Contact Us
  - Button "Book an appointment"

  — [White Tusk home](https://www.thewhitetusk.com/)
- **Hero:** Autoplay **video of the clinic** (poster `hero-poster-1024.webp`; alt "The White Tusk dental clinic reception in Bandra West"). H1 "Welcome To The Best Dental Clinic In Bandra West, Mumbai - The White Tusk". Three CTAs: "Make an Appointment", "Call Now", "Visit Clinic" (Google Maps link) — [White Tusk home](https://www.thewhitetusk.com/)
- **Homepage sections, in order:**
  1. Hero
  2. "The Best Dentist in Mumbai for Your Dental Needs"
  3. "Experience Unmatched Dental Expertise"
  4. "Meet Our Dentist In Bandra": Dr. Vinita Tekchandani, "Masters degree in Oral & Maxillofacial Pathology", **"MSDC Reg No.: A-21799"**, "Chief Dentist, 15+ Years Of Experience"
  5. Stats (5000+ Patients Treated / 10+ Dental Certificates / 15+ Years)
  6. "Spreading Healthy Smiles" (video testimonial modal)
  7. Treatments slider
  8. "Delivering Flawless Smiles Across the Globe" (international)
  9. "why Us?" (15+ Years of Experience; 100% Happy Patients; Free Consultations for Senior Citizens; No Cost EMI)
  10. Services grid
  11. "Our Facilities and Dental Technology" (Digital X-ray (RVG), Intraoral Scanner, Dental Laser, Digital Smile Design, Root Canal System, Air Polishing, each with plain-language patient benefit copy)
  12. Certifications timeline (BDS MUHS; MDS MUHS; "Implant Prosthesis — Academy of General Dentistry, San Francisco, USA"; "Nitrous Oxide Sedation Certification 2019"; "Digital Smile Designing Mumbai (2017)"…)
  13. "Excellence Recognition" (awards)
  14. **"Trusted Brands Behind Your Treatment"**, tabbed by treatment (logos: Osstem, Adin, Bredent BluSky, Nobel Biocare, Damon System, Invisalign, 3M, Ivoclar, Valplast, Pola, Philips)
  15. "a One-Stop Solution for Your Problems" (Cosmetic / Restorative / General)
  16. "We Are Featured On" (The Print, Zee5, Bandra Buzz, ANI)
  17. Smile gallery before/after
  18. Google reviews widget (Trustindex, "235 Google reviews", "Write a review")
  19. "Areas We Serve" (Khar West)
  20. "Visit our Dental Clinic in Bandra, Mumbai"
  21. Footer with an Indian number (+91 8108112511) and a **UK number (+44 20 3885 1511)**

  — [White Tusk home](https://www.thewhitetusk.com/)
- **Booking:**
  - The /book-appointment-online/ form has 5 fields: Name, country-code select, Phone number, Email ID, Message.
  - A modal "Book an Appointment" asks for Your name, phone, "Reason of visit", "Date of visit" (HTML date input) and "Time of Visit" (time input), with a **math CAPTCHA** ("Enter the value 2 + 8 =") and the reassurance "Your Data is Safe with Us!".
  - A second modal, **"Upload Your Smile Pic for Quote!"**, takes Name, Phone and a file upload, plus a CAPTCHA.
  - These are free date/time inputs, not real availability.

  — [White Tusk booking](https://www.thewhitetusk.com/book-appointment-online/)
- **Sticky footer bar (`footer_sticky`):** Facebook | Instagram | Book Now | Whatsapp Chat | YouTube — [White Tusk home](https://www.thewhitetusk.com/)
- **Virtual tour:** The "Clinic Photos & Video Tour" page embeds a YouTube video — [White Tusk tour](https://www.thewhitetusk.com/clinic-photos-video-tour/)
- **Treatment page depth (implants):** A very long page (about 580 lines of text) with doctor block and "No Cost EMI" badges. No prices found — [White Tusk implants](https://www.thewhitetusk.com/dental-implant-treatment-bandra/)
- **Design tokens (inline):** Gold **#D49C51** (47 uses), #F5B766, #FFE5A4, dark gold #8F5E12, black #0B0B0B / #000000, white. Fonts **Montserrat** (headings) and **Lato** (body); icomoon icon font — [White Tusk home](https://www.thewhitetusk.com/)
- **Defects observed:** Generic image alts ("home", "Image 1"). Every certification icon carries the alt "15+ Years of Experience". Headings are repetitive and keyword-stuffed ("The Best Dentist in Mumbai…", "Experience Unmatched…") — [White Tusk home](https://www.thewhitetusk.com/)

#### Also screened (not in the final 5)
- **Luxe Dentaire, GK-1 Delhi** ([luxedentaire.com](https://luxedentaire.com/)):
  - Elementor. Meta claims "rated 4.8 on Google".
  - Nav: About Us | Dr. Dolly Gupta | Dental Treatments | **Membership Plans** | Testimonials | Our Blogs | Dental Tourism | Contact Us.
  - "Book Online" opens WhatsApp. A form placeholder contains the typo "Enter your Full Nanme".
  - Colours: navy #102C57, gold #E6C224. Hours: Mon–Sat 10–8, Sunday by appointment.
- **Smile Studio Delhi, GK-1** ([smilestudiodelhi.com](https://smilestudiodelhi.com/)):
  - Elementor/Astra. Services include "Wedding Dentistry" and "Non Surgical Face-lift"; offers a "15-minute complimentary consultation".
  - "Book Your Consultation" and "Start Your Smile Journey" are plain tel: links.
  - WPForms with a date field; Trustindex reviews. Fonts Montserrat/Inter; gold #F9C349 / #FFB100.
- **Fortino Dental, Delhi** ([fortinodental.in](https://fortinodental.in/)): Dated PHP template, four H1s in a slider ("THE POWER OF SMILE", "STYLE MEETS SMILE"). Claims NABH/ISO under "Empanelment Under :". This was the only Delhi site making an NABH claim, and I could not verify it.
- **Symphony Dental Care, Khar West** ([symphonydentalcare.in](https://symphonydentalcare.in/)): Elementor. Has a problem-first grid "How Can we Help you Today?" (15 symptoms such as Tooth Pain, Bleeding gums, Knocked out teeth), "7 days open", and a Dental Tourism page.
- **Dr. Teeth, Bandra + Babulnath** ([drteeth.co](https://www.drteeth.co/)): WPBakery. Has a "Problems We Treat" taxonomy, "Dental Vacation", "Dental Spa", video testimonials and a Google reviews feed.
- **Cosmodontist, Gurugram:** Featured in a 2023 sponsored-style Outlook "Top 3 best dentists in Gurgaon" piece ([Outlook India](https://www.outlookindia.com/business-spotlight/top-3-best-dentists-in-gurgaon-inc-cosmodontist-dental-implant-centre-news-291742)). **cosmodontistdental.com now redirects (301) to Indonesian slot-gambling domains** (koitotomahjong.com → pgslotgacor.vip, title "KOITOTO : Link Situs Slot Gacor…"). That is consistent with a lapsed or hijacked domain ([cosmodontistdental.com](https://cosmodontistdental.com/), fetched 30 Nov 2026). I excluded it.

### Inferences
- **Scores (analyst judgment, /10: medical credibility · ease of use · modern visual design):**
  - **Nanda Dental: 9 · 8 · 8.** Copy: specialist-per-treatment structure, prices in the FAQ, WhatsApp-first 3-field form, honest fee policy, accessibility and parking details. Avoid: the celebrity carousel directly under the hero, and emoji used as UI icons in the header.
  - **Smile Oracles: 8 · 8 · 7.** Copy: problem-based "Common Dental Concerns", per-doctor booking buttons, the "A look around before you arrive" captioned photo tour, and the consent checkbox. Avoid: a thin treatment set on the homepage, generic SEO FAQs, and no prices or technology proof beyond lasers.
  - **Dazzle Dental: 9 · 8 · 8.** Copy: the public fee list as a top-level nav item, Calendly slot booking with a Google Meet option for out-of-towners, the FX-converted international price table, ISO/AACD badges and the clinical blog. Avoid: the "celebrity dentists" framing (it undercuts clinical tone), some team members without qualifications, and no embedded map.
  - **Blanco Aesthetics: 7 · 8 · 8.** Copy: the anxiety protocol steps, the treatment-timeline-in-visits block for NRIs, the 3-question quiz, the explicit vs-chains comparison and the before/after disclaimer. Avoid: "100% Client Satisfaction", "Gold Standard" self-labels, "NABH-aligned" wording (it could be read as accreditation), dead legal links, and mixing skin/hair into a dental brand.
  - **The White Tusk: 8 · 6 · 6.** Copy: the registration number on the doctor card, the certifications timeline, the "brands we use" tabs by treatment, the plain-English technology explainers and the smile-photo-upload quote. Avoid: CAPTCHA-gated modals, keyword-stuffed headings, generic alt text, "100% Happy Patients", and social icons taking space in the sticky mobile bar.
- WhatsApp is the real conversion channel. Every site has wa.me deep links and most have a floating WhatsApp button, while only one of five offers real-time slots. A new site should treat WhatsApp plus a call-back form as primary and online booking as a bonus.
- Prices are a credibility lever. The two sites that publish prices are the two with the strongest overall clinical tone (Dazzle's fee table, Nanda's FAQ ranges), and both frame them as "transparent", "honest" or "not a price list".
- Domain and maintenance hygiene matters. One frequently "top-listed" Gurugram clinic has lost its domain to a gambling site, and Blanco ships "#" legal links. A new clinic site should monitor domain renewal and broken links.

### Gaps
- I could not visually render the pages (built-in browser site approval was denied after the first site), so hero styling, whitespace, real-vs-stock imagery and mobile layout are inferred from HTML/CSS/alt text, not seen. Whether pop-ups or modals auto-open on page load (vs on click) could not be confirmed. White Tusk and Dazzle contain modal markup, and Dazzle has a closable "Not in Mumbai? Click here to Request a Video Consult." element.
- I did not independently verify Google ratings and review counts (Nanda "4.9 / 500+", White Tusk "235 Google reviews", Smile Oracles "4.9", Luxe "4.8") against Google Maps.
- Dental-council registration numbers appear on only one site (White Tusk). I did not check whether Nanda or Dazzle publish them on individual doctor profile pages.
- I found no Noida clinic with both a strong reputation and a polished site in the time available. Noida search results were dominated by Google Business posts.

---

## Q1. How do premium independent clinics differentiate from chains on their websites?

### Takeaway
They sell **who** treats you rather than **how many** clinics there are. Named MDS specialists are matched to specific treatments, with booking by doctor. On top of that they add boutique comfort (lounge, screens, sedation, "stop-signal"), real clinic photography, niche authority badges (Diamond Invisalign, AACD, Align awards) and, at the top end, transparent price lists. Blanco states the differentiation explicitly with a comparison table against "Hospital Dental Departments & Chains".

### Cited Findings
- **Specialist continuity as the core message:**
  - Nanda: "Treated by specialists, not generalists" and "Four treatments. A specialist for each"; "From your first scan to your final aligner, your treatment stays under" the same orthodontist — [Nanda home](https://www.nandadental.com/)
  - Smile Oracles: "Founder–led care by M.D.S. Specialists", with "Book with Dr. Pujari" / "Book with Dr. Chowdhury" buttons — [Smile Oracles](https://www.smileoracles.com/)
- **Explicit anti-chain positioning:** Blanco's table "Blanco Aesthetics vs. Hospital Dental Departments & Chains" claims chains assign patients "to whichever commercial associate dentist is on duty that week", run "High chair turnover with tight 15-minute appointment slots and commercial pressure", "High-volume retail setting with aggressive upselling quotas" and "Hidden add-ons for materials, impression trays, and follow-up adjustments". It positions itself as "Direct 1-on-1 care with Dr. Reshma Chawla (MDS)" and "All-inclusive, upfront transparent quotes". These are the clinic's own claims about competitors — [Blanco home](https://blancoaesthetics.in/)
- **Boutique and comfort experience:**
  - Nanda: "Ceiling screens… with Netflix", "More lounge than clinic", kids' play area — [Nanda](https://www.nandadental.com/)
  - Dazzle: "Most people leave Dazzle saying it didn't feel like a clinic at all" — [Dazzle](https://www.dazzle.dental/)
  - Blanco: "noise-canceling headphones, and unhurried appointments", "The Patient 'Stop-Signal'" — [Blanco](https://blancoaesthetics.in/)
- **Transparency as a differentiator:**
  - Dazzle's hero reads "HONEST DIAGNOSIS. TRANSPARENT FEES." and it has a public Fees page of about 30 priced items — [Dazzle fees](https://www.dazzle.dental/fees)
  - Nanda publishes Invisalign, implant and veneer ranges and explains that the consultation fee is adjusted against treatment — [Nanda](https://www.nandadental.com/)
- **Niche authority badges instead of scale:**
  - Nanda: "Diamond Invisalign Provider", Align Technology recognition, FICOI/MAACD — [Nanda](https://www.nandadental.com/)
  - Dazzle: ISO 9001/14001/45001 and AACD membership, plus an in-house CAD/CAM lab — [Dazzle](https://www.dazzle.dental/)
  - White Tusk: a certification timeline and "MSDC Reg No.: A-21799" — [White Tusk](https://www.thewhitetusk.com/)
- **Celebrity and founder social proof:** Nanda (celebrity carousel: Zomato and boAt founders, actors, a cricketer), Dazzle ("Celeb Patients and Reviews", "Celebrity Dentists") and Blanco (celebrity video testimonials) — [Nanda](https://www.nandadental.com/); [Dazzle](https://www.dazzle.dental/); [Blanco](https://blancoaesthetics.in/)
- **International/NRI patients as a premium segment:** All five have one. Nanda covers 23 countries with nationality sub-pages; Dazzle has a FX-converted price table and free video consult; Blanco has an "NRI Patients" nav item with visit-count timelines; White Tusk has a Dental Tourism page and a UK phone number; Smile Oracles shows testimonials from France and Fiji — [Nanda](https://www.nandadental.com/); [Dazzle intl](https://www.dazzle.dental/medical-tourism); [Blanco](https://blancoaesthetics.in/); [White Tusk](https://www.thewhitetusk.com/); [Smile Oracles](https://www.smileoracles.com/)
- **Real, specific clinic photography and tours:**
  - Smile Oracles: a 12-photo "A look around before you arrive" — [Smile Oracles](https://www.smileoracles.com/)
  - White Tusk: a "Clinic Photos & Video Tour" page with YouTube embed — [White Tusk tour](https://www.thewhitetusk.com/clinic-photos-video-tour/)
  - Blanco: named suites ("Private Suites", "Advanced Dental Operatory") — [Blanco](https://blancoaesthetics.in/)

### Inferences
- Independents compete on **depth per doctor**, chains on **breadth per city**. The design implication is that doctor cards (qualification, specialty, years, registration number, "Book with Dr. X") should sit high on the homepage, not on a buried "Team" page.
- Lifestyle niches show up only on independents in this sample: bridal and wedding dentistry (White Tusk, Smile Studio), dental anxiety protocols (Blanco, Smile Oracles), and celebrity endorsements. This suggests premium independents target event-driven and affluent self-pay patients rather than the insurance or EMI mass market. Only White Tusk and Nanda mention EMI at all.
- Publishing prices appears to be a confidence signal. It is risky for chains with variable pricing, but here it is used to signal honesty.

### Gaps
- I did not compare chain websites directly (out of scope; covered by another researcher). Blanco's characterisation of chains is self-interested marketing, not evidence.
- No site gave conversion data, so which differentiator actually drives bookings is unknown.

---

## Q2. Which site feels the most "modern but medical", and what creates that feel?

### Takeaway
**Nanda Dental** best balances modern and medical. Its design system is an editorial serif (Fraunces) with a clean grotesk (Instrument Sans) on navy #0D2442 and a muted gold #B89150. It uses real clinic photography, specialist credentials and a plain, honest copy voice with real prices. **Smile Oracles** is the purest "clinical-modern" visual system: deep teal #06394A / #0090AE, Playfair Display and DM Sans, restrained radii, and a captioned photo tour. Its content is thinner, though. **Dazzle** leans "luxury-medical" (Gilda Display + Inter on navy #03192C with warm taupes), and **Blanco** leans "modern aesthetic-studio" (Manrope, aqua #64B5C9, video hero, quiz) with salesier claims.

### Cited Findings
- **Nanda: type and colour.** Serif and sans pairing: `--serif: 'Fraunces', 'Cormorant Garamond'` and `--sans: 'Instrument Sans', 'Inter'`. Palette: `--navy #0D2442`, `--gold #B89150`, `--txt #1A1A2E`, `--grey #F2F2F4` — [Nanda](https://www.nandadental.com/)
- **Nanda: medical voice.** Copy is calm, factual and second-person:
  - "Most of what makes dentistry unpleasant is fixable. We have removed it where the technology allows and softened it where it doesn't."
  - "a specialist will send back a treatment plan, not a price list"

  Credentials are spelled out ("BDS, MDS (Periodontics & Oral Implantology), FICOI (USA)"). Technology is named specifically ("iTero Lumina 5D") — [Nanda](https://www.nandadental.com/)
- **Smile Oracles: clinical palette and type.** `--deep #06394A`, `--teal #0090AE`, `--teal-pale #E2F2F7`, `--cream #F1F6F9`, `--body #546B76`; `--serif "Playfair Display"`, `--sans "DM Sans"`; 4–6px radii — [Smile Oracles CSS](https://www.smileoracles.com/assets/css/v3.css)
- **Smile Oracles: hero and copy.** The hero uses a real procedure photo plus a three-stat row ("18+ Years Experience / 11 Specialities / 4.9"). The blog tagline is "Straightforward answers to the questions we are asked most often in the chair" — [Smile Oracles](https://www.smileoracles.com/)
- **Dazzle: luxury-medical.** Gilda Display + Inter; navy #03192C with taupe #B69F8F / #7D6A5D and sand #EBE3DE. Clinical proof sits alongside: "Microscope Assisted Root Canals", an in-house CAD/CAM lab, ISO certifications and MDS specialist labels — [Dazzle](https://www.dazzle.dental/); [Dazzle team](https://www.dazzle.dental/team)
- **Blanco: modern studio.** Single family Manrope; aqua #64B5C9 / #68B7CA on #10232B; 1.5–2.5rem rounded cards; background video hero; an interactive quiz; claims such as "100% Client Satisfaction" and a "⭐ Gold Standard" column label — [Blanco](https://blancoaesthetics.in/); [Blanco CSS](https://blancoaesthetics.in/_next/static/chunks/1j_zyogntj3w_.css)
- **White Tusk: dated.** Gold #D49C51 on black with Montserrat/Lato, keyword-heavy headings, and CAPTCHA forms — [White Tusk](https://www.thewhitetusk.com/)

### Inferences
- **What creates "modern but medical" in this set:**
  1. A **serif display face plus a neutral sans**. Fraunces/Playfair/Gilda for headings reads premium and editorial; Instrument Sans/DM Sans/Inter for body reads clinical-clean. All three top-scoring sites use this pairing, while the weaker White Tusk uses Montserrat/Lato.
  2. A **deep, desaturated anchor colour** (navy #0D2442 / #03192C or petrol teal #06394A) with one restrained accent (muted gold #B89150, taupe #B69F8F or teal #0090AE), instead of bright "dental blue" or saturated gold.
  3. **Real people and rooms**: doctor portraits, the operatory, reception. No stock smiles.
  4. **Specificity in copy**: degree abbreviations, device names, rupee prices, visit counts. Not superlatives.
  5. **Low-pressure CTAs**: "Get a treatment plan", "Request a call back", "Book a Consult". Not "Hurry" or offer banners.
- Things that pull a site toward "salesy" in this sample: 100%-satisfaction claims, "Best dentist in X" H1s, celebrity carousels placed above clinical content, emoji used as icons, CAPTCHA modals, and social-media icons in sticky bars.
- Recommended synthesis for a new clinic: Smile Oracles' palette restraint and photo tour; Nanda's specialist-per-treatment architecture, 3-field WhatsApp form and price-range FAQ; Dazzle's Fees page and Calendly-style slot booking; Blanco's anxiety protocol and "treatment journey in visits" module; White Tusk's registration number on the doctor card and "brands we use" panel.

### Gaps
- "Feel" judgments are based on extracted CSS tokens, fonts, image alts and copy, not on rendered screenshots. Visual density, whitespace and mobile layout were not directly observed, so a rendered review is recommended before finalising.
- Only English was found on all five sites (`lang="en"` / `en-US`, no hreflang or Hindi toggle). Whether any offers Hindi or Marathi content on deeper pages was not checked.
