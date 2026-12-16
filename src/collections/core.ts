/**
 * V1-owned content collections: dentists and treatments.
 * Content lives in src/content/<collection>/*.md. Hindi versions sit in a `hi/`
 * subfolder with `lang: hi` (e.g. src/content/treatments/hi/root-canal-treatment.md).
 */
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { concernKeys } from '../lib/booking';

const lang = z.enum(['en', 'hi']).default('en');

/**
 * Decap CMS (V3, flag `cms`) saves a cleared optional number, text or image as "" and a cleared
 * dropdown or relation as null. `cleared()` makes both mean "not set", so the field's own
 * `.optional()` / `.default()` applies, exactly as if the key were missing (integration request V3-13).
 * Values typed by hand in the Markdown files parse exactly as before.
 */
const cleared = <T extends z.ZodType>(schema: T) => z.preprocess((v) => (v === '' || v === null ? undefined : v), schema);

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
            branch: cleared(z.string().optional()), // "Orthodontics"
            university: z.string(),
            year: cleared(z.number().int().optional()), // optional only while the client confirms it
          }),
        )
        .min(1),
      memberships: z.array(z.string()).default([]),
      council: z.string(), // "Punjab State Dental Council"
      registrationNumber: z.string(), // shown on every card, profile and review stamp (DCI 3.4.1)
      areas: z.array(z.string()).default([]), // treatment ids this dentist performs
      languages: z.array(z.string()).default([]),
      consulting: z.string(), // "Mon, Wed, Fri · 10:00 am – 2:00 pm"
      yearsInPractice: cleared(z.number().int().optional()),
      photo: cleared(image().optional()), // uniform, modest portrait; client decides (CLAUDE.md → open decisions)
      lang,
      order: cleared(z.number().default(100)),
    }),
});

/** Booking-form concern values live in src/lib/booking.ts (shared with the booking endpoint, src/pages/api/book.ts). */
export { concernKeys };

/** Simplified line diagrams drawn by src/components/treatment/ProcedureDiagram.astro (DCI 8.3.1 allows diagrams). */
export const diagramKeys = [
  'healthy',
  'decay',
  'filling',
  'canals-cleaned',
  'root-canal',
  'crown',
  'implant-post',
  'implant',
  'extraction',
  'tartar',
  'bridge',
  'braces',
] as const;

/**
 * Line icons a treatment step may use in the "What happens" strip ("scan first", 2026-12-16).
 * Names match src/components/ui/Icon.astro. Hindi entries need none: their pages take each
 * step's icon from the English entry with the same id (same position in the list).
 */
export const stepIconKeys = [
  'checkup',
  'scan',
  'syringe',
  'tooth',
  'filling',
  'rootCanal',
  'crown',
  'implant',
  'denture',
  'extraction',
  'braces',
  'whitening',
  'toothbrush',
  'gums',
  'toothMissing',
  'calendar',
  'clock',
  'clipboardCheck',
  'bandage',
  'shield',
  'message',
  'user',
  'gauge',
  'package',
  'check',
] as const;

const faq = z.object({ q: z.string(), a: z.string() });

