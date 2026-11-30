# Indian National / Multi-City Dental Chain Websites: Site-by-Site Teardown (live as of 30 Nov 2026)

How I gathered this: on 30 Nov 2026 I downloaded each site's homepage, one treatment page, a doctor or team page, the booking page and the location page with curl, plus the main CSS files. I extracted headings, form fields, link targets, hex codes and font declarations from those downloads. A screenshot pass in the shared in-app browser didn't work, because other agents were driving the same browser pane. So claims about imagery and mobile layout come from HTML, CSS and image file names, not from rendered screenshots. Scores out of 10 are my own judgement and appear only in the Inferences sections.

Substitution: **apollowhitedental.com is dead.** curl gets no connection, and WebFetch fails with a TLS certificate mismatch: the certificate is for `ded3887.inmotionhosting.com`. I replaced it with **Apollo Dental (apollodental.in)**. Its footer reads "Copyright ©2026 Alliance Dental Care Limited", which is the Apollo Hospitals and Trivitron joint venture that also ran the Apollo White Dental brand. The other five URLs given in the brief were all live.

---

## Q1. Site-by-site teardown: what does each chain's website actually contain?

### Takeaway
The six sites fall into three groups:
- **Lead-gen-first mass chains:** Clove, Sabka Dentist, Partha, Apollo Dental. These have short name, phone and city forms everywhere, stats counters, and offers or EMI up front.
- **Specialist-hospital authority site:** FMS. It leans on NABH and ISO accreditation, doctor registration numbers, itemised prices and a very long SEO homepage.
- **Boutique-luxury site:** Dentzz. It uses a serif and gold palette, celebrity testimonials, an implants and smile-makeover focus, and only 3 Indian centres.

Clove is the most complete and polished of the mass chains. It is also the only one with a real online clinic, date and slot booking flow.

### Cited Findings

