# WhatsApp message templates for the front desk

For: the reception team at Dr. Gagan Dental Care, Guru Nanak Nagar, Jammu · Owner: [Practice manager] · Last updated: 30 Nov 2026

> **Draft (CLIENT):** the clinic checks the wording, the confirmation-time promise and the fee line before use. The Hindi versions must be checked by a fluent speaker on the team; if the clinic prefers Dogri or Punjabi, translate the English versions instead. Clinic facts below come from `docs/client/clinic-details.md` (public listings). Still to confirm: the brand name to use everywhere (Google shows "Dr. Gagan dental care"), and that +91 96221 72998 is on WhatsApp Business. If any of these facts change, update this page and `src/config/site.ts` together.

These are the standard messages for confirming, reminding, rescheduling and cancelling appointments. Using the same wording every time means patients always get the same facts (time, dentist, address, fee) and nothing private is sent by mistake.

Fill the `{{…}}` parts and send. In the **WhatsApp Business app**, save each one as a Quick Reply (shortcut in brackets, e.g. `/confirm`). If the clinic later uses the **WhatsApp Business Platform (API)** through its practice-management software, submit these as **Utility** templates with the names given; Meta numbers the variables `{{1}}`, `{{2}}`… in the order shown.

---

## Rules for every message

1. **Send only from the clinic's official WhatsApp Business number** (+91 96221 72998, to be confirmed), the one shown on the website. Never from a personal phone.
2. **Never mention the treatment, diagnosis or symptoms** in a confirmation or reminder. Phones are often shared in families, and messages show on lock screens. Say "your appointment", not "your root canal appointment".
3. **Only the facts:** day, date, time, dentist, address, map link, consultation fee, how to change it.
4. **No promotions of any kind:** no offers, discounts, "free" check-ups, festival deals, refer-a-friend, before/after photos, or requests for Google reviews. The same rules as the website apply (see `CLAUDE.md` → Content & compliance).
5. **Check-up reminders (recalls) only for patients who ticked the reminders box** on the booking form, or agreed in person. Appointment confirmations and the 24-hour reminder are part of the appointment itself.
6. **"STOP" means stop.** If a patient replies STOP (or रोकें), send the opt-out reply below the same day and mark it in the patient record. No more reminders after that.
7. **Don't ask for medical history on WhatsApp.** That is taken at the clinic. If a patient sends reports, X-rays or photos, move them into their record in [practice-management software] and don't keep copies on any phone.
8. **Use the patient's language.** If they booked on a Hindi page or write in Hindi, reply in Hindi.
9. **Times:** write them as "Tue, 3 Dec, 5:30 pm" (Hindi: "मंगलवार, 3 दिसंबर, शाम 5:30 बजे").
10. **Confirm within the promise on the website:** [within 1 hour during clinic hours]. Clinic hours are Mon–Sat 10:00 am – 1:00 pm and 4:30 pm – 9:00 pm, Sunday closed. Requests that arrive during the afternoon break are confirmed after 4:30 pm; requests after 9 pm or on Sunday are confirmed the next working morning, after 10 am.

### Variables

| Variable | Example | Where it comes from |
|---|---|---|
| `{{name}}` | Asha | Booking request (first name or as written) |
| `{{clinic}}` | Dr. Gagan Dental Care | Fixed (brand name to be confirmed) |
| `{{date_time}}` | Tue, 3 Dec, 5:30 pm | The confirmed slot |
| `{{dentist}}` | Dr. Gagan Deep Singh | The dentist's name exactly as on the website |
| `{{address}}` | H.No. 133, 7, Lane 5, Guru Nanak Nagar, Jammu 180004 | Fixed, as on the Contact page |
| `{{map_link}}` | https://maps.google.com/?cid=18121170540127759298 | Fixed (the clinic's Google Maps listing) |
| `{{fee}}` | [500] | Consultation fee, as on the Fees page (CLIENT) |
| `{{phone}}` | +91 96221 72998 | Fixed: appointments number |

---

## 1. Appointment confirmed (`/confirm`)

Template name: `appointment_confirmed` · Category: Utility

**English**

> Hello {{name}}, your appointment at {{clinic}} is confirmed for {{date_time}} with {{dentist}}.
> Address: {{address}}
> Map: {{map_link}}
> Consultation fee ₹{{fee}}, payable at the clinic.
> To change the time, reply here or call {{phone}}.

**हिंदी**

> नमस्ते {{name}}, {{clinic}} में आपका अपॉइंटमेंट {{date_time}} पर {{dentist}} के साथ पक्का हो गया है।
> पता: {{address}}
> नक्शा: {{map_link}}
> कंसल्टेशन फ़ीस ₹{{fee}}, क्लिनिक में देनी होगी।
> समय बदलना हो तो यहीं जवाब दें या {{phone}} पर कॉल करें।

## 2. Reminder, 24 hours before (`/remind`)

Template name: `appointment_reminder_24h` · Category: Utility · Quick-reply buttons: **Change time** · **Cancel** (Hindi: **समय बदलें** · **रद्द करें**)

Sent by the practice-management software where it can; otherwise by the front desk the day before, between 10 am and 7 pm. Skip it if the appointment was booked less than 24 hours ahead.

**English**

> Hello {{name}}, a reminder of your appointment at {{clinic}} tomorrow, {{date_time}}, with {{dentist}}.
> Please bring a list of the medicines you take and any recent dental X-rays.
> Map: {{map_link}}
> Need to change it? Tap a button below or call {{phone}}.

**हिंदी**

