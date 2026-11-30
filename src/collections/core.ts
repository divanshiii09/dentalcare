/**
 * V1-owned content collections: dentists and treatments.
 * Content lives in src/content/<collection>/*.md. Hindi versions sit in a `hi/`
 * subfolder with `lang: hi` (e.g. src/content/treatments/hi/root-canal-treatment.md).
 */
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const lang = z.enum(['en', 'hi']).default('en');

export const dentists = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/dentists' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(), // "Dr A. B. Sharma"
      /** e.g. "Consultant Orthodontist" — "specialist"/"consultant" ONLY with a matching MDS (DCI 8.3.3). */
      role: z.string(),
      /** Recognised degrees only (DCI 3.4.2). Memberships go in `memberships`, never after the name. */
      qualifications: z
        .array(
          z.object({
            degree: z.string(), // "BDS", "MDS"
            branch: z.string().optional(), // "Orthodontics"
            university: z.string(),
            year: z.number().int(),
          }),
        )
        .min(1),
      memberships: z.array(z.string()).default([]),
      council: z.string(), // "Punjab State Dental Council"
      registrationNumber: z.string(), // shown on every card, profile and review stamp (DCI 3.4.1)
      areas: z.array(z.string()).default([]), // treatment ids this dentist performs
      languages: z.array(z.string()).default([]),
      consulting: z.string(), // "Mon, Wed, Fri · 10:00 am – 2:00 pm"
      yearsInPractice: z.number().int().optional(),
      photo: image().optional(), // uniform, modest portrait; client decides (CLAUDE.md → open decisions)
      lang,
      order: z.number().default(100),
    }),
});

export const treatments = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/treatments' }),
  schema: z.object({
    title: z.string(), // plain name first: "Root canal treatment (RCT)"
    summary: z.string(), // one sentence: what it is
    lang,
    order: z.number().default(100),
    /** Problem-router keys this treatment answers (tooth-pain, broken-tooth, missing-teeth, gums, alignment, child, check-up, urgent). */
    problems: z.array(z.string()).default([]),
    keyFacts: z.object({
      treatedBy: reference('dentists').optional(),
      visits: z.string(), // "1–3 visits"
      timePerVisit: z.string(), // "45–90 minutes"
      anaesthesia: z.string(), // "Local anaesthesia"
      recovery: z.string(), // "Back to normal the same day"
    }),
    /** Typical fee range in INR. Final cost after examination; written estimate before treatment. */
    fee: z.object({
      from: z.number().int(),
      to: z.number().int().optional(),
      per: z.string().optional(), // "per tooth", "per arch"
      includes: z.string().optional(),
    }),
    reviewedBy: reference('dentists'),
    lastReviewed: z.coerce.date(),
    draft: z.boolean().default(false),
  }),
});
