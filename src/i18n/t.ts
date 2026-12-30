import { getDictionary, translate, type Locale } from '@/i18n';
import { withMethods } from '@/lib/payments';

export type Translate = (key: string, vars?: Record<string, string | number>) => string;

/**
 * The translator, as a plain function.
 *
 * This is the whole reason the static sections can be server components. They
 * used to reach for `useLocale()`, which is React context, which forced every
 * one of them to be a client component and to hydrate — for text that never
 * changes after it is printed.
 *
 * `LocaleProvider` now builds its own `t` from this function rather than
 * keeping a second copy of the logic, so the two cannot drift: a plural rule
 * or a payment-method substitution fixed here is fixed in both.
 */
export function getT(locale: Locale): Translate {
  const dict = getDictionary(locale);
  return (key, vars) => {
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
    // `{paiements}` becomes the list of methods that are actually switched on,
    // so copy never names one the owner has hidden.
    return withMethods(s, locale);
  };
}
