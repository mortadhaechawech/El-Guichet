import { Barlow, DM_Sans } from 'next/font/google';

/**
 * The Latin faces, self-hosted by `next/font`: the browser makes no request to
 * a font CDN and the CSP needs no `font-src` host beyond `'self'`.
 *
 * Only the weights the type scale actually uses are requested, and only the
 * `latin` subset — French accents live in it, and `latin-ext` doubled the
 * number of preloaded files for nothing.
 *
 * The Arabic face is deliberately in `fonts-arabic.ts`: `next/font` preloads
 * every family in a route's module graph, so importing it here would have made
 * the French pages fetch it too.
 */
export const barlow = Barlow({
  subsets: ['latin'],
  // Display sizes only: h1/h2 at 800, h3 at 700.
  weight: ['700', '800'],
  display: 'swap',
  variable: '--font-display',
  fallback: ['system-ui', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
  adjustFontFallback: true,
});

export const dmSans = DM_Sans({
  subsets: ['latin'],
  // No `weight`: DM Sans is variable on Google Fonts, so one file covers
  // 400–700 instead of four separate static files.
  display: 'swap',
  variable: '--font-body',
  fallback: ['system-ui', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
  adjustFontFallback: true,
});

const SYSTEM = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

/** What `createAppTheme` reads; the CSS variables are set on <html>. */
export const FONT_STACKS = {
  display: `var(--font-display), ${SYSTEM}`,
  body: `var(--font-body), ${SYSTEM}`,
  arabic: `var(--font-arabic), var(--font-body), ${SYSTEM}`,
};

/** The class that defines `--font-display` and `--font-body`. */
export const latinFontVariables = `${barlow.variable} ${dmSans.variable}`;
