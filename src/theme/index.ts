import { createTheme, type Theme } from '@mui/material/styles';
import { darkPalette, lightPalette } from './palette';
import { buildTypography } from './typography';
import { customShadows } from './shadows';
import { buildComponents } from './components';
import type { Locale } from '@/i18n';

/**
 * One theme per locale: Arabic swaps both font stacks and flips direction.
 * MUI CSS variables drive light/dark, so the mode switch is a single attribute
 * on <html> with no re-render and no flash.
 */
export function createAppTheme(locale: Locale, fonts: { display: string; body: string; arabic: string }): Theme {
  const isAr = locale === 'ar';
  const display = isAr ? fonts.arabic : fonts.display;
  const body = isAr ? fonts.arabic : fonts.body;

  return createTheme({
    direction: isAr ? 'rtl' : 'ltr',
    cssVariables: { colorSchemeSelector: 'data-color-scheme', cssVarPrefix: 'mui' },
    colorSchemes: {
      light: { palette: lightPalette },
      dark: { palette: darkPalette },
    },
    typography: buildTypography(display, body),
    shape: { borderRadius: 8 },
    customShadows,
    components: buildComponents(),
  });
}

export { customShadows };
