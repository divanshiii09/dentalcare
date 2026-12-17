# Privacy notice update for the appointment desk (proposed)

Owner: V4 desk backend proposes; **V1 applies it** to `src/pages/privacy.astro` and `src/pages/hi/privacy.astro` (integration request V4B-1 in progress.md). It goes live **with** the desk, meaning the deploy that first sets `SUPABASE_SERVICE_ROLE_KEY`, not before. Until then the current notice is accurate: requests are only emailed.

Supabase stores booking requests from then on, so under the DPDP Act it is a new **Data Processor**. The notice has to say:

- who Supabase is;
- where the data is kept (Mumbai);
- what is stored;
- who can see it;
- how long it is kept.

The Hindi text below is a natural rewrite, not a literal translation. **It needs a fluent speaker's review**, like the rest of the Hindi pages.

When it is applied, also bump `site.lastUpdated` in `src/config/site.ts`. The footer shows it, and the booking email quotes it as the notice version.

---

## 1. "Where your request goes" (`#how-it-flows`): replace step 2

**English**

> That program emails your request to our front desk through [email service], and saves it in our appointment system, a database run for us by Supabase in its Mumbai (India) data centre. Only clinic staff who sign in can see it there. No third-party form service stores it.

**Hindi**

> यह प्रोग्राम आपका अनुरोध [ईमेल सेवा] के ज़रिए हमारे फ़्रंट डेस्क को ईमेल करता है, और उसे हमारे अपॉइंटमेंट सिस्टम में सेव करता है। यह सिस्टम एक डेटाबेस है, जिसे Supabase हमारे लिए अपने मुंबई (भारत) के डेटा सेंटर में चलाता है। वहाँ इसे सिर्फ़ क्लिनिक के वे कर्मचारी देख सकते हैं जो साइन इन करते हैं। कोई बाहरी फ़ॉर्म सेवा इसे अपने पास नहीं रखती।

(Keep the `{/* CLIENT */}` comment on `[email service]` / `[ईमेल सेवा]`.)

## 2. "Companies that handle data for us" (`#processors`): add a row after the email service

| Service | What it does for us | What it handles |
|---|---|---|
| Supabase, Inc. | Runs our appointment system: the database where your request, appointment times and (if you visit) your patient record are kept, and the clinic staff's sign-in. Data is stored in Mumbai (India). Support and technical logs may be handled outside India. | Your request (name, mobile number, the concern you chose from the list, preferred day and time, reminders choice, the language of the page you booked on), the appointment time and status, and if you visit, your patient record (see below). |

**Hindi**

| सेवा | हमारे लिए क्या करती है | कौन-सी जानकारी संभालती है |
|---|---|---|
| Supabase, Inc. | हमारा अपॉइंटमेंट सिस्टम चलाती है: वह डेटाबेस जिसमें आपका अनुरोध और अपॉइंटमेंट का समय रखा जाता है, और क्लिनिक कर्मचारियों का साइन-इन। जानकारी मुंबई (भारत) में रखी जाती है। सहायता और तकनीकी लॉग भारत के बाहर भी प्रोसेस हो सकते हैं। | आपका अनुरोध (नाम, मोबाइल नंबर, सूची से चुनी गई परेशानी, पसंद का दिन और समय, रिमाइंडर की आपकी पसंद, जिस भाषा के पेज से आपने बुक किया), और अपॉइंटमेंट का समय व स्थिति। |

Astro markup, for the English table:

```astro
<tr>
  <td>Supabase, Inc.</td>
  <td>
    Runs our appointment system: the database where your request and appointment time are kept, and the clinic staff's sign-in. Data is
    stored in Mumbai (India). Support and technical logs may be handled outside India.
  </td>
  <td>
    Your request (name, mobile number, the concern you chose from the list, preferred day and time, reminders choice, the language
    of the page you booked on), and the appointment time and status.
  </td>
</tr>
```

## 3. "How long we keep it" (`#retention`): replace the first bullet

**English**

> **Appointment requests that do not lead to a visit** (not confirmed, cancelled, or missed): deleted automatically from our appointment system 90 days after the last change, and the copy emailed to the front desk is deleted after 90 days too.

**Hindi**

> **जिन अनुरोधों से क्लिनिक आना नहीं हुआ** (पक्का नहीं हुआ, रद्द हुआ, या आप नहीं आ पाए): आख़िरी बदलाव के 90 दिन बाद हमारे अपॉइंटमेंट सिस्टम से अपने-आप मिट जाते हैं, और फ़्रंट डेस्क को भेजी गई ईमेल कॉपी भी 90 दिन बाद मिटा दी जाती है।

Add one bullet after it:

**English**

> **Appointments you attend:** the date, time and status are kept in our appointment system as part of your visit history, for as long as your patient record is kept.

**Hindi**

> **जिन अपॉइंटमेंट पर आप आए:** तारीख़, समय और स्थिति हमारे अपॉइंटमेंट सिस्टम में आपके क्लिनिक आने के रिकॉर्ड के तौर पर रखी जाती है, तब तक जब तक आपका मरीज़ रिकॉर्ड रखा जाता है।