> नमस्ते {{name}}, याद दिला दें: {{clinic}} में आपका अपॉइंटमेंट कल, {{date_time}} पर, {{dentist}} के साथ है।
> अपनी दवाइयों की सूची और हाल के डेंटल एक्स-रे (अगर हों) साथ लाएँ।
> नक्शा: {{map_link}}
> समय बदलना है? नीचे बटन दबाएँ या {{phone}} पर कॉल करें।

## 3. Rescheduling (`/resched` then `/moved`)

**3a. When the patient asks to change** (a normal reply, not a template; suggest two or three real open slots)

> Of course. Would any of these suit you: {{slot_1}}, {{slot_2}} or {{slot_3}}? Or tell us a day and time that works and we'll check.

> ज़रूर। क्या इनमें से कोई समय ठीक रहेगा: {{slot_1}}, {{slot_2}} या {{slot_3}}? या अपना सुविधाजनक दिन और समय बताएँ, हम देख लेंगे।

**3b. New time confirmed** — Template name: `appointment_rescheduled` · Category: Utility

> Hello {{name}}, your appointment at {{clinic}} has been moved to {{new_date_time}} with {{dentist}}. Your earlier time, {{old_date_time}}, has been cancelled.
> To change it again, reply here or call {{phone}}.

> नमस्ते {{name}}, {{clinic}} में आपका अपॉइंटमेंट अब {{new_date_time}} पर {{dentist}} के साथ है। पहले वाला समय, {{old_date_time}}, रद्द कर दिया गया है।
> फिर से बदलना हो तो यहीं जवाब दें या {{phone}} पर कॉल करें।

**3c. When the clinic has to move an appointment** (dentist unavailable, closure) — send as early as possible, and call if it is the same day.

> Hello {{name}}, we're sorry, but we need to move your appointment on {{date_time}} because {{reason, e.g. the dentist is unavailable that day}}. Would {{slot_1}} or {{slot_2}} suit you? Please reply here, or call {{phone}}.

> नमस्ते {{name}}, माफ़ कीजिए, {{date_time}} वाला आपका अपॉइंटमेंट हमें बदलना पड़ रहा है क्योंकि {{reason}}। क्या {{slot_1}} या {{slot_2}} आपके लिए ठीक रहेगा? कृपया यहीं जवाब दें या {{phone}} पर कॉल करें।

## 4. Cancellation (`/cancel`)

Template name: `appointment_cancelled` · Category: Utility

> Hello {{name}}, your appointment at {{clinic}} on {{date_time}} has been cancelled. If you'd like to book again, reply here or call {{phone}}.

> नमस्ते {{name}}, {{clinic}} में {{date_time}} वाला आपका अपॉइंटमेंट रद्द कर दिया गया है। दोबारा बुक करना हो तो यहीं जवाब दें या {{phone}} पर कॉल करें।

Don't ask why they cancelled, and don't follow up with "are you sure?" messages. If the clinic has a cancellation policy, it must already be stated on the website before booking ([CLIENT: none at present]).

---

## Other standard replies

**Request received after hours (`/received`)** — only if the booking request came in after closing and the patient has also messaged.

> Hello, thank you, we've received your request. We'll confirm your time after the clinic opens at {{opening_time}}. For a dental emergency, call {{emergency_phone}}.

> नमस्ते, धन्यवाद, आपका अनुरोध मिल गया है। क्लिनिक {{opening_time}} पर खुलने के बाद हम आपका समय पक्का करेंगे। दांत की इमरजेंसी हो तो {{emergency_phone}} पर कॉल करें।

**Opt-out reply to STOP (`/stop`)**

> Done. You won't get any more reminders from us. You can still book any time by messaging here or calling {{phone}}.

> ठीक है, अब आपको हमारी ओर से रिमाइंडर नहीं भेजे जाएँगे। बुकिंग के लिए आप कभी भी यहाँ मैसेज कर सकते हैं या {{phone}} पर कॉल कर सकते हैं।

**A patient describes symptoms or asks for advice on WhatsApp**

Don't diagnose or suggest medicines over WhatsApp. Say:

> Thank you for letting us know. The dentist needs to see the tooth to advise you properly. Can we book you in at {{slot_1}} or {{slot_2}}? If you have swelling spreading to your eye or neck, or trouble breathing or swallowing, please go to the nearest hospital emergency department or call 112.

> बताने के लिए धन्यवाद। सही सलाह के लिए डेंटिस्ट को दांत देखना होगा। क्या हम आपको {{slot_1}} या {{slot_2}} पर बुक कर दें? अगर सूजन आँख या गर्दन तक फैल रही हो, या साँस लेने या निगलने में तकलीफ़ हो, तो तुरंत नज़दीकी अस्पताल की इमरजेंसी में जाएँ या 112 पर कॉल करें।

---

## Never send

- Offers, discounts, "free" anything, festival deals, packages or refer-a-friend messages.
- "Please review us on Google" or any request for a rating, before or after treatment.
- Before/after photos, patient stories or forwarded testimonials.
- Bulk broadcasts to all patients. Recall reminders go one-to-one, only to patients who agreed.
- Anything with the treatment or diagnosis in a reminder.

## For the practice manager: setting up the API templates

- Submit each template under the **Utility** category. Promotional wording gets a template reclassified as Marketing, which needs separate opt-in and costs more.
- Meta rejects templates whose body starts or ends with a variable, so keep "Hello {{1}}," at the start and fixed text at the end, as above.
- The body limit is 1,024 characters; these are well under it.
- Approve the English and Hindi versions as two languages of the same template name.
