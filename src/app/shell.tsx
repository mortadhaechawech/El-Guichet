import type { ReactNode } from 'react';
import InitColorSchemeScript from '@mui/material/InitColorSchemeScript';
import { LocaleProvider } from '@/components/providers/LocaleProvider';
import { ThemeRegistry } from '@/components/providers/ThemeRegistry';
import { MainLayout } from '@/components/layout/MainLayout';
import { fontVariables } from '@/theme/fonts';
import { LOCALE_META, type Locale } from '@/i18n';
import { OrganizationJsonLd } from '@/components/seo/JsonLd';

/**
 * The single `<html>` shell, shared by the French tree (served at the root) and
 * the prefixed `/ar` and `/en` trees. Both call it with their own locale, so
 * `lang` and `dir` are correct in the static HTML with no client-side patching.
 */
export function AppShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const meta = LOCALE_META[locale];
  return (
    <html lang={meta.htmlLang} dir={meta.dir} suppressHydrationWarning className={fontVariables}>
      <body>
        {/* Applies the stored colour scheme before first paint, so dark mode never flashes. */}
        <InitColorSchemeScript attribute="data-color-scheme" modeStorageKey="elguichet-mode" colorSchemeStorageKey="elguichet-scheme" defaultMode="system" />
        <LocaleProvider locale={locale}>
          <ThemeRegistry locale={locale}>
            <MainLayout>{children}</MainLayout>
          </ThemeRegistry>
        </LocaleProvider>
        <OrganizationJsonLd locale={locale} />
      </body>
    </html>
  );
}
