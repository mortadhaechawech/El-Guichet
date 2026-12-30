import type { ReactNode } from 'react';
import '@/styles/ds.css';
import InitColorSchemeScript from '@mui/material/InitColorSchemeScript';
import { LocaleProvider } from '@/components/providers/LocaleProvider';
import { ThemeRegistry } from '@/components/providers/ThemeRegistry';
import { MainLayout } from '@/components/layout/MainLayout';
import { CartProvider } from '@/components/providers/CartProvider';
import { LOCALE_META, type Locale } from '@/i18n';
import { OrganizationJsonLd } from '@/components/seo/JsonLd';
import { Umami } from '@/components/analytics/Umami';

/**
 * The single `<html>` shell, shared by the French tree (served at the root) and
 * the prefixed `/ar` and `/en` trees. Both call it with their own locale, so
 * `lang` and `dir` are correct in the static HTML with no client-side patching.
 */
export function AppShell({
  locale,
  fontClassName,
  children,
}: {
  locale: Locale;
  /**
   * The font class for this tree. Each root layout passes its own, so the
   * French pages never preload the Arabic face — `next/font` preloads every
   * family in a route's module graph, not only the ones a page renders.
   */
  fontClassName: string;
  children: ReactNode;
}) {
  const meta = LOCALE_META[locale];
  return (
    <html lang={meta.htmlLang} dir={meta.dir} suppressHydrationWarning className={fontClassName}>
      <body>
        {/* Applies the stored colour scheme before first paint, so dark mode never flashes. */}
        <InitColorSchemeScript attribute="data-color-scheme" modeStorageKey="elguichet-mode" colorSchemeStorageKey="elguichet-scheme" defaultMode="system" />
        <LocaleProvider locale={locale}>
          <ThemeRegistry locale={locale}>
            {/*
              Inside the theme and above the layout: the header counter and the
              cart page then read one state without either owning it. Mounted on
              the public trees only — /admin has its own shell.
            */}
            <CartProvider>
              <MainLayout>{children}</MainLayout>
            </CartProvider>
          </ThemeRegistry>
        </LocaleProvider>
        <OrganizationJsonLd locale={locale} />
        <Umami />
      </body>
    </html>
  );
}
