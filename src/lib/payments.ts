/**
 * Payment methods, read from content/payment-methods.json at build time.
 *
 * The content file is the source of truth and is edited from /admin/paiements.
 * scripts/build-payments.mjs validates it and sorts it, so everything here can
 * trust its shape.
 *
 * `enabledMethods()` is what the public site must use. The full list is only
 * for the admin, which has to show a hidden method in order to re-enable it.
 */
import methodsJson from '@/data/payment-methods.json';
import type { Locale } from '@/i18n';

export const PAYMENT_METHOD_IDS = ['d17', 'flouci', 'bank', 'wafacash', 'izi', 'kashy'] as const;
export type PaymentMethodId = (typeof PAYMENT_METHOD_IDS)[number];

export type LocalisedText = Record<Locale, string>;

export interface PaymentMethod {
  id: PaymentMethodId;
  enabled: boolean;
  order: number;
  icon: string;
  accent: string;
  /** Heading on the payment card, e.g. "D17 (La Poste)". */
  label: LocalisedText;
  /** Name used inside a sentence, e.g. "virement bancaire". */
  short: LocalisedText;
  summary: LocalisedText;
  /** Rendered verbatim — account numbers live here and nowhere else. */
  details: LocalisedText;
  /** What the customer does once they have paid. */
  afterPayment: LocalisedText;
}

/**
 * Whether a method may be shown to customers.
 *
 * A method with no account details is one nobody can actually pay into, so
 * enabling it would publish a card with an empty box under "Coordonnées".
 * The admin uses this to refuse the switch and say which language is missing.
 */
export function missingDetails(method: PaymentMethod): Locale[] {
  return (['fr', 'ar', 'en'] as Locale[]).filter((l) => !method.details[l]?.trim());
}

/** Every method, hidden ones included, in display order. Admin only. */
export const ALL_PAYMENT_METHODS = methodsJson as PaymentMethod[];

/** The methods the public site may mention. */
export function enabledMethods(): PaymentMethod[] {
  return ALL_PAYMENT_METHODS.filter((m) => m.enabled);
}

/** Looks through every method, hidden ones included. Admin only. */
export function findMethod(id: string | undefined): PaymentMethod | undefined {
  return id ? ALL_PAYMENT_METHODS.find((m) => m.id === id) : undefined;
}

/**
 * Looks only through the active methods.
 *
 * The public site must use this one. A form left open in a tab, or a restored
 * draft, can still carry the id of a method that has since been switched off;
 * resolving it here would put that name into a WhatsApp message after it was
 * meant to disappear.
 */
export function findEnabledMethod(id: string | undefined): PaymentMethod | undefined {
  const method = findMethod(id);
  return method?.enabled ? method : undefined;
}

/**
 * The active methods as a natural phrase: "D17", "D17 ou Flouci",
 * "D17, Flouci ou Wafacash".
 *
 * This is what replaces the four names that used to be typed into every title,
 * description and paragraph. Intl.ListFormat gets the separator and the final
 * conjunction right in all three languages, including Arabic's "أو" — writing
 * that by hand is where this kind of code usually goes wrong.
 */
export function methodListText(locale: Locale): string {
  const names = enabledMethods().map((m) => m.short[locale]);
  if (names.length === 0) return '';
  return new Intl.ListFormat(locale, { style: 'long', type: 'disjunction' }).format(names);
}

/** Same, but joined with "and" — for "we accept X and Y". */
export function methodListTextAnd(locale: Locale): string {
  const names = enabledMethods().map((m) => m.short[locale]);
  if (names.length === 0) return '';
  return new Intl.ListFormat(locale, { style: 'long', type: 'conjunction' }).format(names);
}

/**
 * Substitutes {paiements} (disjunction) and {paiements_et} (conjunction) in any
 * piece of copy, so a single placeholder keeps titles, descriptions, FAQ
 * answers and article prose in step with what is actually switched on.
 */
export function withMethods(text: string, locale: Locale): string {
  if (!text.includes('{paiements')) return text;
  return text
    .replaceAll('{paiements_et}', methodListTextAnd(locale))
    .replaceAll('{paiements}', methodListText(locale));
}
