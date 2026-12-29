import type { Dictionary, Locale } from '@/i18n';
import { translate } from '@/i18n';
import { formatPrice, getProduct, isListable, localized, type Plan, type Product } from './catalog';
import { makeOrderRef, whatsappUrl } from './order';

/**
 * The cart, kept in the browser and nowhere else.
 *
 * What is stored is a slug and a plan index, never a price and never a name:
 * the price is read from the catalogue every time the cart is rendered, so a
 * price the owner changes in /admin is the price the customer sees and the
 * price the WhatsApp message quotes. A stored price would silently go stale
 * and we would be quoting a figure nobody decided.
 *
 * There is no quantity. These are subscriptions and gift cards on the
 * customer's own account: two of the same plan on the same account is not a
 * thing anyone orders, and a quantity field would only add a way to get it
 * wrong. One product appears once; choosing another plan replaces the line.
 */
export type CartLine = {
  slug: string;
  /** Index into `product.plans`. Validated on read — the catalogue moves. */
  planIndex: number;
};

/** A line resolved against the catalogue, ready to render. */
export type ResolvedLine = {
  product: Product;
  plan: Plan;
  planIndex: number;
};

const KEY = 'eg-cart-v1';
const REF_KEY = 'eg-cart-ref';

/**
 * Read the cart.
 *
 * Every failure mode ends the same way — an empty cart — because a cart that
 * throws takes the whole page down with it, and the page is the shop. Storage
 * can be refused outright in private browsing, the value can be left over from
 * an older shape, and a slug can have been renamed or hidden since it was put
 * in. None of that is worth an error screen.
 */
export function readCart(): CartLine[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return [];
  }
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const lines: CartLine[] = [];
    for (const entry of parsed) {
      if (!entry || typeof entry !== 'object') continue;
      const { slug, planIndex } = entry as Record<string, unknown>;
      if (typeof slug !== 'string' || typeof planIndex !== 'number') continue;
      if (seen.has(slug)) continue;
      seen.add(slug);
      lines.push({ slug, planIndex: Math.max(0, Math.trunc(planIndex)) });
    }
    return lines;
  } catch {
    return [];
  }
}

export function writeCart(lines: CartLine[]): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    // Refused: the cart then lasts for this visit only, which is better than
    // refusing to put anything in it.
  }
}

/**
 * Resolve lines against the catalogue, dropping whatever no longer stands:
 * a product that was removed or hidden, or a plan index past the end of a
 * shorter plan list. A dropped line is simply gone from the cart rather than
 * shown as an error, because there is nothing the customer could do about it.
 */
export function resolveLines(lines: CartLine[]): ResolvedLine[] {
  const out: ResolvedLine[] = [];
  for (const line of lines) {
    const product = getProduct(line.slug);
    if (!product || !isListable(product)) continue;
    const planIndex = line.planIndex < product.plans.length ? line.planIndex : 0;
    const plan = product.plans[planIndex];
    if (!plan || typeof plan.priceTND !== 'number') continue;
    out.push({ product, plan, planIndex });
  }
  return out;
}

export function cartTotal(lines: ResolvedLine[]): number {
  return lines.reduce((sum, l) => sum + l.plan.priceTND, 0);
}

/**
 * The cart's order reference, stable across reloads for the same reason the
 * per-product one is: someone pays, closes the tab, and comes back. It is a
 * handle for the WhatsApp thread, not an identifier of the customer.
 */
export function cartRef(): string {
  try {
    const kept = window.localStorage.getItem(REF_KEY);
    if (kept && /^EG-\d{6}-[A-Z0-9]{4}$/.test(kept)) return kept;
  } catch {
    // As in order.ts: a reference good for this page only is still a reference.
  }
  const fresh = makeOrderRef();
  try {
    window.localStorage.setItem(REF_KEY, fresh);
  } catch {
    /* ignored, as above */
  }
  return fresh;
}

/** Drops the stored reference, so the next cart gets a new one. */
export function clearCartRef(): void {
  try {
    window.localStorage.removeItem(REF_KEY);
  } catch {
    /* ignored */
  }
}

/**
 * The WhatsApp message for a whole cart: one line per product with its plan
 * and price, then the total and the reference.
 *
 * It says the same things the single-product message says, in the same order,
 * because it lands in the same thread and I read both the same way. It asks
 * for nothing the customer has not already typed, and it never carries a
 * password, a card number or an ID number — there is no field for any of them.
 */
export function buildCartMessage(
  lines: ResolvedLine[],
  locale: Locale,
  dict: Dictionary,
  reference: string,
): string {
  const t = (key: string) => translate(dict, key);
  // The currency comes from the dictionary, as in the single-product message:
  // a bare "249" in a WhatsApp thread is a number, not a price.
  const currency = t('common.currency');
  const money = (value: number) => `${formatPrice(value, locale)} ${currency}`;
  const parts: string[] = [t('cart.message.greeting'), ''];
  for (const { product, plan } of lines) {
    parts.push(
      `• ${localized(product.name, locale)} — ${localized(plan.label, locale)} — ${money(plan.priceTND)}`,
    );
  }
  parts.push('', `${t('cart.message.total')} ${money(cartTotal(lines))}`);
  if (reference) parts.push(`${t('cart.message.reference')} ${reference}`);
  return parts.join('\n');
}

/**
 * The cart's WhatsApp link. It goes through `whatsappUrl`, the same helper the
 * per-product button uses, so both land in the same thread on the same number
 * and there is one place to change if the number ever does.
 */
export function cartUrl(lines: ResolvedLine[], locale: Locale, dict: Dictionary, reference: string): string {
  return whatsappUrl(buildCartMessage(lines, locale, dict, reference));
}
