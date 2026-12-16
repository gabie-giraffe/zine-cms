// Full-width images at the top (`hero:`) and bottom (`footer-image:`) of a post or page.
// Both take an image path, or an object:
//   hero:
//     image: "[[photo.jpg]]"
//     alt: Kiln at dawn          (default: empty, i.e. decorative)
//     overlay-title: true        (hero only: the title sits on the picture)
//     cutoff: 60vh               (a length: the most of the picture shown; or a ratio like 21/9)
//     focus: bottom              (which part stays in view when it's cut: top, center, bottom, left, right, "50% 30%")
//     fade: true                 (fade into the background where the picture meets the text; or a length: fade: 50%)
// Themes style them with the --hero-* variables (styles/entry.css).
import { z } from 'astro/zod';

const LENGTH = /^\d+(\.\d+)?(px|rem|em|vh|svh|dvh|lvh|vw)$/;
const RATIO = /^\d+(\.\d+)?\s*[/:]\s*\d+(\.\d+)?$/;
const FADE = /^\d+(\.\d+)?(px|rem|em|vh|%)$/;
const FOCUS = /^((top|bottom|left|right|center|\d+(\.\d+)?%)\s*){1,2}$/;

export interface HeroImage {
  image: string;
  alt: string;
  overlayTitle: boolean;
  fade: boolean;
  /** Inline CSS variables (--hero-cutoff, --hero-ratio, --hero-focus, --hero-fade), if any */
  style?: string;
}

/** Schema for `hero` (withTitle) or `footer-image`. A bare string is the image. */
export function heroSchema(field: string, withTitle: boolean) {
  const shape = {
    image: z.string({ message: `\`${field}\` needs an \`image\`` }),
    alt: z.string().default(''),
    cutoff: z
      .union([z.string(), z.number()])
      .optional()
      .refine((v) => v === undefined || LENGTH.test(String(v).trim()) || RATIO.test(String(v).trim()), {
        message: `\`${field}.cutoff\` must be a length (60vh, 420px, 30rem) or a ratio (21/9)`,
      }),
    focus: z
      .string()
      .optional()
      .refine((v) => v === undefined || FOCUS.test(v.trim()), {
        message: `\`${field}.focus\` must be top, center, bottom, left, right, or percentages like "50% 30%"`,
      }),
    fade: z
      .union([z.boolean(), z.string(), z.number()])
      .default(false)
      .refine((v) => typeof v === 'boolean' || FADE.test(String(v).trim()), {
        message: `\`${field}.fade\` must be true, false, or a length like 40% or 8rem`,
      }),
    ...(withTitle ? { 'overlay-title': z.boolean().default(false) } : {}),
  };
  return z
    .preprocess((v) => (typeof v === 'string' ? { image: v } : v), z.object(shape).strict())
    .transform((v): HeroImage => {
      const vars: string[] = [];
      const cut = v.cutoff === undefined ? undefined : String(v.cutoff).trim();
      if (cut && RATIO.test(cut)) vars.push(`--hero-ratio:${cut.replace(':', '/')}`);
      else if (cut) vars.push(`--hero-cutoff:${cut}`);
      if (v.focus) vars.push(`--hero-focus:${v.focus.trim()}`);
      if (typeof v.fade !== 'boolean') vars.push(`--hero-fade:${String(v.fade).trim()}`);
      return {
        image: v.image,
        alt: v.alt,
        overlayTitle: Boolean((v as { 'overlay-title'?: boolean })['overlay-title']),
        fade: v.fade !== false,
        style: vars.length ? vars.join(';') : undefined,
      };
    })
    .optional();
}
