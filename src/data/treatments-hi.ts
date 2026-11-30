/**
 * Hindi names and one-liners for the 11 treatments, used on the V1 Hindi pages
 * (home, fees, menu) until V2 adds full Hindi treatment entries (src/content/treatments/hi/).
 * Fee NUMBERS always come from the English treatment frontmatter (single source of truth).
 * HINDI REVIEW: to be checked by a fluent speaker and the reviewing dentist.
 */
export const treatmentsHi: Record<string, { name: string; line: string; per: string; includes?: string }> = {
  'checkup-cleaning': {
    name: 'जाँच और सफ़ाई (स्केलिंग)',
    line: 'डेंटिस्ट से जाँच और मशीन से दांतों पर जमा टार्टर (पथरी) की सफ़ाई।',
    per: 'प्रति सिटिंग',
  },
  fillings: {
    name: 'दांत के रंग की फ़िलिंग',
    line: 'सड़न हटाकर दांत को दांत के रंग के मटीरियल से भरना।',
    per: 'प्रति दांत',
  },
  'root-canal-treatment': {
    name: 'रूट कैनाल ट्रीटमेंट (RCT)',
    line: 'दांत के अंदर की संक्रमित नस साफ़ करके सील करना, ताकि दांत बचा रहे।',
    per: 'प्रति दांत',
    includes: 'इलाज के दौरान एक्स-रे, नलियों की सफ़ाई और सीलिंग, अस्थायी फ़िलिंग। कैप (क्राउन) का ख़र्च अलग।',
  },
  'extraction-wisdom-teeth': {
    name: 'दांत निकालना और अक्ल दाढ़',
    line: 'जो दांत बचाया नहीं जा सकता या दर्द देने वाली अक्ल दाढ़ को सुन्न करके निकालना।',
    per: 'प्रति दांत',
  },
  'dental-implants': {
    name: 'डेंटल इम्प्लांट',
    line: 'टूटे या निकाले गए दांत की जगह हड्डी में लगाया गया स्क्रू और उस पर कैप।',
    per: 'प्रति इम्प्लांट, कैप सहित',
  },
  'crowns-bridges': {
    name: 'क्राउन (कैप) और ब्रिज',
    line: 'कमज़ोर दांत पर कैप, या आस-पास के दांतों के सहारे खाली जगह भरना।',
    per: 'प्रति कैप या ब्रिज यूनिट',
  },
  dentures: {
    name: 'डेन्चर (नकली दांत)',
    line: 'कुछ या सभी दांतों की जगह निकालने-लगाने वाले दांत।',
    per: 'प्रति जबड़ा',
  },
  'braces-aligners': {
    name: 'ब्रेसेस और क्लियर एलाइनर',
    line: 'टेढ़े, भीड़ वाले या दूर-दूर दांतों को धीरे-धीरे सीधा करना।',
    per: 'पूरे इलाज के लिए',
  },
  'gum-treatment': {
    name: 'मसूड़ों का इलाज',
    line: 'मसूड़ों से ख़ून, सूजन या बदबू के लिए गहरी सफ़ाई और इलाज।',
    per: 'मुँह के प्रति चौथाई हिस्से के लिए',
  },
  'childrens-dentistry': {
    name: 'बच्चों के दांतों का इलाज',
    line: 'बच्चों की जाँच, फ़्लोराइड, सीलेंट और दूध के दांतों का इलाज।',
    per: 'प्रति विज़िट',
  },
  'teeth-whitening': {
    name: 'दांत सफ़ेद करना (व्हाइटनिंग)',
    line: 'डेंटिस्ट की देखरेख में दांतों का रंग हल्का करना।',
    per: 'प्रति कोर्स',
  },
};