export const treatments = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/treatments' }),
  schema: z.object({
    title: z.string(), // plain name first: "Root canal treatment (RCT)"
    /** Lower-case name used inside sentences and WhatsApp messages: "root canal treatment". */
    shortName: z.string(),
    summary: z.string(), // one sentence: what it is
    /** Value preselected in the booking form when the patient books from this page. */
    concern: cleared(z.enum(concernKeys).default('not-sure')),
    lang,
    order: cleared(z.number().default(100)),
    /** Problem-router keys this treatment answers (tooth-pain, broken-tooth, missing-teeth, gums, alignment, child, check-up, urgent). */
    problems: z.array(z.string()).default([]),
    keyFacts: z.object({
      treatedBy: cleared(reference('dentists').optional()),
      visits: z.string(), // "1–3 visits"
      timePerVisit: z.string(), // "45–90 minutes"
      anaesthesia: z.string(), // "Local anaesthesia"
      recovery: z.string(), // "Back to normal the same day"
    }),
    /**
     * Typical fee range in INR. Final cost after examination; written estimate before treatment.
     * Required on English entries; NOT allowed on local-language entries (src/content/treatments/hi/),
     * whose pages read the numbers from the English entry with the same id (single source of truth).
     * (V2 edit, approved by the coordinating session: was required for every entry.)
     */
    fee: z
      .object({
        from: z.number().int(),
        to: cleared(z.number().int().optional()),
        per: cleared(z.string().optional()), // "per tooth", "per arch"
        includes: cleared(z.string().optional()), // short fragments, ≤ 10 words: "Scaling and polishing. X-rays extra."
        // Optional (2026-12-16): what puts the fee at the lower or upper end; shown in "Why fees vary" on /fees/.
        note: cleared(z.string().optional()),
      })
      .optional(),
    /*
     * Page sections, in the order of the treatment template (report §4). Plain language,
     * facts not adjectives, no banned words. All clinical copy is reviewed by the dentist
     * named in `reviewedBy` before launch.
     */
    /**
     * "Scan first" short texts (2026-12-16), shown by default above "More detail". All optional:
     * without them the page falls back to the long fields (summary, first 3 signs, key facts,
     * first aftercare line, first 3 "call us if" lines), which builds but runs over the word budget.
     * Hindi entries add the same keys in Hindi.
     */
    glance: cleared(
      z
        .object({
          line: cleared(z.string().optional()), // one line under the H1, ≤ 12 words
          forYou: z.array(z.string()).max(3).default([]), // "Is this for me?", ≤ 10 words each
          visits: cleared(z.string().optional()), // fact chip: "1–3 visits"
          numbing: cleared(z.string().optional()), // fact chip: "Numbing injection", "Usually no numbing"
          time: cleared(z.string().optional()), // fact chip: "45–90 min per visit"
          aftercare: cleared(z.string().optional()), // one line; the full guide is linked
          callNow: z.array(z.string()).max(3).default([]), // red "Call us if" box, ≤ 10 words each
        })
        .optional(),
    ),
    signs: z.array(z.string()).default([]), // "Signs you may need it"
    options: z
      .array(
        z.object({
          name: z.string(),
          text: z.string(), // full description, inside "More detail"
          fit: cleared(z.string().optional()), // option card: when it fits, ≤ 10 words ("scan first")
          visits: cleared(z.string().optional()), // option card chip: "1 visit", "2–3 visits"
        }),
      )
      .default([]), // types of this treatment
    /** Alternatives compared, e.g. RCT vs filling vs extraction. */
    alternatives: z
      .array(z.object({ option: z.string(), what: z.string(), suitable: z.string() }))
      .default([]),
    steps: z
      .array(
        z.object({
          title: z.string(), // ≤ 4 words: shown in the "What happens" strip
          text: z.string(), // full text with the diagram, inside "More detail"
          diagram: cleared(z.enum(diagramKeys).optional()),
          icon: cleared(z.enum(stepIconKeys).optional()), // strip icon; Hindi entries use the English one
        }),
      )
      .default([]),
    comfort: z.array(z.string()).default([]), // "Comfort and anaesthesia" — describe the method; no comfort claims (CLAUDE.md banned words)
    aftercare: z.array(z.string()).default([]),
    costFactors: z.array(z.string()).default([]), // what changes the fee
    risks: z.array(z.string()).default([]),
    callUsIf: z.array(z.string()).default([]), // "Call us if…" warning signs
    faqs: z.array(faq).default([]),
    related: z.array(z.string()).default([]), // treatment ids
    reviewedBy: reference('dentists'),
    lastReviewed: z.coerce.date(),
    /**
     * Same meaning as on V2's collections: `false` = not yet approved by the reviewing dentist,
     * and the review stamp shows a visible "pre-launch draft" line. Left out, the stamp shows
     * no line (English entries until they adopt it). (V2 edit, approved by the coordinating session.)
     */
    signedOff: z.boolean().optional(),
    draft: z.boolean().default(false),
  })
    .superRefine((d, ctx) => {
      if (d.lang === 'en' && !d.fee) {
        ctx.addIssue({ code: 'custom', path: ['fee'], message: 'English treatment entries need a fee.' });
      }
      if (d.lang !== 'en' && d.fee) {
        ctx.addIssue({
          code: 'custom',
          path: ['fee'],
          message: 'Local-language entries must not carry fee numbers; the page reads them from the English entry.',
        });
      }
    })
    /*
     * Type-only narrowing: keeps `fee` non-optional for the code that lists English treatments.
     * No value is invented — a Hindi entry has no `fee` at runtime, so any code that wrongly
     * read one would fail the build rather than show a fake number.
     */
    .transform((d) => d as typeof d & { fee: NonNullable<typeof d.fee> }),
});
