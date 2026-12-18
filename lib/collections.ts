// Content collections for a zine. Its src/content.config.ts re-exports these.
// Layouts and allowed colour overrides come from the zine's theme (theme/theme.config.mjs).
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import theme from '@zine/theme/theme.config.mjs';
import type { ThemeConfig } from './types';
import { heroSchema } from './hero';

const t = theme as ThemeConfig;
const layouts = t.layouts as [string, ...string[]];
const defaultLayout = t.defaultLayout ?? layouts[0];
const allowed = t.overrides ?? ['background', 'text', 'accent', 'font'];

const tags = z
  .union([z.array(z.string()), z.string()])
  .optional()
  .transform((v) =>
    (Array.isArray(v) ? v : v ? v.split(',') : [])
      .map((x) => x.trim().replace(/^#/, '').toLowerCase())
      .filter(Boolean),
  );

const layout = z
  .string()
  .optional()
  .transform((v) => v ?? defaultLayout)
  .refine((v) => layouts.includes(v), {
    message: `Unknown layout. The "${t.name}" theme offers: ${layouts.join(', ')}`,
  });

const overrides = z
  .object({
    background: z.string().optional(),
    text: z.string().optional(),
    accent: z.string().optional(),
    font: z.string().optional(),
  })
  .optional()
  .superRefine((v, ctx) => {
    for (const k of Object.keys(v ?? {})) {
      if (!allowed.includes(k as never))
        ctx.addIssue({
          code: 'custom',
          message: `The "${t.name}" theme doesn't allow a "${k}" override. Allowed: ${allowed.join(', ') || 'none'}`,
        });
    }
  });

// Pages keep the shell look unless they ask for a layout; a page with only `theme:` uses the default layout.
const pageLayout = z
  .string()
  .optional()
  .refine((v) => v === undefined || layouts.includes(v), {
    message: `Unknown layout. The "${t.name}" theme offers: ${layouts.join(', ')}`,
  });

// Normalized by the sync: start "YYYY-MM-DD" or "YYYY-MM-DDTHH:MM", end likewise (same format), where free text.
// Astro's YAML reader turns an unquoted 2027-01-14 back into a Date, so accept that too (as UTC wall time).
const when = z.preprocess(
  (v) => (v instanceof Date ? v.toISOString().slice(0, 16).replace(/T00:00$/, '') : v),
  z.string().regex(/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/),
);
const event = z
  .object({ start: when, end: when.optional(), where: z.string().optional(), timeZone: z.string().optional() })
  .optional();

export const collections = {
  entries: defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: './.zine/content/entries' }),
    schema: z.object({
      title: z.string(),
      // `published-on` in your notes; the sync stores it as publishedOn (a wall-clock time, marked UTC).
      publishedOn: z.coerce.date(),
      updated: z.coerce.date().optional(),
      tags,
      summary: z.string().optional(),
      layout,
      theme: overrides,
      // Social link preview image (`thumbnail:`). Shown nowhere on the page itself.
      thumbnail: z.string().optional(),
      hero: heroSchema('hero', true),
      footerImage: heroSchema('footer-image', false),
      draft: z.boolean().default(false),
      // `noindex: true` asks search engines to skip the entry's page and leaves it out of /sitemap.xml.
      // It stays on the timeline, RSS and related lists.
      noindex: z.boolean().default(false),
      // `unlisted: true` goes further: also off the timeline, index, RSS, related lists and calendar.
      // Only a direct link or a [[wikilink]] reaches it.
      unlisted: z.boolean().default(false),
      event,
    }),
  }),
  gallery: defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: './.zine/content/gallery' }),
    schema: z.object({
      title: z.string(),
      publishedOn: z.coerce.date(),
      image: z.string(),
      alt: z.string().optional(),
      medium: z.string().optional(),
      description: z.string().optional(),
      tags,
    }),
  }),
  pages: defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: './.zine/content/pages' }),
    schema: z.object({
      title: z.string(),
      description: z.string().optional(),
      order: z.number().default(100),
      footer: z.boolean().default(true),
      layout: pageLayout,
      theme: overrides,
      thumbnail: z.string().optional(),
      hero: heroSchema('hero', true),
      footerImage: heroSchema('footer-image', false),
      // `unlisted: true`: out of the footer and the sitemap, and search engines are asked to skip it.
      unlisted: z.boolean().default(false),
    }),
  }),
};
