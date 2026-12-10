// Layout helpers that read the zine's theme config.
import theme from '@zine/theme/theme.config.mjs';
import type { ThemeConfig } from './types';

const t = theme as ThemeConfig;
export const defaultLayout = t.defaultLayout ?? t.layouts[0];

/** The layout a page renders with: its `layout:`, the default layout if it only sets `theme:`, else undefined (shell look). */
export function pageLayoutOf(data: { layout?: string; theme?: object }) {
  return data.layout ?? (data.theme ? defaultLayout : undefined);
}
