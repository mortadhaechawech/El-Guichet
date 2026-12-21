import { Barlow, DM_Sans, Noto_Sans_Arabic } from 'next/font/google';

/**
 * Fonts are self-hosted by `next/font`, so the browser makes no request to a
 * font CDN and the CSP needs no `font-src` host beyond `'self'`.
 */
export const barlow = Barlow({
  subsets: ['latin', 'latin-ext'],
  weight: ['600', '700', '800'],
  display: 'swap',
  variable: '--font-display',
  fallback: ['system-ui', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
});

export const dmSans = DM_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-body',
  fallback: ['system-ui', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
});

export const notoArabic = Noto_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-arabic',
  fallback: ['Segoe UI', 'Tahoma', 'sans-serif'],
});

const SYSTEM = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

/** What `createAppTheme` reads; the CSS variables are set on <html>. */
export const FONT_STACKS = {
  display: `var(--font-display), ${SYSTEM}`,
  body: `var(--font-body), ${SYSTEM}`,
  arabic: `var(--font-arabic), var(--font-body), ${SYSTEM}`,
};

export const fontVariables = `${barlow.variable} ${dmSans.variable} ${notoArabic.variable}`;
