/**
 * First-aid steps for dental emergencies ("scan first", 2026-12-16), as icon steps.
 * ONE source for both V1's /emergency/ (+ /hi/emergency/) and V2's /problems/urgent/, so the two
 * pages can never say different things. Wording follows V2's urgent page where the two differed
 * (15 minutes of pressure; "ideally within the hour"; keep a knocked-out tooth in milk).
 *
 * CLIENT: clinical text. The reviewing dentist must sign it off before launch (with both pages).
 * HINDI REVIEW: Hindi to be checked by a fluent speaker.
 *
 * Rules: 1–5 steps per case (StepStrip), titles ≤ 4 words, text one short line.
 */
import type { ComponentProps } from 'astro/types';
import type Icon from '../components/ui/Icon.astro';
import type { Lang } from '../i18n/ui';

type IconName = ComponentProps<typeof Icon>['name'];

export interface FirstAidCase {
  id: 'knocked-out' | 'bleeding' | 'swelling' | 'toothache' | 'broken';
  title: string;
  steps: { icon: IconName; title: string; text?: string }[];
  /** One optional short line under the steps. */
  note?: string;
}

export const firstAid: Record<Lang, FirstAidCase[]> = {
  en: [
    {
      id: 'knocked-out',
      title: 'Knocked-out adult tooth',
      steps: [
        { icon: 'tooth', title: 'Hold the crown', text: 'The white part. Never the root.' },
        { icon: 'droplet', title: 'Rinse in milk', text: 'Or cold water, a few seconds. No scrubbing.' },
        { icon: 'check', title: 'Push it back', text: 'If you can, then bite on a clean cloth.' },
        { icon: 'package', title: 'Or keep in milk', text: 'In a small container. Not in water.' },
        { icon: 'phone', title: 'Come in now', text: 'Ideally within the hour.' },
      ],
      note: "Milk (baby) tooth? Don't put it back; bring your child in.",
    },
    {
      id: 'bleeding',
      title: 'Bleeding',
      steps: [
        { icon: 'bandage', title: 'Press on gauze', text: 'Bite firmly on folded clean gauze.' },
        { icon: 'clock', title: 'Wait 15 minutes', text: "Sit upright. Don't check it." },
        { icon: 'phone', title: 'Still bleeding? Call', text: 'Very heavy: go to hospital.' },
      ],
    },
    {
      id: 'swelling',
      title: 'Swelling',
      steps: [
        { icon: 'snowflake', title: 'Cold pack outside', text: '10–15 minutes at a time. No heat.' },
        { icon: 'close', title: "Don't press it", text: "Don't squeeze or burst it." },
        { icon: 'phone', title: 'Call us today', text: 'Spreading? Go to hospital.' },
      ],
    },
    {
      id: 'toothache',
      title: 'Severe toothache',
      steps: [
        { icon: 'droplet', title: 'Rinse with warm water', text: 'Floss out any trapped food.' },
        { icon: 'pill', title: 'Your usual painkiller', text: 'As the pack directs.' },
        { icon: 'close', title: 'Nothing on the gum', text: 'No tablet or clove oil there.' },
        { icon: 'phone', title: 'Call us', text: 'Swelling or fever: come today.' },
      ],
    },
    {
      id: 'broken',
      title: 'Broken tooth',
      steps: [
        { icon: 'droplet', title: 'Rinse with warm water' },
        { icon: 'package', title: 'Keep the piece', text: 'In milk or water.' },
        { icon: 'phone', title: 'Call us', text: 'Severe pain: come today.' },
      ],
    },
  ],
  hi: [
    {
      id: 'knocked-out',
      title: 'पक्का दांत निकल गया',
      steps: [
        { icon: 'tooth', title: 'ऊपर से पकड़ें', text: 'सफ़ेद हिस्से से। जड़ को न छुएँ।' },
        { icon: 'droplet', title: 'दूध में धोएँ', text: 'या ठंडा पानी, कुछ सेकंड। रगड़ें नहीं।' },
        { icon: 'check', title: 'हो सके तो लगाएँ', text: 'फिर साफ़ कपड़े पर हल्का काटें।' },
        { icon: 'package', title: 'या दूध में रखें', text: 'डिब्बी में। पानी में नहीं।' },
        { icon: 'phone', title: 'तुरंत आएँ', text: 'एक घंटे के अंदर।' },
      ],
      note: 'दूध का दांत वापस न लगाएँ; बच्चे को लाएँ।',
    },
    {
      id: 'bleeding',
      title: 'ख़ून बहना',
      steps: [
        { icon: 'bandage', title: 'गॉज़ पर दबाएँ', text: 'मुड़ी साफ़ गॉज़ पर कसकर काटें।' },
        { icon: 'clock', title: '15 मिनट रुकें', text: 'सीधे बैठें। बीच में न देखें।' },
        { icon: 'phone', title: 'न रुके तो कॉल', text: 'बहुत ज़्यादा हो तो अस्पताल जाएँ।' },
      ],
    },
    {
      id: 'swelling',
      title: 'सूजन',
      steps: [
        { icon: 'snowflake', title: 'बाहर से ठंडी सिकाई', text: '10–15 मिनट एक बार में। गर्म नहीं।' },
        { icon: 'close', title: 'दबाएँ नहीं', text: 'न फोड़ें, न दबाएँ।' },
        { icon: 'phone', title: 'आज ही कॉल करें', text: 'फैल रही हो तो अस्पताल जाएँ।' },
      ],
    },
    {
      id: 'toothache',
      title: 'तेज़ दांत दर्द',
      steps: [
        { icon: 'droplet', title: 'गुनगुने पानी से कुल्ला', text: 'फँसा खाना फ़्लॉस से निकालें।' },
        { icon: 'pill', title: 'आपकी आम दर्द-दवा', text: 'पैक पर लिखे अनुसार।' },
        { icon: 'close', title: 'मसूड़े पर कुछ नहीं', text: 'गोली या लौंग का तेल न रखें।' },
        { icon: 'phone', title: 'कॉल करें', text: 'सूजन या बुख़ार: आज ही आएँ।' },
      ],
    },
    {
      id: 'broken',
      title: 'टूटा दांत',
      steps: [
        { icon: 'droplet', title: 'गुनगुने पानी से कुल्ला' },
        { icon: 'package', title: 'टुकड़ा संभालें', text: 'दूध या पानी में लाएँ।' },
        { icon: 'phone', title: 'कॉल करें', text: 'तेज़ दर्द: आज ही आएँ।' },
      ],
    },
  ],
};

/** "Go to hospital or call 112" signs: at most 3 lines, for the red box (CallNowBox rules). */
export const hospitalSigns: Record<Lang, { title: string; items: string[] }> = {
  en: {
    title: 'Hospital or 112 now if',
    items: [
      'Swelling makes breathing or swallowing hard',
      'Swelling spreads to the eye or neck, or high fever',
      'Head or jaw injury with fainting or vomiting',
    ],
  },
  hi: {
    title: 'अस्पताल या 112, अगर',
    items: ['सूजन से साँस लेने या निगलने में दिक़्क़त', 'सूजन आँख या गर्दन तक फैले, या तेज़ बुख़ार', 'सिर या जबड़े में चोट, फिर बेहोशी या उल्टी'],
  },
};
