'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { getDictionary, type Dictionary, type Locale } from '@/i18n';
import { getT } from '@/i18n/t';

type Ctx = {
  locale: Locale;
  dict: Dictionary;
  /** `t('home.hero.title')`, with optional `{{count}}`-style interpolation. */
  t: (key: string, vars?: Record<string, string | number>) => string;
  dir: 'ltr' | 'rtl';
};

const LocaleContext = createContext<Ctx | null>(null);

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const value = useMemo<Ctx>(
    () => ({
      locale,
      dict: getDictionary(locale),
      dir: locale === 'ar' ? 'rtl' : 'ltr',
      // One implementation, shared with the server components. See `getT`.
      t: getT(locale),
    }),
    [locale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Ctx {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used inside <LocaleProvider>');
  return ctx;
}
