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

/**
 * Where the browser keeps the reference it generated.
 *
 * A fresh one on every mount would be a different reference each time the page
 * is reloaded, and the "I have paid" button would then quote a reference the
 * order was never sent under. One key per product, because a customer can have
 * two orders open in two tabs.
 */
const REF_KEY = (slug: string) => `eg-ref-${slug}`;

/**
 * The reference for this product: the one already issued if there is one, a
 * new one otherwise. Browser-only — it is called from an effect, never during
 * render, so the server and the first client pass agree.
 */
export function orderRef(slug: string): string {
  try {
    const kept = window.localStorage.getItem(REF_KEY(slug));
    if (kept && /^EG-\d{6}-[A-Z0-9]{4}$/.test(kept)) return kept;
  } catch {
    // Private browsing can refuse storage outright. A reference that lasts
    // only for this page is still better than none.
  }
  const fresh = makeOrderRef();
  try {
    window.localStorage.setItem(REF_KEY(slug), fresh);
  } catch {
    /* ignored, as above */
  }
  return fresh;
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
/**
 * One emoji per field, the same set in all three languages, so the message
 * reads the same whatever the page's language.
 */
export const EMOJI = {
  product: '🛒',
  plan: '📦',
  price: '💰',
  payment: '💳',
  email: '📧',
  name: '👤',
  reference: '🔖',
} as const;

/**
 * French puts a space before a colon, Arabic and English do not. A plain
 * space, not a narrow no-break one: WhatsApp's own composer does not always
 * render U+202F, and a box in place of a space would look worse than the
 * typographic slip it fixes.
 */
export const COLON: Record<Locale, string> = { fr: ' : ', ar: ': ', en: ': ' };

/** `🔖 Référence : EG-...` — one field, spaced the way the language wants. */
export function messageField(emoji: string, label: string, value: string, locale: Locale): string {
  return `${emoji} ${label}${COLON[locale]}${value}`;
}

/**
 * The prefilled WhatsApp message, in the visitor's language.
 *
 * It deliberately carries no password, card or ID field — there is nowhere on
 * the site to type one. The optional name and email lines are left out
 * entirely when empty, rather than sent as an empty label.
 */
export function buildOrderMessage(draft: OrderDraft, locale: Locale, dict: Dictionary): string {
  const t = (k: string) => withMethods(translate(dict, k), locale);
  const sep = COLON[locale];
  const field = (emoji: string, label: string, value: string) => `${emoji} ${label}${sep}${value}`;

  const lines: string[] = [t('whatsapp.messageGreeting'), t('whatsapp.messageIntro'), ''];

  lines.push(field(EMOJI.product, t('whatsapp.messageProduct'), localized(draft.product.name, locale)));
  lines.push(field(EMOJI.plan, t('whatsapp.messagePlan'), localized(draft.plan.label, locale)));
  lines.push(
    field(
      EMOJI.price,
      t('whatsapp.messagePrice'),
      draft.plan.priceTND > 0
        ? `${formatPrice(draft.plan.priceTND, locale)} ${t('common.currency')}`
        : t('common.priceToConfirm'),
    ),
  );

  const method = findEnabledMethod(draft.paymentMethod);
  if (method) lines.push(field(EMOJI.payment, t('whatsapp.messagePayment'), method.label[locale]));
  if (draft.email?.trim()) lines.push(field(EMOJI.email, t('whatsapp.messageEmail'), draft.email.trim()));
  if (draft.name?.trim()) lines.push(field(EMOJI.name, t('whatsapp.messageName'), draft.name.trim()));

  // Empty only in the instant before hydration generates it.
  if (draft.reference) lines.push(field(EMOJI.reference, t('whatsapp.messageRef'), draft.reference));
  lines.push('', t('whatsapp.messageOutro'));

  return lines.join('\n');
}

/**
 * `https://api.whatsapp.com/send?phone=<number>&text=<url-encoded message>`.
 *
 * Not the shorter `wa.me/<number>`, which this message cannot survive. wa.me
 * answers with a 301 to this very endpoint, and its redirect replaces every
 * UTF-8 sequence longer than two bytes with U+FFFD, the replacement
 * character. Measured against the live service, sending `👋 ✅ é مرحبا`:
 *
 *   wa.me ->    %EF%BF%BD %EF%BF%BD %C3%A9 %D9%85%D8%B1%D8%AD%D8%A8%D8%A7
 *   this one -> %F0%9F%91%8B %E2%9C%85 %C3%A9 %D9%85%D8%B1%D8%AD%D8%A8%D8%A7
 *
 * So Arabic (two bytes a letter) and accented French came through either way,
 * and every emoji arrived as a black diamond through wa.me. On a phone the
 * link never reaches that server — the system hands it straight to the app —
 * which is why the emoji look right on mobile and break on WhatsApp Web and
 * the desktop app, where the browser really does follow the redirect.
 */
/**
 * The second message of the flow: the customer has paid and is about to
 * attach the screenshot.
 *
 * It carries the reference and the amount and nothing else that matters —
 * the screenshot itself goes through WhatsApp, never through this site, so
 * there is no upload here and no file to store anywhere.
 */
export function buildProofMessage(draft: OrderDraft, locale: Locale, dict: Dictionary): string {
  const t = (k: string) => withMethods(translate(dict, k), locale);
  const sep = COLON[locale];
  const field = (emoji: string, label: string, value: string) => `${emoji} ${label}${sep}${value}`;

  const lines: string[] = [t('whatsapp.messageGreeting'), t('whatsapp.messageProofIntro'), ''];

  if (draft.reference) lines.push(field(EMOJI.reference, t('whatsapp.messageRef'), draft.reference));
  lines.push(field(EMOJI.product, t('whatsapp.messageProduct'), localized(draft.product.name, locale)));
  lines.push(field(EMOJI.plan, t('whatsapp.messagePlan'), localized(draft.plan.label, locale)));
  if (draft.plan.priceTND > 0) {
    lines.push(
      field(
        EMOJI.price,
        t('whatsapp.messageProofAmount'),
        `${formatPrice(draft.plan.priceTND, locale)} ${t('common.currency')}`,
      ),
    );
  }
  const method = findEnabledMethod(draft.paymentMethod);
  if (method) lines.push(field(EMOJI.payment, t('whatsapp.messagePayment'), method.label[locale]));

  lines.push('', t('whatsapp.messageProofOutro'));
  return lines.join('\n');
}

export function whatsappUrl(message?: string): string {
  const base = `https://api.whatsapp.com/send?phone=${WHATSAPP.number}`;
  return message ? `${base}&text=${encodeURIComponent(message)}` : base;
}

export function orderUrl(draft: OrderDraft, locale: Locale, dict: Dictionary): string {
  return whatsappUrl(buildOrderMessage(draft, locale, dict));
}

/**
 * The one WhatsApp link that carries no order: the contact path, for a
 * question.
 *
 * It still arrives with a greeting and an opening line, so nobody lands in an
 * empty composer wondering what to write. Everywhere else a WhatsApp link
 * must carry the whole order — product, plan, price, payment, reference —
 * which is what buildOrderMessage is for. A button that opens WhatsApp with
 * nothing in it asks the customer to do the shop's work.
 */
export function questionUrl(dict: Dictionary, locale: Locale): string {
  return whatsappUrl(withMethods(translate(dict, 'whatsapp.messageQuestion'), locale));
}

/**
 * The out-of-stock link: asks to be told when the product is back.
 *
 * It names the product, so the message is self-explanatory on arrival. There
 * is no plan, price or reference, because nothing is being ordered yet.
 */
export function notifyUrl(dict: Dictionary, locale: Locale, productName: string): string {
  return whatsappUrl(withMethods(translate(dict, 'whatsapp.messageNotify'), locale) + productName);
}