#### 1. Clove Dental: https://clovedental.in/
**Scale and cities**
- H1: "Clove Dental: The Largest Dental Chain of India". Stats strip: "30L+ Happy Patients · 1700+ Dentists · 730+ Clinics · Sunday Open · 1L+ Implants · 12 K+ Dentures · 5L+ Crowns". Location section: "730+ Clinics across 26+ cities". [Clove home](https://clovedental.in/)
- Cities in the city dropdown: Ahmedabad, Amritsar, Bengaluru, Borivali West, Chandigarh, Chennai, Derabassi, Dombivali East, Faridabad, Gandhinagar, Ghaziabad, Greater Noida, Gurgaon, Hyderabad, Jaipur, Jalandhar, Kakinada, Kalyan Dombivili, Kalyan West, Ludhiana, Mohali, Mumbai, Navi Mumbai, New Delhi, Noida, Panchkula, Panvel, Pune, Secunderabad, Thane, Thane West, Vijayawada, Vizag, Zirakpur. [Clove home](https://clovedental.in/)
- Older cross-check: in 2022, Investcorp described Clove's owner, Global Dental Services, as running "340 clinics across 24 cities in 12 states". The 730+ figure is the site's current claim. [Investcorp](https://www.investcorp.com/portfolio/global-dental-services/)
- Footer: "Clove Dental (a brand name of M/s. Star Dental Centre Private Limited). Designed & Managed By Unbundl". [Clove home](https://clovedental.in/)

**Top navigation**
- Menus, in order:
  - **Treatments** (dropdown): Invisalign Aligners, Laser Dentistry, Dental Fillings, Root Canal Treatment, Wisdom Teeth Extraction, Dental Braces, Aligners, Whistle Aligners, Dental Implant, Dentures, Dental Crowns, Dental Bridges, Kids Dentistry, Mouth Ulcers, Preventive Dentistry, Advanced Gum Treatment
  - **Membership Plans**: Super Speciality Dental Health Plan, Premium Dental Health Plan
  - **Patient Safety**: Patient Friendly, Gold Standard, Advance Technology, World Class Clinical Doctors, Highest Quality Standards
  - **Our Doctors**
  - **Find a Clinic**
  - **Instant Callback**
- Header also has a search box ("Search for Treatment, Clinic & Doctor"), a **Book Appointment** button and a **Call Us** dropdown with three numbers: North India +91 9667353232, South India +91 9393553232, Toll Free 1800-309-3232. [Clove home](https://clovedental.in/)

**Homepage sections, top to bottom** [Clove home](https://clovedental.in/)
1. "Get Instant Callback" modal with a promo banner image (`PopupBanner-Website-8Oct26.webp`). Copy: "Didn't Find What You Were Looking for! Get a call back from Expert Dentist". Fields: Name, Mobile, City, Captcha, plus a consent checkbox.
2. H1 plus a promo banner carousel (e.g. "Kids Dental Plan at ₹1090 for children under 12", a Children's Day offer).
3. Stats strip.
4. "Rated 4.9/5 ★★★★★ – 3 Lakh+ Happy Reviews – [Google logo] Verified".
5. Clinic locator ("Locate your neighbourhood clinic · Open on Saturday & Sunday", a city select and "Find a Clinic") and "1700+ Expert Doctors – Find Dentist Near Me".
6. **"How can we help you today? Select one option that best describes your need, then click 'Continue'"**: Regular Check-up / Dental Implants / Kids Dentistry / Braces & Aligners / Follow Appointment / Tooth Pain / Tooth Cleaning / Emergency Care.
7. Video carousel, "Dental Health Ki Baat with Mr. Amitabh Bachchan" (KBC tie-in). Each slide has a "Book Now" CTA and Hinglish headlines, e.g. "Sterilisation ki chinta? Ab sochna nahi" and "MISSING TOOTH? AB SOCHNA PADEGA".
8. "Miss Universe Contestants Love Clove".
9. "Why Trust Clove Dental": World Class Treatment ("Only Asian member of the Royal Society of Medicine, UK"; "Advanced tech: Laser dentistry & 3D intraoral scanning"), Doctor-Led Patient Care ("Helpline managed by 50+ dentists"), 15 Years Of Experience, and Unmatched Safety Standards ("10X safety protocols", "AI-powered sterilization (AIPS from USA)", "4-step process").
10. "Book an Appointment at Clove Clinic Near You" form (Name, Phone, City, Captcha, consent).
11. "Treatments at Clove Dental" grid (12 tiles).
12. "Patient Speaks" video testimonials, tagged by name, city and treatment (e.g. "Avantika · Indore · Aligners").
13. "Dental Health Plans for All": Premium plan "Special Offer ₹ 650" and Super Speciality plan "₹ 750", each with "₹1,800 treatment coupon" and "Free Consultation and Intraoral X-ray".
14. "India's Largest Team of Dental Experts": "120+ Orthodontist", "70% Women Leading", "65% MDS Doctors", then doctor cards (photo, name, years of experience, "View Bio").
15. "Trusted Partners for Oral Care Solutions".
16. "Dental Insights by Clove Dental": blog tabbed by category, with dates and read times.
17. "Bring a Dental Camp to Your Workplace" B2B form, "Trusted by 250+ Leading Companies" (logos: LG, Panasonic, Bajaj, Dr Lal, Relaxo, Lakme).
18. "More Than a Dental Clinic" (Educational Videos, CSR, News & Media, Rewards, Career).
19. FAQ (8 questions).
20. Callback form.
21. Footer: Quick Links, Explore Clove (incl. "Clove's Scientific Journal", "Online Payments"), and Dental Specialist pages (Endodontist, Pedodontist, Implantologist, Orthodontist, Periodontist).
22. Bottom action bar (`action_btns_bottom`): **Book Appointment | Find Clinics | Dental Health Plan | Instant Callback**.

**Booking flow (/appointments)** [Clove appointments](https://clovedental.in/appointments)
- Copy: "Book an appointment at your closest Clove Clinic in three easy steps."
  - Step 1, "Enter Location & Details": City select, Mobile Number, **Send OTP / 4-digit OTP / Verify OTP / Resend timer**.
  - Step 2, "Select Clinic & Slot": clinic dropdown plus date input. The page JavaScript references `availableTimes` and `time_slot`.
  - Step 3, "Personal Details": Full Name*, Email (optional), consent checkbox, then "Book Appointment".
- Page meta: "Book a same-day dental appointment online".
- QA bug: the raw SQL string "SELECT clinic_id, clinic_name FROM clinics WHERE clinic_id = '' AND status = 1 ORDER BY clinic_name ASC" is printed inside the clinic dropdown markup.
- Short lead forms elsewhere on the site (Name, Phone, City, Captcha and a consent box) all carry an image CAPTCHA. [Clove home](https://clovedental.in/)

**Treatment page (Root Canal)** [Clove RCT](https://clovedental.in/specialties/root-canal-treatment)
- H1: "Root Canal Treatment to Save Infected or Damaged Teeth". CTA: "Book a free Consultation".
- Sections: What are RCTs → Symptoms → How it works → Why Choose Clove → **"Price Range: Root Canal ₹ 5,500 - 12,500*"** with a cost-caveat note and "Flexible EMI options" → RCT vs Filling vs Extraction → "Talk to an Experienced Endodontist" form → 6-step procedure → Types (Single-Visit, Laser-Assisted, Retreatment, Apicoectomy, Hemisection, Apexification) → FAQs → Patient Speaks → city links. There are also city-specific variants such as `/specialties/root-canal-treatment/ahmedabad`.
- The same page contradicts itself: "3.5 Lakhs+ successful root canal treatments performed every year" versus "50K+ successful RCTs".

**Doctor profiles** [Clove doctor](https://clovedental.in/clove-dental-doctors/supriya-kumar-roy)
- Example profile: "(Implantologist, Oral & Maxillofacial Surgery) · Qualification BDS, MDS · Noida · 41+ Yrs Exp". It has About, case counts ("3000+ Implant"), Expertise and Achievements, plus a booking form (Name, Phone, Email, Captcha).
- **No dental council registration number** is shown. Copy has typos ("41 Year up rich", "Majore").
- The listing page meta says "Choose from 1000+ Doctors … via City, Treatment, or Speciality", which conflicts with the homepage's 1700+. [Clove doctors](https://clovedental.in/doctor-listing-page)

**Other trust content**
- Technology page: Class-B Autoclaves, Aerosol Suction & Decontamination Unit, UV Light Disinfection Chambers, Rubber Dam, "AI-Enabled Dental Records (Proprietary PRM)". [Clove tech](https://clovedental.in/advance-technology)
- "Smile Genie by Clove Dental", an AI smile-preview app. [Clove home](https://clovedental.in/)

**Visual design**
- Primary orange **#F58420** (31 uses in home-new.css; variants #FF8001, #F5781D). Dark brown text and headers **#462512** / #4E3224 / #4D2C19. Cream backgrounds **#FFFAF5** / #FFF9F4. Peach **#FFE0C4**. [Clove CSS](https://clovedental.in/wp-content/themes/clove-child/cssnew/home-new.css), [Clove legacy CSS](https://clovedental.in/wp-content/themes/clove-child/css/clove-hp.css)
- Fonts: **Figtree** (Google Fonts 400/600/700) in the new CSS; legacy **Raleway** and **Open Sans**. Icons are SVG. Stack: WordPress, Bootstrap 5.3, Owl Carousel; Hotjar is present. [Clove home](https://clovedental.in/)

**Language and messaging channels**
- No language switcher (`lang="en-US"`), but campaign copy is Hinglish.
- No WhatsApp link and no chatbot script found on the pages fetched. [Clove home](https://clovedental.in/)

#### 2. Sabka Dentist: https://sabkadentist.com/
**Scale and cities**
- About-section copy: "treated more 20,10,000 patients over the last 10 years in our 100 clinics". The hero says "16,00,000+ Smiles Transformed", which conflicts. [Sabka home](https://sabkadentist.com/)
- The branch list covers Ahmedabad (incl. Gandhinagar), Bangalore, Mumbai (incl. Thane, Navi Mumbai, Vasai-Virar), Nashik, Pune, Surat, Satara and Vadodara. My count of listed branch entries is about 110. [Sabka home](https://sabkadentist.com/)
- Footer: "TOTAL DENTAL CARE PRIVATE LIMITED – CIN … GST …", with the Goregaon East, Mumbai address. [Sabka home](https://sabkadentist.com/)

**Navigation**
- Main menu: **Dental Treatments** (Clear Aligners, Orthodontic Treatment (Braces), Dental Check-up, Dental Implants, Dentures, Root Canal Treatment, Teeth Scaling and Polishing, Teeth Cleaning, Teeth Whitening and Bleaching, Overdentures) | **Oral Health Guide** | **FAQs** | **Blogs** | **Book an Appointment** | **Careers**.
- Utility bar: "Find a Clinic | Book Appointment | Call Now !" (tel +91 92222 33111). [Sabka home](https://sabkadentist.com/)

**Hero**
- H1: **"Trusted Experts for Braces & Clear Aligners."**
- Sub-line: "16,00,000+ Smiles Transformed · Rated 4.8 ★ on Google · FREE Checkup, Estimate & Scan · 0% EMI starting ₹2,000/Month".
- CTA: **"Book a FREE Consultation"**. [Sabka home](https://sabkadentist.com/)

**Homepage sections, top to bottom** [Sabka home](https://sabkadentist.com/)
1. Hero.
2. "Lets boost your smile with Braces or Aligners!" tiles: Braces, Aligners, Teeth Whitening, Cosmetics.
3. Lead form: Full Name*, City* (Mumbai, Navi Mumbai, Thane, Pune, Ahmedabad, Surat, Bangalore, Other), Phone Number*. Buttons: "Book a Free Dental Check-up & Scan" and Reset.
4. "Straight Teeth Made Easy" (Clear Aligners, 0% EMI Options).
5. "A stich in time saves nine!" (typo in the original): FREE Dental Checkup, Dental Scaling, "SDprotect Annual Preventive Dental Plans".
6. "Health is Wealth! 0% EMI plans … NO COST EMI": Bajaj Finserv, FIBE, all major cards.
7. Animated counters (Patients, Clear Aligners, Braces, Root Canals, Implants). These read "0" in the static HTML.
8. "Why should you choose Sabka Dentist".
9. "Why Clear Aligners/Braces Are Needed", 4 benefit cards.
10. Blog cards, incl. "Sabka Dentist Is Now a Certified Invisalign® Provider".
11. Treatment list, plus "Treatment Prices" and "Pay Online" links.
12. Full branch directory.
13. Footer: About links, "Dentist in [city]" SEO pages, Oral Health Guide how-tos, "100 FAQs About Clear Aligners/Braces" posts.
14. Bottom bar: **Book an Appointment | Find a Clinic | Treatment Prices**.

**Booking**
- /contact/request-an-appointment/: "For a FREE Dental Consultation, please share your details below:", with Name, Phone, Email Id*, City, then "Book Now". 4 fields, no slot picker. [Sabka appointment](https://sabkadentist.com/contact/request-an-appointment/)
- Clinic finder: an Agile Store Locator map with "Use my location", sort by nearest and in-page directions. [Sabka find clinic](https://sabkadentist.com/contact/find-clinic/)
- **Price list is gated behind a lead form:** "To get our Special Offers/Discounts, and pricelist of all Dental Treatments, Please enter the following details:" (Name, Phone, Email, City). [Sabka price list](https://sabkadentist.com/complete-dental-treatment-pricing-list/)
- "Pay Online" links out to a razorpay.me payment page. [Sabka home](https://sabkadentist.com/)

**Treatment page (Root Canal)** [Sabka RCT](https://sabkadentist.com/dental-treatments/root-canal-treatment/)
- Long SEO article with a "Table of content", symptoms, procedure and FAQs, a sidebar form ("Talk to a Dentist Now!": Name, Phone*, Email*), and an "Expert's Opinion" block quoting Dental Directors.
- No price is shown.

**Doctors**
- The "Our Dentists" page has only 4 profiles: Dr. Zita Antao, Dr. Jena Shah, Dr. Mohini Bhandarkar, Dr. Pooja Telang Kamath.
- No qualifications or registration numbers are listed. One bio opens "Dr. Zita Antao is a seasoned business development professional…". [Sabka doctors](https://sabkadentist.com/doctors/)

**Visual design**
- theme-color **#FE5000** (orange). Dominant dark **#262332** (deep navy-aubergine). Accents **#E57200** (orange) and **#99C221** (lime green). [Sabka home](https://sabkadentist.com/)
- Fonts: **Montserrat** (43 declarations in the Elementor CSS) and **Open Sans** (Google Fonts). [Sabka Elementor CSS](https://sabkadentist.com/wp-content/uploads/elementor/css/post-35.css)
- Built with WordPress, Elementor and the 10Web builder. A "business-reviews-bundle" Google-reviews plugin is loaded. [Sabka home](https://sabkadentist.com/)
- No WhatsApp link, chatbot or language switcher found. [Sabka home](https://sabkadentist.com/)

#### 3. Apollo Dental (stands in for Apollo White Dental): https://apollodental.in/
**Status of the original site**
- apollowhitedental.com fails: WebFetch error "Host: www.apollowhitedental.com. is not in the cert's altnames: DNS:ded3887.inmotionhosting.com". [apollowhitedental.com](https://www.apollowhitedental.com/)
- A directory listing describes Apollo White Dental as "yet another Endeavour of the Apollo Group". [WhatClinic](https://www.whatclinic.com/dentists/india/bangalore/apollo-white-dental-studio)
- Apollo Dental's About page names Alliance Dental Care, the Apollo Hospitals–Trivitron Healthcare joint venture, as the operator. [Apollo Dental about](https://apollodental.in/about-us)

**Scale and cities**
- "dental vertical of … Apollo Hospitals … over 220+ Centres in 45 cities". Stats: "3000000+ Happy Patients · 1400+ Specialists · 45 Cities · 220+ Locations". [Apollo home](https://apollodental.in/)
- The "Our Presence" list spans 60+ place names and is weighted to the South and East (Chennai, Hyderabad, Bengaluru, Kolkata, many Tamil Nadu towns, plus New Delhi, Gurugram, Mumbai, Pune and others). The list mixes states with cities, e.g. "Andhra Pradesh", "Bihar", "Chhattisgarh". [Apollo home](https://apollodental.in/)

**Navigation**
- Main menu: **About Us | Specialties | Treatments | Dental Clinics | Our Doctors | Franchise | Blog | Select City**.
  - Specialties: Cosmetic Dentistry, Endodontics, General Dentistry, Implantology, Oral Surgery, Orthodontics, Pedodontics, Periodontics, Prosthodontics, plus treatments.
  - Treatments: Fillings, RCT, Braces & Aligners, Bridges, Hybrid Dentures, Kids Dentistry, Mouth Ulcers, Laser Gum Treatment, Implants, All On 4, All On 6, Full Mouth Implants, Crowns, Laser Dentistry, GBT Cleaning, Laser Teeth Cleaning, Contact-less Screening, 3D Digital Screening, Preventive Dentistry.
- Header also has search and toll-free 18001020288. [Apollo home](https://apollodental.in/)

**Homepage sections, top to bottom** [Apollo home](https://apollodental.in/)
1. On page load: a **modal (`$('.homemodalpopup').modal('show')`) "What Are You Looking For? Book Doctor Appointment / Free Assessment"**, and a **browser geolocation request** (`navigator.geolocation.getCurrentPosition`).
2. Banner slider with separate desktop and mobile images (e.g. "Dental Ranking", "Aligners", a Tirupur clinic-launch banner, "Dental USP", "RCT").
3. Three tiles: Locate Clinic ("Visit Now"), Find A Dentist ("Dental Experts"), Dental Tourism ("Book Now").
4. Our Specialities (9).
5. Our Doctors carousel. Each card shows qualification (e.g. "BDS, MDS - Oral & Maxillofacial Surgery"), specialty, "30 Years Experience", clinic and "Book Appointment". The carousel has many duplicates; Dr. Sanketh Reddy and Dr. Avinash Reddy each appear about 5 times. One card shows "**DCI Reg no: A12962**".
6. "AI Powered Oral Screening by Logy AI" banner.
7. About block listing "LASERS … digital X-rays … dental microscopes … CAD-CAM crown machines from Germany, Cone Beam CT".
8. Stats.
9. "Our Patients Speaks". Text testimonials labelled "Google Reviews ( )" with an empty rating. The same review text appears under two different names, and there is mojibake ("â€“").
10. Our Blogs.
11. Awards (3 logos, no captions in the HTML).
12. Our Presence.
13. Footer.
14. Fixed bottom bar: **Appointment | Call US | WhatsApp (wa.me/917066028645) | Locations**.
15. "Request an Appointment" form: Name*, Phone*, City*, then Submit.

**Clinic locator (/our-clinics)**
- State → City → Location dropdowns. Each clinic card shows address, phone, hours, "**92 % Patient Satisfaction Score**" and "**Google Reviews (4.6)**", plus a map link.
- The HTML also contains 401 instances of "Google Reviews (0)". [Apollo clinics](https://apollodental.in/our-clinics)

**Doctor page**
- "Dr. Shafath Ahmed – Dentist - 27+ Years Experience – Chennai, Ashok Nagar – Mon to Sat : 5:00 PM to 8:00 PM – Book an Appointment – Call: 1800-102-0288".
- The "About Dr. Shafath Ahmed" section is empty in the HTML. FAQ block below it. [Apollo doctor](https://apollodental.in/chennai/ashok-nagar/doctors/dr-shafath-ahmed)

**Treatment page (Root Canal)**
- Short: What is RCT, Signs, Benefits, Procedure, Aftercare. No price. [Apollo RCT](https://apollodental.in/treatment/root-canal-treatment-rct)
- The "Our Implant Pricing" page linked from the menu is **blank**, and its title reads "Our Implant Pricing | Apollo Spectra" (wrong brand). [Apollo implant pricing](https://apollodental.in/page/our-implant-pricing)

**Language and chat**
- **GTranslate widget** with languages en, te, hi, ta, kn, mr, bn, pa, gu, ml, ar, ur. This is the only site of the six with a language switcher. [Apollo home](https://apollodental.in/)
- A Kenyt chatbot script is loaded. [Apollo home](https://apollodental.in/)

**Visual design**
- Teal **#35A8C4** (most used), dark teal **#137B9A**, **#0082A1**, amber accent **#FDB92F**, orange **#F37121**. [Apollo CSS](https://apollodental.in/css/style.css), [Apollo main CSS](https://apollodental.in/css/main.css)
- Fonts: **Poppins** (Google Fonts 200–800), Roboto, Open Sans, Raleway. [Apollo CSS](https://apollodental.in/css/style.css)
- Stack: Bootstrap 4.3, Font Awesome 4.7, Owl Carousel 1.3.3. [Apollo home](https://apollodental.in/)

#### 4. FMS Dental: https://www.fmsdental.com/
**Scale and cities**
- "13 clinics across Hyderabad, Secunderabad and Kochi". The network includes "2 International centers, 10 multi-specialty clinics, a dental hospital, an in-patient facility, 24-hour emergency dental services and a CAD-CAM-supported digital dental laboratory". Established 1993. "150+ MDS-qualified specialists", "70+ national and international awards". [FMS home](https://www.fmsdental.com/)
- This is a 2-city regional group, not a national chain. I kept it because the brief named it.

**Navigation**
- Top bar: 📞 +91 40 2222 1111 | Locations | Book Appointment.
- Main menu:
  - **About Us**: Core Values, Dr. PP Reddy The Chairman, Dr. Shailaja Reddy Vice Chairman, The Evolution, Vision & Mission, The FMS Dental Lab, Our College, Social Concern.
  - **Specialties**: a mega-menu of 11 specialties, each with sub-treatments, e.g. Dental Implants → Single Tooth, All-on-4, All-on-6, Zygomatic, Pterygoid, "Dental Implant Cost in Hyderabad", Teeth in a Day, Basal, Immediate Loading, Bone Grafting, Sinus Lift, CBCT Guided Implant Surgery.
  - **Our Clinics**: 13 clinics, each labelled with its "Est." year, e.g. "Punjagutta Est. 1993".
  - **Team FMS**: by specialty.
  - **Dental Tourism**.
  - **More**: Patient Testimonials, Before & After Gallery, FAQs, Payment & Empanelments, Customer Reviews, Awards, Career, Blog.
  - **Book Appointment**. [FMS home](https://www.fmsdental.com/)

**Hero**
- The H1 is a long SEO string: "Best Dental Clinic in Hyderabad, India - FMS DENTAL Where Top Dental Specialists for Dental Implants & Cosmetic Dentistry are available".
- Below it are four tiles: Book Your Appointment / Talk to a Specialist (E-consultation) / Find a Dentist / Dental Tourism.
- The FMS International Dental Center block has an **autoplay muted clinic video** (`international_dentalclinic.mp4`), the full address, opening hours, "Get Directions ↗ / Call ↗ / Book Appointment ↗", and real centre photos. [FMS home](https://www.fmsdental.com/)

**Homepage sections**
- The text extract runs to about 1,270 lines. Main sections, in order: [FMS home](https://www.fmsdental.com/)
  1. Senior-dentist leadership.
  2. Stats band: "30+ Years · 13 Clinics · 150+ MDS Specialists · 70+ Awards · **4.8/5 4,847+ verified Google reviews**".
  3. Callback form.
  4. Accreditation ticker.
  5. Five verticals.
  6. 12 specialties.
  7. Awards list.
  8. Accreditations.
  9. Press.
  10. Advanced procedures.
  11. General Anaesthesia and Conscious Sedation.
  12. Sterilization.
  13. Dentists organised by specialty.
  14. In-house lab.
  15. Hospital dentistry (OT, in-patient ward, emergency).
  16. Equipment.
  17. Research and education.
  18. USD cost comparison table.
  19. Dental-tourism steps.
  20. International testimonials.
  21. "Real Patients. Real Smiles." videos.
  22. News.
  23. FAQ.
  24. Footer.
- Homepage callback form: Your Name, Mobile Number, Preferred Clinic (13 options), "What do you need help with?" (Dental Implants / Missing Teeth, Smile Makeover, Braces or Clear Aligners, Root Canal / Tooth Pain, Gum Treatment, Full Mouth Rehabilitation, Jaw Pain / TMJ, Children's Dentistry, General Check-up & Cleaning, Others). CTA "Request Callback", with "Same-day slots available at most clinics" and "Your information is kept confidential…". [FMS home](https://www.fmsdental.com/)

**Booking page (/appointment-booking/)** [FMS booking](https://www.fmsdental.com/appointment-booking/)
- **8 fields:** Full Name ("without dots only space"), Phone Number ("without space"), Email, Preferred Branch, Date, Time, "How did you know about our practice" (Web Site / Internet / Radio/Television / Post Card / News Paper / Referred / Others), Query. Button "send!".
- Date and time are free-entry inputs. There is no live availability.
- The page also covers working hours, "0% interest free loans … from Bajaj Finserv", and "direct billing support with major public and private sector companies and insurance providers".

**Accreditation and awards**
- "NABH Accredited Hospital", "ISO 9001:2015 & 45001:2018", "9 Years Times Best Dental Clinic", "IMTJ International Dental Clinic of the Year", "#1 in India — Global Clinic Rating", "OSHA-Compliant Infection Control". [FMS home](https://www.fmsdental.com/)
- The sterilisation section mentions "ZERO BACTERIA ZONE" and "Each branch has its own sterilization unit with Class B Autoclaves". [FMS home](https://www.fmsdental.com/)

**Doctor profile (Dr. Shailaja Reddy)** [FMS doctor](https://www.fmsdental.com/dr-shailaja-reddy/)
- Shows "**Reg. No. A-10829**", "BDS, Manipal Academy of Higher Education; PG Diploma in Oral Implantology", ICOI fellowship, "Implants placed 25,000+", "Documented implant success rate 98.6%" and "Patients from 40+ countries".

**Prices (RCT cost page)** [FMS RCT cost](https://www.fmsdental.com/root-canal-treatment-cost-price/)
- Itemised table: Standard RCT anterior "₹5,500 onwards", premolar or molar "₹6,000 onwards", Microscopic RCT "₹13,000 onwards", Re-RCT "₹8,000 onwards", Post-RCT Zirconia crown "₹10,000 – ₹14,000", with number of visits.
- Hero badges: "Painless Procedure · Single Sitting Available · Microscopic RCT · CBCT 3D Diagnosis · Board-Certified Endodontists Only".
- The page contradicts itself: elsewhere it says retreatment "₹7,500 onwards" and crown "₹9,000–₹14,000", and the header says "50+ Awards" against the homepage's 70+.
- The homepage has a USD table, e.g. "Dental Implant (per tooth) $389 – $671" against US "$3,500 – $6,000". [FMS home](https://www.fmsdental.com/)

**Payments**
- "Credit or Debit cards · Financing options with 0% EMI · Credit facility for our Empaneled / Insurance patients", plus a list of empanelled PSU and government organisations. [FMS payments](https://www.fmsdental.com/payments-empanelments/)

**Chat and WhatsApp**
- Tawk.to live-chat embed and a WhatsApp link (api.whatsapp.com, phone 918885060770). [FMS home](https://www.fmsdental.com/)

**Visual design**
- Navy **#081726** (228 uses), gold **#E8B96A** (178), white. Secondary navy **#102B40**, light gold **#F3CD8A**.
- Fonts: **Inter**, **Manrope**, **Fraunces** (serif) or Georgia, and Poppins in Elementor widgets. [FMS home](https://www.fmsdental.com/)
- Scope: the site also promotes "FMS SKIN & HAIR – FMS Sculpt", and the OMFS menu includes Dermal Fillers, Nose Correction and Lip Lengthening. [FMS home](https://www.fmsdental.com/)

#### 5. Partha Dental: https://parthadental.com/
**Scale and cities**
- Claims "South India's Largest Dental Chain With 120+Clinics Across 4 States" and "120+ clinics, 300+ expert doctors, and 15 lakh+ happy patients across Telangana, Andhra Pradesh, Karnataka, and Tamil Nadu". [Partha home](https://parthadental.com/)
- The About page says "130+ clinics", which conflicts. [Partha about](https://parthadental.com/about-partha-dental-hair-clinic/)
- Brand on the site: "Partha Dental, Skin & Hair Clinic". [Partha home](https://parthadental.com/)

**Navigation**
- Top bar: tel 8019550000 · online@parthadental.com.
- Main menu: **Home | Treatments ▾ | Locations ▾ | Contact Us | Patient Safety**, plus social icons and **Book Appointment**.
  - Treatments ▾ has two branches:
    - Dental Care ▾: Orthodontics, Prosthodontics, Cosmetic Dentistry, Periodontics, Oral & Maxillofacial, Endodontics, General Dentistry. Each has sub-items, e.g. Prosthodontics → Dentures, Hybrid Denture, Dental Crown, Full Mouth Dental Implants, Dental Implants.
    - **Hair Care ▾**: Anti Hair Fall, Anti Dandruff, Hair Transplantation, Hair Patch.
  - Locations ▾: Andhra Pradesh, Hyderabad, Karnataka, Telangana, Tamil Nadu.
- Floating buttons: **Call Us | WhatsApp Us | Book Appointment**, and an "ENQUIRY" link to WhatsApp. [Partha home](https://parthadental.com/)

**Homepage sections, top to bottom** [Partha home](https://parthadental.com/)
1. The H1 is literally "**Home**". Image slider (image alt text "dummy") with overlays "Partha Dental Near You – Visit Now" and "Smile Transformations – Book Now".
2. Google badge: "**Verified · 3 Lakh+ Happy Reviews · Rated 4.9/5**". This is word-for-word the same as Clove's badge.
3. "Treatments at Partha Dental" icon carousel: Invisalign Aligners, Dental Implants, Partha Aligners, Kids Dentistry, Smile Makeover, Root Canal, Laser Dentistry, Crowns, Dentures, Braces, Teeth Whitening, Tooth Decay.
4. "Partha Dental Near You": State → City selector that reveals the address.
5. "**Book Free Consultation**" form, **7 fields**: First Name, Last Name, Phone, Email, Location (state), Branch, Captcha. Button "Submit Now", followed by a long TRAI/NDNC consent paragraph.
6. "Smiles Across South India – Stories of Happy Patients" video testimonials with name, treatment and city.
7. "Powered by the Latest in Dental Technology": a strip of brand logos plus IDA.
8. About section and animated counters.
9. FAQ (8 questions). Covers hours "7 days a week, from 9:00 AM to 9:00 PM"; payments "cash, credit/debit cards, UPI, net banking … EMI"; safety "Class B autoclave … HEPA air purification"; imaging "OPG X-Rays, Digital RVG, Intraoral Scanners (Aligners) and 3D CBCT".
10. Footer.

**Booking page (/make-an-appointment/)**
- H1: **"UP to 50% Off on Partha Aligners!"**, then "Get an instant call back" with the same 7-field form. No slot picker. [Partha appointment](https://parthadental.com/make-an-appointment/)

**Treatment page (Root Canal)**
- Generic article: structure of a tooth, 6-step procedure, consequences, post-treatment care, FAQ.
- It claims skipping RCT may lead to "heart disease and stroke".
- No ₹ figure in the extracted text, although the page title says "Cost". [Partha RCT](https://parthadental.com/root-canal-treatment-rct/)

**Trust content**
- Patient Safety page: a sterilisation protocol (30-min disinfectant soak, ultrasonic cleaner, sealed pouches, autoclave "15 minutes at 121 °C or 3 minutes at 134 °C", UV storage cabinets), an embedded YouTube video, and an outdated "Covid Protocol" section. [Partha safety](https://parthadental.com/patient-safety-partha-dental-clinic/)
- About page lists government cashless empanelments (EHS Telangana, EHS AP, ECHS, Arogya Bhadratha (SPF), APGENCO, Govt Reimbursement AP and Telangana) and equipment (intraoral cameras, RVG/OPG, autoclaves). [Partha about](https://parthadental.com/about-partha-dental-hair-clinic/)
- No "Our Doctors" page in the navigation.

**Chat and analytics**
- Tawk.to chat, the Interakt WhatsApp platform, and Microsoft Clarity. [Partha home](https://parthadental.com/)

**Visual design**
- Dark brown **#432514** (63 uses) / #432614 and orange **#F27822** (46) / #F27922, which are also set as Elementor global colours. White. [Partha home](https://parthadental.com/), [Partha Elementor kit](https://parthadental.com/wp-content/uploads/elementor/css/post-15916.css)
- Fonts: **Montserrat** and **Open Sans** (self-hosted Google Fonts); the Elementor kit default is Roboto / Roboto Slab. Icons are PNG files ("web page icons final …"). [Partha home](https://parthadental.com/)

#### 6. Dentzz Dental: https://www.dentzz.com/
**Scale and cities**
- The Locations page lists Dubai (JLT), **Mumbai – Bandra, Mumbai – Khar, New Delhi – Defence Colony**. That is 3 Indian centres in 2 cities. [Dentzz locations](https://www.dentzz.com/locations)
- "Our team comprises over 100 doctors … We would be pleased to provide their credentials upon request." "Since 2006". [Dentzz home](https://www.dentzz.com/)
- This is a boutique chain, not a mass chain. I kept it because it is live and was named in the brief.

**Navigation**
- **Dental Implants | Smile Makeovers | Technology ▾** (CEREC, 3D CT Scan, Laser Dentistry, T-Scan, Teeth in a Day, Digital Smile Design) **| Awards | Testimonials | Locations | Contact Us | BOOK AN APPOINTMENT**.
- The page title has a typo: "Expert Dentists at Dentz". [Dentzz home](https://www.dentzz.com/)

**Hero**
- H1: **"Recognised as the Best Asian HealthCare Brand in Dentistry."** CTA: **"BOOK AN APPOINTMENT"**. Background is an .mp4 video. [Dentzz home](https://www.dentzz.com/)

**Homepage sections, top to bottom** [Dentzz home](https://www.dentzz.com/)
1. Hero.
2. About Us.
3. **Celebrity testimonials**: Brett Lee ("everything is sterilized"), Daisy Shah, Zaheer Khan.
4. Our Services: "Perfecting the craft of dental implants" and "Smile Makeover Specialists".
5. "Our Boutique Centres".
6. Team, 5 profiles, e.g. "Dr. Karishma Jaradi Celebrity Cosmetic Dentist … Trained in England" and "Dr. Prakriti Mahindra … Masters in Oral and Maxillofacial Surgery from the University of Glasgow".
7. "Take a tour of our exquisite centres – TAKE A VIRTUAL TOUR".
8. Awards.
9. Footer with "ISO 9001:2015 Certified" and "S. J. Healthcare Pvt. Ltd.".

**Booking**
- 4 fields: Name*, Your Number*, Your Email*, "Appointment For" (Smile Makeover Consultation / Dental Implants Consultation / Other / Not sure yet). Copy: "our team will get in touch". No slot picker, no WhatsApp, no chat. [Dentzz appointment](https://www.dentzz.com/appointment)

**Treatment page (Dental Implants)**
- Benefits, "International Quality Standards", "In-house 3D CBCT Scan", "Time Frame" (Immediate Implants etc.). No prices or EMI. [Dentzz implants](https://www.dentzz.com/dental-implants)
- The Technology page has almost no text in its static HTML. [Dentzz technology](https://www.dentzz.com/technology)

**Awards and press**
- Times Health "Ranked No. 1 dental clinic in Mumbai/Delhi" over multiple years, "India's Best Dental Clinic Chain at India Health Awards 2024", Vogue India (June 2024), "Asia's Best Healthcare Brand - Dentistry" (2017). [Dentzz awards](https://www.dentzz.com/awards-and-press)

**Visual design**
- Gold **#AA8453** (84 uses), charcoal **#282828** / #1B1B1B, green accent **#68C364**.
- Fonts: **Libre Caslon Display** (serif headings), **Outfit** (sans body); Playfair Display and Urbanist are also loaded.
- The root element carries `lang="zxx"`, a template leftover meaning "no linguistic content". [Dentzz CSS](https://www.dentzz.com/css/style-new.css), [Dentzz home](https://www.dentzz.com/)

### Inferences
**Hero imagery types** (inferred from image file names and alt text, not screenshots)
- Clove: promo-offer banners plus celebrity (Amitabh Bachchan) campaign stills; real doctor headshots further down.
- Sabka: text-led hero with graphic and product imagery.
- Apollo: designed marketing banners in separate desktop and mobile versions.
- FMS: real centre photos and an autoplay clinic video, with founder portraits.
- Partha: slider images with "dummy" alt text plus clip-art PNG icons.
- Dentzz: background video, real centre interiors and celebrity patients.

**Overall feel**
- Clove: warm "consumer healthcare brand". Mostly medical, but with clear funnel elements (memberships, offers, celebrities).
- Sabka: salesy, an orthodontics and EMI funnel.
- Apollo: dated corporate-hospital look with QA debt.
- FMS: luxury-clinical hospital, very SEO-heavy and dense.
- Partha: salesy regional chain, with dental and hair offerings mixed together.
- Dentzz: luxury boutique.

**Mobile signals**
- Every site sets a viewport meta tag.
- Clove, Apollo and Sabka ship fixed bottom action bars in their HTML; Partha ships floating Call/WhatsApp/Book buttons. Apollo serves separate mobile banner images.
- Whether each bar shows only on mobile was not visually verified.

**Language**
- Only Apollo offers machine translation (GTranslate, 12 languages). Clove uses Hinglish in campaign copy only. No site has hand-written Hindi or regional-language pages.

**Patterns shared by Clove and Partha**
- Word-for-word identical review badge ("Verified · 3 Lakh+ Happy Reviews · Rated 4.9/5").
- Near-identical brown and orange palettes (Clove #462512/#F58420; Partha #432614/#F27922).
- This suggests a shared template or agency, or simple copying. I found no evidence of shared ownership, and a search for a Clove–Partha acquisition returned nothing.

**Standouts worth copying**
- Clove:
  - "How can we help you today?" need-based entry (symptom or goal tiles, then Continue).
  - Price *range* plus caveat on treatment pages.
  - "Root canal vs filling vs extraction" decision content.
  - Treatment type cards.
  - City-specific treatment pages.
  - OTP-verified slot booking.
  - Persistent 4-button bottom bar.
- FMS:
  - Doctor registration number and verifiable credentials on profiles.
  - Itemised price table with number of visits.
  - Accreditation ticker next to the form.
  - Concern dropdown in the callback form.
  - Clinic "Est." years.
  - Team organised by specialty.
- Apollo:
  - Doctor cards with degree, specialty, years of experience, clinic and a per-doctor "Book Appointment" button.
  - Per-clinic hours, satisfaction score and Google rating.
  - Language switcher.
- Sabka: store locator with "Use my location".
- Partha: concrete sterilisation protocol, written step by step with temperatures.
- Dentzz: restrained luxury typography, virtual tour.

**Anti-patterns to avoid**
- Contradictory numbers: Clove (1000+ vs 1700+ doctors; 50K vs 3.5L RCTs), Sabka (16L vs 20.1L patients), Partha (120+ vs 130+ clinics), FMS (50+ vs 70+ awards; inconsistent prices).
- CAPTCHA on every short form (Clove, Partha).
- Raw SQL leaking into the UI (Clove).
- A modal plus a geolocation prompt on page load (Apollo).
- Blank or mis-branded pages (Apollo, "Apollo Spectra").
- Duplicate doctor cards (Apollo) and empty review stars (Apollo).
- Price list gated behind a lead form (Sabka).
- Discount headline as the H1 of the booking page (Partha).
- "dummy" alt text and an H1 of "Home" (Partha).
- Outdated COVID section (Partha).
- Unrelated hair and skin services in the dental navigation (Partha, FMS).
- An 8-field booking form with marketing-attribution questions (FMS).
- A 1,200+ line homepage (FMS).
- Credentials "upon request" (Dentzz).

**Scores out of 10** (my judgement, in the order medical credibility / ease of use / modern visual design)

| Chain | Medical credibility | Ease of use | Modern visual design |
|---|---|---|---|
| Clove | 7 | 8 | 7 |
| Sabka Dentist | 4 | 6 | 5 |
| Apollo Dental | 6 | 4 | 4 |
| FMS | 9 | 5 | 7 |
| Partha | 4 | 6 | 4 |
| Dentzz | 6 | 6 | 8 |

### Gaps
- I couldn't take rendered screenshots, because the shared in-app browser was being driven by other agents. So these are not visually verified:
  - Exact hero layouts and photo style (stock vs real).
  - Whether the bottom bars show only on mobile.
  - Popup timing.
  - The real-device mobile experience.
- Clove's time-slot list is built by JavaScript. I confirmed the slot code exists (`availableTimes`, `time_slot`) but did not see live slots.
- I couldn't extract Sabka's Elementor global colour variables; its kit CSS returned no `--e-global-color` values. Its palette comes from theme-color and the most-used hex codes.
- Dentzz's Technology page and parts of its homepage appear to load content with JavaScript, so its technology claims come from nav labels and the implants page only.
- I could not independently verify any chain's branch counts, patient numbers, Google rating claims or award claims. All figures are the sites' own.
- I did not find a public announcement formally linking the "Apollo White Dental" brand to "Apollo Dental". The link rests on the shared operator (Alliance Dental Care / Apollo Group) and the dead old domain.

---

## Q2. Which components are common across all chains (the "baseline" a patient expects)?

### Takeaway
Every one of the six sites has:
- A click-to-call number in the header.
- A "Book Appointment" CTA in the header.
- A short lead form (name and phone, usually city or branch).
- A treatments menu.
- A location list or locator.
- Patient testimonials.
- Some form of doctor or team showcase.

Nearly all (5 of 6) also have stats counters, FAQs, a blog, and sterilisation or technology messaging. Several (4 of 6) mention EMI. WhatsApp (3 of 6), live chat (3 of 6), transparent prices (2 of 6), a language switcher (1 of 6) and true online slot booking (1 of 6) are differentiators, not baseline.

### Cited Findings
**Call and book CTAs in the header (6/6)**
- Clove: "Call Us" dropdown plus "Book Appointment". [Clove](https://clovedental.in/)
- Sabka: "Call Now !" plus "Book Appointment". [Sabka](https://sabkadentist.com/)
- Apollo: toll-free 18001020288 plus "Appointment". [Apollo](https://apollodental.in/)
- FMS: +91 40 2222 1111 plus "Book Appointment". [FMS](https://www.fmsdental.com/)
- Partha: 8019550000 plus "Book Appointment". [Partha](https://parthadental.com/)
- Dentzz: "BOOK AN APPOINTMENT" plus +919819916333 in the footer. [Dentzz](https://www.dentzz.com/)

**Short lead form (6/6)**
- Typically 3–4 fields: Clove 4 incl. captcha [Clove](https://clovedental.in/); Sabka 3 [Sabka](https://sabkadentist.com/); Apollo 3 [Apollo](https://apollodental.in/); FMS 4 [FMS](https://www.fmsdental.com/); Dentzz 4 [Dentzz appt](https://www.dentzz.com/appointment).
- Partha is the outlier at 7 fields. [Partha](https://parthadental.com/)

**Location list or locator (6/6)**
- Clove city dropdown and /dentist-near-me [Clove](https://clovedental.in/); Sabka store locator [Sabka locator](https://sabkadentist.com/contact/find-clinic/); Apollo State→City→Location [Apollo clinics](https://apollodental.in/our-clinics); FMS 13-clinic menu [FMS](https://www.fmsdental.com/); Partha State→City [Partha](https://parthadental.com/); Dentzz embedded maps [Dentzz locations](https://www.dentzz.com/locations).

**Testimonials (6/6)**
- Video: Clove "Patient Speaks" [Clove](https://clovedental.in/); Partha "Smiles Across South India" [Partha](https://parthadental.com/); FMS "Real Patients. Real Smiles." [FMS](https://www.fmsdental.com/).
- Text: Apollo "Our Patients Speaks" [Apollo](https://apollodental.in/); Sabka blog case studies [Sabka](https://sabkadentist.com/).
- Celebrity: Dentzz (Brett Lee, Daisy Shah, Zaheer Khan) [Dentzz](https://www.dentzz.com/).

**Google rating claim (4/6)**
- Clove "Rated 4.9/5 … 3 Lakh+" [Clove](https://clovedental.in/); Sabka "Rated 4.8 ★ on Google" [Sabka](https://sabkadentist.com/); FMS "4.8/5 4,847+ verified Google reviews" [FMS](https://www.fmsdental.com/); Partha "Rated 4.9/5" [Partha](https://parthadental.com/).
- Apollo shows per-clinic Google ratings. [Apollo clinics](https://apollodental.in/our-clinics)

**Doctor or team showcase**
- Clove (BDS/MDS, years of experience, bio pages) [Clove doctor](https://clovedental.in/clove-dental-doctors/supriya-kumar-roy); Apollo (degree, years, clinic) [Apollo](https://apollodental.in/); FMS (registration number, degrees) [FMS doctor](https://www.fmsdental.com/dr-shailaja-reddy/); Sabka (4 thin bios) [Sabka doctors](https://sabkadentist.com/doctors/); Dentzz (5 bios, foreign training) [Dentzz](https://www.dentzz.com/).
- Partha has no doctor directory in its navigation. [Partha](https://parthadental.com/)

**EMI or financing messaging (4/6)**
- Clove "Flexible EMI options" [Clove RCT](https://clovedental.in/specialties/root-canal-treatment); Sabka "0% EMI starting ₹2,000/Month", Bajaj Finserv, FIBE [Sabka](https://sabkadentist.com/); FMS Bajaj Finserv 0% EMI [FMS booking](https://www.fmsdental.com/appointment-booking/); Partha "easy EMI options" [Partha](https://parthadental.com/).

**Sterilisation messaging (5/6 with explicit protocol copy)**
- Clove "10X safety protocols … 4-step" [Clove](https://clovedental.in/); FMS "Class B Autoclaves … OSHA" [FMS](https://www.fmsdental.com/); Partha (step-by-step protocol) [Partha safety](https://parthadental.com/patient-safety-partha-dental-clinic/); Dentzz (only via a testimonial: "everything is sterilized") [Dentzz](https://www.dentzz.com/).
- Apollo emphasises equipment rather than sterilisation [Apollo](https://apollodental.in/). Sabka: none found.

**WhatsApp (3/6)**
- Apollo [Apollo](https://apollodental.in/), FMS [FMS](https://www.fmsdental.com/), Partha [Partha](https://parthadental.com/).
- Live chat: FMS Tawk.to, Partha Tawk.to, Apollo Kenyt (same sources).

**Prices shown openly (2/6)**
- Clove ranges [Clove RCT](https://clovedental.in/specialties/root-canal-treatment) and FMS itemised [FMS RCT cost](https://www.fmsdental.com/root-canal-treatment-cost-price/).
- Sabka gates its price list behind a form [Sabka prices](https://sabkadentist.com/complete-dental-treatment-pricing-list/). Apollo's pricing page is blank [Apollo pricing](https://apollodental.in/page/our-implant-pricing).

### Inferences
- The patient-expected baseline is: phone plus Book CTA always visible; a 3-field callback form (name, phone, city or branch); a branch finder; a treatment menu with one page per treatment; testimonials; doctor cards showing degree (BDS/MDS) and years of experience; big-number trust stats; and a hygiene or sterilisation claim.
- EMI messaging is close to baseline for orthodontics and implants in India.
- A new clinic site can beat the chains on four things:
  1. Honest, consistent numbers.
  2. Open price ranges.
  3. Registration numbers on doctor profiles.
  4. Real slot booking without CAPTCHA friction.

### Gaps
- I didn't systematically check FAQ or blog presence on Dentzz beyond its nav, which has no blog link. Before/after galleries were found only in FMS's nav ("Before & After Gallery"); I did not open them.

---

## Q3. Which chain has the best booking flow, and why?

### Takeaway
**Clove Dental has the best booking flow.** It is the only chain where a patient can book online end to end: city and mobile with OTP, then clinic, date and time slot, then name. It also offers a need-based entry point ("How can we help you today?"), a persistent bottom action bar, and same-day booking. All the other chains collect a callback request and leave the booking to a phone call. FMS comes second: it asks for preferred branch, date and time, but has no live availability and asks for 8 fields.

### Cited Findings
- Clove's 3-step flow:
  1. "Enter Location & Details" (City, Mobile, Send OTP / Verify OTP).
  2. "Select Clinic & Slot" (clinic select plus date, with time-slot code).
  3. "Personal Details" (Full Name*, optional Email).
  Meta: "Book a same-day dental appointment online". [Clove appointments](https://clovedental.in/appointments)
- Clove's homepage has an intent selector (Regular Check-up / Dental Implants / Kids Dentistry / Braces & Aligners / Follow Appointment / Tooth Pain / Tooth Cleaning / Emergency Care, then "Continue") and a bottom bar (Book Appointment | Find Clinics | Dental Health Plan | Instant Callback). [Clove home](https://clovedental.in/)
- Clove's weaknesses:
  - Image CAPTCHA on its short forms. [Clove home](https://clovedental.in/)
  - Consent checkbox reads "… even if my number is on DND". [Clove appointments](https://clovedental.in/appointments)
  - Visible SQL text in the clinic dropdown markup. [Clove appointments](https://clovedental.in/appointments)
- FMS: 8 fields (Name, Phone, Email, Preferred Branch, Date, Time, "How did you know about our practice", Query) and button "send!". It promises same-day appointments. [FMS booking](https://www.fmsdental.com/appointment-booking/)
- FMS's homepage callback form adds a "What do you need help with?" concern dropdown and the reassurance line "Same-day slots available at most clinics". [FMS home](https://www.fmsdental.com/)
- Apollo: 3-field "Request an Appointment" (Name, Phone, City). Each doctor card has its own "Book Appointment" button, and doctor pages show consulting hours (e.g. "Mon to Sat : 5:00 PM to 8:00 PM"). On page load, though, it fires a modal and a geolocation prompt. [Apollo home](https://apollodental.in/), [Apollo doctor](https://apollodental.in/chennai/ashok-nagar/doctors/dr-shafath-ahmed)
- Sabka: 3–4 field callback form ("Book Now" / "Book a Free Dental Check-up & Scan"), no date or slot. [Sabka appointment](https://sabkadentist.com/contact/request-an-appointment/)
- Partha: 7 fields incl. CAPTCHA, under a "UP to 50% Off on Partha Aligners!" headline. WhatsApp pre-filled message: "Hey, I want to book an appointment." [Partha appointment](https://parthadental.com/make-an-appointment/), [Partha home](https://parthadental.com/)
- Dentzz: 4 fields with an "Appointment For" selector, followed by "our team will get in touch". [Dentzz appointment](https://www.dentzz.com/appointment)

### Inferences
- The ideal pattern combines the best parts of each site:
  - Clove's need-based entry plus OTP-verified slot picker.
  - FMS's "concern" dropdown and "same-day slots" reassurance.
  - Apollo's per-doctor booking with visible consulting hours.
  - A one-tap WhatsApp alternative (Apollo, FMS, Partha).
  - No CAPTCHA (use OTP or invisible bot checks instead).
  - No marketing-attribution fields, and no DND-override consent wording.
- In Indian chain sites, a callback form is the norm because call centres convert leads by phone. A genuine slot picker is a real differentiator.

### Gaps
- I didn't complete a booking on any site (that would mean submitting forms and personal data), so post-submit behaviour is unverified: SMS or WhatsApp confirmations, reminders, reschedule links.

---

## Q4. Which chain feels most like a trustworthy medical provider vs a sales funnel?

### Takeaway
**FMS Dental reads most like a medical provider.** It shows NABH and ISO accreditation, doctor registration numbers, specialist-only claims, itemised prices with visit counts, hospital infrastructure, and a team organised by specialty. Its weaknesses are award inflation, an exhausting SEO homepage, and price figures that disagree across pages.

**Sabka Dentist and Partha read most like sales funnels.** Both lead with FREE, EMI and discount offers. Sabka gates its price list behind a lead form and has thin doctor bios. Partha puts a discount headline on its booking page and sells hair care alongside dentistry.

**Clove sits in the middle.** It is clinically rich (endodontist-led copy, price ranges, BDS/MDS bios, technology and safety pages) but wrapped in consumer marketing: celebrity campaigns, paid membership plans, Miss Universe tie-ins and callback popups.

**Dentzz feels premium rather than salesy,** but leans on celebrity and award claims. **Apollo** borrows hospital-brand credibility but undermines it with broken and duplicate content.

### Cited Findings
- **FMS, medical signals:**
  - "NABH Accredited Hospital", "ISO 9001:2015 & 45001:2018", "OSHA-Compliant Infection Control". [FMS home](https://www.fmsdental.com/)
  - "Reg. No. A-10829", degrees and institution, and a "Documented implant success rate 98.6%". [FMS doctor](https://www.fmsdental.com/dr-shailaja-reddy/)
  - "Board-Certified Endodontists Only", plus an itemised RCT price table. [FMS RCT cost](https://www.fmsdental.com/root-canal-treatment-cost-price/)
  - Operation theatre, in-patient ward, emergency. [FMS home](https://www.fmsdental.com/)
- **FMS, counter-signals:** "Ranked No. 1 … (Global Clinic Rating)", "Best Website of the Year" listed among its awards, and inconsistent award counts (50+ vs 70+). [FMS home](https://www.fmsdental.com/), [FMS RCT cost](https://www.fmsdental.com/root-canal-treatment-cost-price/)
- **Sabka, funnel signals:**
  - Hero "FREE Checkup, Estimate & Scan · 0% EMI starting ₹2,000/Month". [Sabka](https://sabkadentist.com/)
  - Price list behind a form ("To get our Special Offers/Discounts, and pricelist…"). [Sabka prices](https://sabkadentist.com/complete-dental-treatment-pricing-list/)
  - Doctor bio opening "seasoned business development professional". [Sabka doctors](https://sabkadentist.com/doctors/)
- **Partha, funnel signals:**
  - Booking page H1 "UP to 50% Off on Partha Aligners!". [Partha appointment](https://parthadental.com/make-an-appointment/)
  - Hair Care in the main Treatments menu; review badge identical to Clove's. [Partha](https://parthadental.com/)
  - Fear-based claim that skipping RCT may cause "heart disease and stroke". [Partha RCT](https://parthadental.com/root-canal-treatment-rct/)
- **Clove, both sides:**
  - Medical: price range "₹ 5,500 - 12,500*" with a clinical caveat, an "Expert Endodontists" section, and a 6-type RCT taxonomy. [Clove RCT](https://clovedental.in/specialties/root-canal-treatment)
  - Marketing: Amitabh Bachchan KBC campaign, "Miss Universe Contestants Love Clove", membership plans at "₹ 650 / ₹ 750", and a popup promo banner. [Clove home](https://clovedental.in/)
- **Apollo:** a hospital-group association ("dental vertical of … Apollo Hospitals"), undercut by duplicate doctor cards, empty "Google Reviews ( )" testimonials, and a blank "Apollo Spectra"-titled pricing page. [Apollo home](https://apollodental.in/), [Apollo pricing](https://apollodental.in/page/our-implant-pricing)
- **Dentzz:** "Recognised as the Best Asian HealthCare Brand in Dentistry" hero, celebrity testimonials, "credentials upon request". [Dentzz](https://www.dentzz.com/)

### Inferences
- **Trust ranking (most medical to most salesy):** FMS > Clove ≈ Dentzz > Apollo > Partha ≈ Sabka.
- **To feel medical without losing conversion,** a new clinic site should copy:
  - FMS's verifiability: registration numbers, degrees with institutions, accreditation, itemised prices.
  - Clove's patient-friendly explanation pages: symptoms, comparisons, types, steps, price range.
  - Keep offers off the H1, and never gate prices behind a form.

### Gaps
- I didn't verify any accreditation (e.g. NABH certificate numbers) or award against the issuing body.
- Google review counts and ratings come from the sites' own claims, not from Google Business Profiles.
