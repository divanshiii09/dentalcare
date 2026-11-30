/**
 * V2-owned content collections: problem landing pages, aftercare guides, Learn articles.
 * Every clinical page carries "Medically reviewed by … · Last reviewed …".
 */
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const lang = z.enum(['en', 'hi']).default('en');

const reviewed = {
  reviewedBy: reference('dentists'),
  lastReviewed: z.coerce.date(),
};

export const problems = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/problems' }),
  schema: z.object({
    title: z.string(), // "Tooth pain or sensitivity"
    summary: z.string(),
    lang,
    order: z.number().default(100),
    /** Severe pain, swelling or injury → points to /emergency/ and uses emergency styling. */
    urgent: z.boolean().default(false),
    treatments: z.array(z.string()).default([]), // treatment ids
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
    treatment: z.string(), // treatment id this guide belongs to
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
    ...reviewed,
    draft: z.boolean().default(false),
  }),
});
