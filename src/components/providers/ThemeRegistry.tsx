'use client';

import { useMemo, type ReactNode } from 'react';
import { ThemeProvider, type Theme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';
import { createAppTheme } from '@/theme';
import { rtlStylisPlugins } from '@/theme/rtl';
import { FONT_STACKS } from '@/theme/fonts';
import type { Locale } from '@/i18n';

/**
 * Emotion + MUI wiring for the App Router.
 *
 * Arabic gets its own Emotion cache running `stylis-plugin-rtl`, so logical
 * properties are flipped as the CSS is generated instead of being patched with
 * `[dir="rtl"]` overrides later.
 */
export function ThemeRegistry({ locale, children }: { locale: Locale; children: ReactNode }) {
  const isRtl = locale === 'ar';
  const theme: Theme = useMemo(() => createAppTheme(locale, FONT_STACKS), [locale]);
  const cacheOptions = useMemo(
    () => (isRtl ? { key: 'mui-rtl', stylisPlugins: rtlStylisPlugins } : { key: 'mui' }),
    [isRtl],
  );

  return (
    <AppRouterCacheProvider options={cacheOptions}>
      <ThemeProvider
        theme={theme}
        defaultMode="system"
        modeStorageKey="elguichet-mode"
        colorSchemeStorageKey="elguichet-scheme"
      >
        <CssBaseline />
        {children}
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