## 3b. New subsection: "Your patient record" (after `#what-we-collect`, id `patient-record`)

**English**

> **If you visit, we keep a short patient record.** It holds your name, mobile number, year of birth, sex and preferred language. It also holds the treatments you are having, with the number of sittings, the tooth or area, and which sittings are done.
>
> The dentist may tick **safety alerts** from a fixed list, so that treatment is safe for you. The list is: diabetes, blood thinners, heart condition, high blood pressure, pregnancy, allergy to local anaesthetic, allergy to penicillin.
>
> The record holds no free-text notes about your health. Your clinical record (examination notes and X-rays) is kept separately, in [practice-management software]. Only clinic staff who sign in can see it, and every change is recorded with who made it.

**Hindi**

> **अगर आप क्लिनिक आते हैं, तो हम आपका एक छोटा मरीज़ रिकॉर्ड रखते हैं।** इसमें आपका नाम, मोबाइल नंबर, जन्म का साल, लिंग और पसंद की भाषा होती है। इसमें आपका चल रहा इलाज भी होता है: कितनी सिटिंग, कौन-सा दांत या हिस्सा, और कौन-सी सिटिंग हो चुकी हैं।
>
> इलाज सुरक्षित रहे, इसके लिए डॉक्टर एक तय सूची में से **सावधानी के निशान** लगा सकते हैं। सूची यह है: डायबिटीज़, खून पतला करने की दवा, दिल की बीमारी, हाई ब्लड प्रेशर, गर्भावस्था, सुन्न करने वाली दवा से एलर्जी, पेनिसिलिन से एलर्जी।
>
> इसमें आपकी सेहत के बारे में कोई खुला लिखा नोट नहीं होता। इलाज का रिकॉर्ड (जाँच के नोट्स और एक्स-रे) अलग से [प्रैक्टिस-मैनेजमेंट सॉफ़्टवेयर] में रखा जाता है। इसे सिर्फ़ क्लिनिक के साइन-इन करने वाले कर्मचारी देख सकते हैं, और हर बदलाव इस जानकारी के साथ दर्ज होता है कि वह किसने किया।

Retention bullet for "How long we keep it" (replaces "Appointments you attend" from section 3):

**English**

> **Your patient record and the appointments you attend:** kept while you are a patient and for at least 3 years after your last visit, as the Dental Council of India's rules require. After that, we delete it if you ask; email the grievance officer.

**Hindi**

> **आपका मरीज़ रिकॉर्ड और जिन अपॉइंटमेंट पर आप आए:** जब तक आप हमारे मरीज़ हैं, तब तक और आपकी आख़िरी विज़िट के कम से कम 3 साल बाद तक रखे जाते हैं, जैसा डेंटल काउंसिल ऑफ़ इंडिया के नियम कहते हैं। उसके बाद आप कहें तो हम इसे मिटा देते हैं; इसके लिए शिकायत अधिकारी को ईमेल करें।

Consent: the record is created at the front desk when the patient first visits. Staff ask, in words, "We keep a short record of your visits and treatment; is that OK?", and the record stores the time they agreed (`consentAt`). The clinic should add this question to the front-desk script.

## 4. Optional: "Who can see it" (one sentence, under `#why` or `#how-it-flows`)

**English**

> Inside the clinic, only staff with their own sign-in can see appointment requests, and every change of status is recorded with who made it.

**Hindi**

> क्लिनिक में अपॉइंटमेंट के अनुरोध सिर्फ़ वही कर्मचारी देख सकते हैं जिनका अपना साइन-इन है, और स्थिति में हर बदलाव इस जानकारी के साथ दर्ज होता है कि वह किसने किया।

## What is NOT changing

- The form collects exactly the same fields. Nothing new is asked. The page language was already sent with every request (the email shows it); it is now also stored, so the desk writes to the patient in that language.
- There is still no free-text medical history or symptom field anywhere. The only health information in the patient record is the fixed list of safety alerts (section 3b), ticked by the dentist.
- Consent wording and the consent checkbox stay the same. The database stores the time consent was given, as the email already does.
- Withdrawal and the grievance officer stay the same. When a patient says STOP (on WhatsApp, in a call or by email), the front desk records it in the desk with the time, on the patient record and the bookings. After that, that mobile number gets no reminders at all, not even the 24-hour one, until the patient asks for them again. This covers everyone who uses that number, such as family members sharing a phone. Later bookings from the same number keep the STOP, even if the reminders box is ticked on the website. Only the front desk turns reminders back on, when the patient asks the clinic.

## Client / legal checks before go-live

- Sign Supabase's DPA (Data Processing Addendum) for the clinic's organisation, and file it with the other processor agreements.
- Check that the project region shows **ap-south-1** under Project Settings → General.
- The clinic decides how long attended-appointment rows are kept. The default is "as long as the patient record": at least 3 years under the DCI rules. The migration never deletes them.
