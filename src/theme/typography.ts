import type { TypographyVariantsOptions } from '@mui/material/styles';

/** `pxToRem(24)` -> `'1.5rem'` (16px root). */
export const pxToRem = (v: number) => `${v / 16}rem`;

/** Fluid sizes: the reference grows display type between sm and lg. */
const responsive = (sm: number, md: number, lg: number) => ({
  '@media (min-width:600px)': { fontSize: pxToRem(sm) },
  '@media (min-width:900px)': { fontSize: pxToRem(md) },
  '@media (min-width:1200px)': { fontSize: pxToRem(lg) },
});

/**
 * Builds the type scale (DESIGN-SYSTEM.md §2).
 * `display` is Barlow for latin, Noto Sans Arabic for `ar`; `body` is DM Sans.
 */
export function buildTypography(display: string, body: string): TypographyVariantsOptions {
  return {
    fontFamily: body,
    fontWeightLight: 300,
    fontWeightRegular: 400,
    fontWeightMedium: 500,
    fontWeightSemiBold: 600,
    fontWeightBold: 700,
    h1: { fontFamily: display, fontWeight: 800, lineHeight: 1.25, fontSize: pxToRem(40), letterSpacing: '-0.5px', ...responsive(52, 58, 64) },
    h2: { fontFamily: display, fontWeight: 800, lineHeight: 1.333, fontSize: pxToRem(32), letterSpacing: '-0.25px', ...responsive(40, 44, 48) },
    h3: { fontFamily: display, fontWeight: 700, lineHeight: 1.5, fontSize: pxToRem(24), ...responsive(26, 30, 32) },
    h4: { fontFamily: body, fontWeight: 700, lineHeight: 1.5, fontSize: pxToRem(20), ...responsive(20, 24, 24) },
    h5: { fontFamily: body, fontWeight: 700, lineHeight: 1.5, fontSize: pxToRem(18), ...responsive(19, 20, 20) },
    h6: { fontFamily: body, fontWeight: 600, lineHeight: 1.556, fontSize: pxToRem(17), ...responsive(18, 18, 18) },
    subtitle1: { fontWeight: 600, lineHeight: 1.5, fontSize: pxToRem(16) },
    subtitle2: { fontWeight: 600, lineHeight: 1.571, fontSize: pxToRem(14) },
    body1: { lineHeight: 1.5, fontSize: pxToRem(16) },
    body2: { lineHeight: 1.571, fontSize: pxToRem(14) },
    caption: { lineHeight: 1.5, fontSize: pxToRem(12) },
    overline: { fontWeight: 700, lineHeight: 1.5, fontSize: pxToRem(12), textTransform: 'uppercase', letterSpacing: '0.5px' },
    button: { fontWeight: 700, lineHeight: 1.714, fontSize: pxToRem(14), textTransform: 'none' },
  };
}
