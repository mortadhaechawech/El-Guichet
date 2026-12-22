import { SITE } from '@/config';
import { ROUTES, route, type Locale } from '@/i18n';
import type { Localized } from '@/lib/catalog';
import data from '@/data/message-templates.json';

/**
 * A follow-up message I send by hand from /admin/messages.
 *
 * These are not the storefront's words: they are mine, sent to one customer
 * after they have paid. Nothing here is ever sent automatically — the admin
 * only opens WhatsApp with the text ready, and I press send.
 */
export type MessageTemplate = {
  id: string;
  order: number;
  icon: string;
  label: Localized;
  body: Localized;
};

export const MESSAGE_TEMPLATES: MessageTemplate[] = data.templates as MessageTemplate[];

export function getTemplate(id: string): MessageTemplate | undefined {
  return MESSAGE_TEMPLATES.find((t) => t.id === id);
}

/** What the admin form can fill in. Every value is optional. */
export type MessageFields = {
  produit?: string;
  formule?: string;
  reference?: string;
  fin?: string;
};

/**
 * The end date as a customer reads it, not as the date field stores it.
 *
 * The form holds `2027-01-22`; nobody writes a date that way in a message.
 * Arabic is pinned to latin digits: the Arabic-Indic ones are correct, but a
 * customer comparing the date against their bank's SMS or the platform's own
 * screen reads latin digits everywhere else.
 */
function formatEnd(value: string, locale: Locale): string {
  const [y, m, d] = value.split('-').map(Number);
  if (!y || !m || !d) return value;
  const tag = { fr: 'fr-TN', ar: 'ar-TN-u-nu-latn', en: 'en-GB' }[locale];
  try {
    return new Intl.DateTimeFormat(tag, { day: 'numeric', month: 'long', year: 'numeric' }).format(
      new Date(Date.UTC(y, m - 1, d)),
    );
  } catch {
    return value;
  }
}

/** The replacement policy, as a full link in the customer's language. */
export function policyUrl(locale: Locale): string {
  return `${SITE.url}${route(locale, 'refund')}/`.replace(/([^:])\/\/+/g, '$1/');
}

/**
 * Fills a template and drops every line that still wants a value I did not
 * type.
 *
 * A line goes if any variable on it is empty, the whole line, label included:
 * an end date nobody typed must not leave "📅 Valable jusqu'au" dangling at
 * the customer's end, which reads as a mistake and invites a question I would
 * then have to answer. {politique} is always filled, so it never removes
 * anything. Templates are written one field per line for this reason.
 */
export function fillTemplate(template: MessageTemplate, locale: Locale, fields: MessageFields): string {
  const values: Record<string, string> = {
    produit: fields.produit?.trim() ?? '',
    formule: fields.formule?.trim() ?? '',
    reference: fields.reference?.trim() ?? '',
    fin: fields.fin?.trim() ? formatEnd(fields.fin.trim(), locale) : '',
    politique: policyUrl(locale),
  };

  return template.body[locale]
    .split('\n')
    .filter((line) => [...line.matchAll(/\{([a-z]+)\}/g)].every((m) => values[m[1]]))
    .map((line) => line.replace(/\{([a-z]+)\}/g, (_, v: string) => values[v] ?? ''))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * `https://api.whatsapp.com/send?phone=<customer>&text=<message>`.
 *
 * Not wa.me, for the reason spelled out in src/lib/order.ts: its redirect
 * turns every emoji into a black diamond.
 */
export function customerWhatsappUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '');
  return `https://api.whatsapp.com/send?phone=${digits}&text=${encodeURIComponent(message)}`;
}

/**
 * Tunisian numbers are eight digits; with the country code, eleven.
 * Accepts either, so I can type what the customer sent me.
 */
export function normalizePhone(input: string): { digits: string; valid: boolean; hint: string } {
  const digits = input.replace(/\D/g, '');
  if (digits.length === 8) return { digits: `216${digits}`, valid: true, hint: `+216 ${digits}` };
  if (digits.length === 11 && digits.startsWith('216')) {
    return { digits, valid: true, hint: `+216 ${digits.slice(3)}` };
  }
  if (digits.length >= 10 && digits.length <= 15) return { digits, valid: true, hint: `+${digits}` };
  return { digits, valid: false, hint: '' };
}

export const TEMPLATE_VARIABLES = ['produit', 'formule', 'reference', 'fin', 'politique'] as const;
export { ROUTES };
