/**
 * V2-owned content collections: problem landing pages, aftercare guides, Learn articles.
 * Every clinical page carries "Medically reviewed by … · Reg. No. … · Last reviewed …".
 *
 * Markdown bodies start at `##` (the page template renders the title as the H1),
 * use plain words first and the dental term second, and never contain HTML, images,
 * testimonials, before/after, offers or banned words (CLAUDE.md → Content & compliance).
 */
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const lang = z.enum(['en', 'hi']).default('en');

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
    title: z.string(), // "Tooth pain or sensitivity" — same wording as the homepage router tile
    summary: z.string(),
    lang,
    order: z.number().default(100),
    /** Severe pain, swelling or injury → points to /emergency/ and uses emergency styling. */
    urgent: z.boolean().default(false),
    treatments: z.array(z.string()).default([]), // treatment ids
    /** Signs that mean "call us today" — rendered in the red emergency box (red = emergencies only). */
    getHelpToday: z.array(z.string()).default([]),
    ...reviewed,
    draft: z.boolean().default(false),
  }),
});

export const aftercare = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/aftercare' }),
  schema: z.object({
    title: z.string(), // "After a tooth extraction"
    summary: z.string(),
    lang,
    order: z.number().default(100),
    treatment: z.string(), // treatment id this guide belongs to (file name = treatment id)
    /** 3–6 short lines: the first 24 hours at a glance. */
    keyPoints: z.array(z.string()).default([]),
    /** Signs that mean "call the clinic" — rendered in the red box. */
    callUsIf: z.array(z.string()).default([]),
    ...reviewed,
    draft: z.boolean().default(false),
  }),
});

export const learn = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/learn' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    lang,
    author: reference('dentists'),
    published: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    audience: z.enum(['patient', 'caregiver', 'parent']).default('patient'),
    /** Treatment ids this article relates to (rendered as "Related treatments"). */
    treatments: z.array(z.string()).default([]),
    ...reviewed,
    draft: z.boolean().default(false),
  }),
});
