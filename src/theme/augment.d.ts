import '@mui/material/styles';
import type { CustomShadows } from './shadows';

/**
 * The reference's palette has two extra stops per ramp (`lighter`, `darker`)
 * and a `…Channel` string for every colour; MUI's own types are widened here so
 * `theme.palette.primary.lighter` type-checks.
 */
declare module '@mui/material/styles' {
  interface PaletteColor {
    lighter: string;
    darker: string;
    lighterChannel: string;
    lightChannel: string;
    mainChannel: string;
    darkChannel: string;
    darkerChannel: string;
    contrastTextChannel: string;
  }
  interface SimplePaletteColorOptions {
    lighter?: string;
    darker?: string;
    lighterChannel?: string;
    lightChannel?: string;
    mainChannel?: string;
    darkChannel?: string;
    darkerChannel?: string;
    contrastTextChannel?: string;
  }
  interface TypeBackground {
    neutral: string;
  }
  interface Theme {
    customShadows: CustomShadows;
  }
  interface ThemeOptions {
    customShadows?: CustomShadows;
  }
  interface TypographyVariants {
    fontWeightSemiBold: number;
  }
  interface TypographyVariantsOptions {
    fontWeightSemiBold?: number;
  }
}

declare module '@mui/material/Button' {
  interface ButtonPropsVariantOverrides {
    soft: true;
  }
}
