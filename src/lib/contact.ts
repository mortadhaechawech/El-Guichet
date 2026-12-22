import contactJson from '@/data/contact.json';
import type { Locale } from '@/i18n';

/** Written by scripts/build-contact.mjs from content/contact.json. */
type Contact = { hours: Record<Locale, string> };

export const CONTACT_CONTENT = contactJson as Contact;

/**
 * The opening hours, or an empty string.
 *
 * Empty is the default and the honest answer: until the owner types real hours
 * in /admin/contact, every surface that would show them hides instead. The
 * site used to ship "Tous les jours, 9h – 22h", which nobody had confirmed.
 */
export function openingHours(locale: Locale): string {
  return CONTACT_CONTENT.hours[locale]?.trim() ?? '';
}
