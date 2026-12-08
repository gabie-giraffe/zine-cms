// Content collections for a zine. Its src/content.config.ts re-exports these.
// Layouts and allowed colour overrides come from the zine's theme (theme/theme.config.mjs).
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import theme from '@zine/theme/theme.config.mjs';
import type { ThemeConfig } from './types';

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

export const collections = {
  entries: defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: './.zine/content/entries' }),
    schema: z.object({
      title: z.string(),
      created: z.coerce.date(),
      updated: z.coerce.date().optional(),
      tags,
      summary: z.string().optional(),
      layout,
      theme: overrides,
      cover: z.string().optional(),
      draft: z.boolean().default(false),
    }),
  }),
  gallery: defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: './.zine/content/gallery' }),
    schema: z.object({
      title: z.string(),
      created: z.coerce.date(),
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
    }),
  }),
};
