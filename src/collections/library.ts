/**
 * V2-owned content collections: problem landing pages, aftercare guides, Learn articles.
 * Every clinical page carries "Medically reviewed by … · Reg. No. … · Last reviewed …".
 *
 * "Scan first" (CLAUDE.md, 2026-12-16): pages are built from SHORT structured fields
 * (icon tiles, icon steps, option cards, a red box of at most 3 items). The limits below are
 * enforced at build time: headings ≤ 6 words, bullets ≤ 10 words, red boxes ≤ 3 items.
 * The Markdown body is the folded "More detail" section: closed by default, so it doesn't
 * count towards the 250-word budget, but it must not repeat what the fields already say.
 *
 * Markdown bodies start at `##`, use plain words first and the dental term second, and never
 * contain HTML, images, testimonials, before/after, offers or banned words.
 */
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const lang = z.enum(['en', 'hi']).default('en');

const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
/** A string of at most `max` words (CLAUDE.md → "Scan first"). */
const short = (max: number) =>
  z.string().refine((s) => wordCount(s) <= max, `Keep this to ${max} words or fewer (CLAUDE.md → Scan first).`);
const heading = short(6);
const bullet = short(10);

/**
 * Semantic icon keys for tiles, steps and option cards. Content names WHAT the icon shows;
 * the templates map each key to a glyph in src/components/ui/Icon.astro, so the icon set can
 * change without touching content.
 */
export const contentIcons = [
  // teeth and treatments
  'tooth', 'tooth-chipped', 'tooth-gap', 'filling', 'crown', 'root-canal', 'implant', 'bridge',
  'denture', 'braces', 'aligner', 'gums', 'child', 'xray', 'exam', 'extraction', 'whitening',
  // first aid and home care
  'rinse', 'salt-rinse', 'keep-piece', 'cold-pack', 'pressure', 'medicine', 'brush', 'floss',
  'soft-food', 'chew-other-side', 'no-straw', 'no-smoking', 'no-hot', 'head-up', 'wax', 'water',
  // visit and admin
  'clock', 'calendar', 'call', 'estimate', 'check', 'alert', 'family', 'list', 'question',
] as const;
const icon = z.enum(contentIcons);

const faq = z.object({ q: short(14), a: z.string() });

/** Case ids in V1's src/data/first-aid.ts (keep in step with FirstAidCase['id']). */
export const firstAidIds = ['knocked-out', 'bleeding', 'swelling', 'toothache', 'broken'] as const;
const firstAidId = z.enum(firstAidIds);

const reviewed = {
  reviewedBy: reference('dentists'),
  /** CLIENT: the date the reviewing dentist signed off this exact text. */
  lastReviewed: z.coerce.date(),
  /**
   * false until the clinic's dentist has read and approved this text. While false the
   * review stamp adds a visible "pre-launch draft" line, so nothing unreviewed can
   * pass as reviewed. Launch checklist: no clinical page may still have `signedOff: false`.
   */
  signedOff: z.boolean().default(false),
};

export const problems = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/problems' }),
  schema: z.object({
    title: heading, // "Broken or chipped tooth" — same wording as the homepage router tile
    /** The one short line under the H1; also the meta description and the hub card text. */
    summary: short(20),
    lang,
    order: z.number().default(100),
    /** Severe pain, swelling or injury → points to /emergency/ and uses emergency styling. */
    urgent: z.boolean().default(false),
    /** Red "Call now if" box: at most 3 signs. */
    getHelpToday: z.array(bullet).max(3).default([]),
    /** Section headings, when the defaults ("Do this now", "What it might be", "How we fix it") don't fit. */
    doNowTitle: heading.optional(),
    causesTitle: heading.optional(),
    optionsTitle: heading.optional(),
    /** "Do this now" icon steps (StepStrip): label ≤ 4 words, one optional short line. */
    doNow: z.array(z.object({ icon, label: short(4), detail: bullet.optional() })).max(5).default([]),
    /**
     * FIRST AID COMES FROM ONE PLACE: V1's src/data/first-aid.ts, which /emergency/ also renders.
     * Never write first-aid steps into V2 content.
     *  - `doNowFrom`: fill "Do this now" with that case's steps (instead of `doNow`).
     *  - `firstAid`: cases folded one by one under `firstAidTitle` (default "First aid").
     */
    doNowFrom: firstAidId.optional(),
    firstAid: z.array(firstAidId).default([]),
    firstAidTitle: heading.optional(),
    /** "What it might be": short likely causes. */
    causes: z.array(bullet).max(5).default([]),
    /** "How we fix it" option cards: name · when it fits · visits, linking to the treatment page. */
    options: z
      .array(z.object({ icon, name: short(5), fits: bullet, visits: short(4), treatment: z.string() }))
      .max(4)
      .default([]),
    /** Folded "Questions". */
    faqs: z.array(faq).max(6).default([]),
    ...reviewed,
    draft: z.boolean().default(false),
  }),
});

export const aftercare = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/aftercare' }),
  schema: z.object({
    title: heading, // "After a tooth extraction"
    /** The one short line under the H1; also the meta description and the hub card text. */
    summary: short(20),
    lang,
    order: z.number().default(100),
    treatment: z.string(), // treatment id this guide belongs to (file name = treatment id)
    /** "First 24 hours" icon steps: a title of at most 4 words, plus one optional short line. */
    keyPoints: z.array(z.object({ icon, title: short(4), text: bullet.optional() })).max(5).default([]),
    /** "Avoid for now" chips, a few words each. */
    avoid: z.array(short(4)).max(5).default([]),
    /** "Call us if" box: at most 3 signs. */
    callUsIf: z.array(bullet).max(3).default([]),
    ...reviewed,
    draft: z.boolean().default(false),
  }),
});

export const learn = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/learn' }),
  schema: z.object({
    title: heading,
    /** The one short line under the H1; also the meta description and the card text. */
    description: short(25),
    lang,
    author: reference('dentists'),
    published: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    audience: z.enum(['patient', 'caregiver', 'parent']).default('patient'),
    /** "In short": the article in 3–5 icon bullets. The full article is folded below. */
    inShort: z.array(z.object({ icon, text: bullet })).min(3).max(5),
    /** Treatment ids this article relates to (rendered as "Related treatments"). */
    treatments: z.array(z.string()).default([]),
    ...reviewed,
    draft: z.boolean().default(false),
  }),
});
