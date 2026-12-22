import { WHATSAPP } from '@/config';
import { findEnabledMethod, withMethods, type PaymentMethodId } from '@/lib/payments';
import type { Dictionary, Locale } from '@/i18n';
import { translate } from '@/i18n';
import { formatPrice, localized, type Plan, type Product } from './catalog';

/**
 * Order reference: `EG-YYMMDD-XXXX`, generated in the browser.
 *
 * It is a human-readable handle for the WhatsApp thread, not a secret and not
 * an identifier of the customer: nothing is stored anywhere.
 */
export function makeOrderRef(now: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  const date = `${String(now.getFullYear()).slice(2)}${p(now.getMonth() + 1)}${p(now.getDate())}`;
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no I/O/0/1, easier to read aloud
  let suffix = '';
  const buf = new Uint8Array(4);
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    globalThis.crypto.getRandomValues(buf);
    for (const b of buf) suffix += alphabet[b % alphabet.length];
  } else {
    for (let i = 0; i < 4; i += 1) suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `EG-${date}-${suffix}`;
}

export type OrderDraft = {
  product: Product;
  plan: Plan;
  paymentMethod?: PaymentMethodId | '';
  name?: string;
  email?: string;
  reference: string;
};

/**
 * The prefilled WhatsApp message, in the visitor's language.
 *
 * It deliberately carries no password, card or ID field — there is nowhere on
 * the site to type one.
 */
export function buildOrderMessage(draft: OrderDraft, locale: Locale, dict: Dictionary): string {
  const t = (k: string) => withMethods(translate(dict, k), locale);
  const currency = t('common.currency');
  const lines: string[] = [t('whatsapp.messageIntro'), ''];

  lines.push(`• ${t('whatsapp.messageProduct')}: ${draft.product.name}`);
  lines.push(`• ${t('whatsapp.messagePlan')}: ${localized(draft.plan.label, locale)}`);
  lines.push(
    `• ${t('whatsapp.messagePrice')}: ${
      draft.plan.priceTND > 0 ? `${formatPrice(draft.plan.priceTND, locale)} ${currency}` : t('common.priceToConfirm')
    }`,
  );

  const method = findEnabledMethod(draft.paymentMethod);
  if (method) lines.push(`• ${t('whatsapp.messagePayment')}: ${method.label[locale]}`);
  if (draft.name?.trim()) lines.push(`• ${t('whatsapp.messageName')}: ${draft.name.trim()}`);
  if (draft.email?.trim()) lines.push(`• ${t('whatsapp.messageEmail')}: ${draft.email.trim()}`);

  lines.push(`• ${t('whatsapp.messageRef')}: ${draft.reference}`);
  lines.push('', t('whatsapp.messageOutro'));

  return lines.join('\n');
}

/** `https://wa.me/<number>?text=<url-encoded message>`. */
export function whatsappUrl(message?: string): string {
  const base = `https://wa.me/${WHATSAPP.number}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function orderUrl(draft: OrderDraft, locale: Locale, dict: Dictionary): string {
  return whatsappUrl(buildOrderMessage(draft, locale, dict));
}
