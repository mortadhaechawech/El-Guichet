import { Almarai } from 'next/font/google';
import { latinFontVariables } from './fonts';

/**
 * The Arabic face, in its own module so it is only in the module graph of the
 * `/ar` and `/en` route tree. `next/font` preloads every family a route
 * imports, so keeping this out of `fonts.ts` is what stops the French pages
 * from fetching an Arabic font they never render.
 *
 * Almarai rather than Noto Sans Arabic: Noto is variable-only on Google Fonts
 * and its Arabic subset is a single 162 KiB file, which was the heaviest asset
 * on the site and held back the Arabic pages' LCP. Almarai covers the same
 * three weights in about 55 KiB, and its geometric UI shapes sit closer to
 * DM Sans than Noto's text shapes do.
 */
export const arabicFont = Almarai({
  subsets: ['arabic'],
  weight: ['400', '700', '800'],
  display: 'swap',
  variable: '--font-arabic',
  fallback: ['Segoe UI', 'Tahoma', 'sans-serif'],
});

/** Latin plus Arabic: Arabic pages still set Latin text (the wordmark, prices). */
export const intlFontVariables = `${latinFontVariables} ${arabicFont.variable}`;
