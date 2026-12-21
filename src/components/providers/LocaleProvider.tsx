'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { getDictionary, translate, type Dictionary, type Locale } from '@/i18n';

type Ctx = {
  locale: Locale;
  dict: Dictionary;
  /** `t('home.hero.title')`, with optional `{{count}}`-style interpolation. */
  t: (key: string, vars?: Record<string, string | number>) => string;
  dir: 'ltr' | 'rtl';
};

const LocaleContext = createContext<Ctx | null>(null);

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const value = useMemo<Ctx>(() => {
    const dict = getDictionary(locale);
    return {
      locale,
      dict,
      dir: locale === 'ar' ? 'rtl' : 'ltr',
      t: (key, vars) => {
        // `key_one` / `key_other` when a count is passed, so plurals read right.
        let lookup = key;
        if (vars && typeof vars.count === 'number') {
          const suffix = vars.count === 1 ? '_one' : '_other';
          const plural = translate(dict, key + suffix);
          if (plural !== key + suffix) lookup = key + suffix;
        }
        let s = translate(dict, lookup);
        if (vars) {
          for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{{${k}}}`, String(v));
        }
        return s;
      },
    };
  }, [locale]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Ctx {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used inside <LocaleProvider>');
  return ctx;
}
