import { ANALYTICS, EVENTS } from '@/config';

/**
 * Umami custom events.
 *
 * The tracker is loaded only when ANALYTICS.enabled is true and a website ID is
 * set, so `window.umami` is usually absent: every call here has to be a no-op in
 * that case, and must never throw into a click handler. A failed analytics call
 * must not stop someone from reaching WhatsApp.
 *
 * Each stored property counts as one event against the Umami quota, so the
 * payloads below stay deliberately small — no free text, no customer data.
 */

type UmamiTracker = {
  track: (event: string, data?: Record<string, string | number | boolean>) => void;
};

declare global {
  interface Window {
    umami?: UmamiTracker;
  }
}

// Truthiness rather than `!== ''`: `ANALYTICS` is `as const`, so a configured
// ID narrows to a literal type and an equality check against '' is a type error.
export const analyticsEnabled: boolean = ANALYTICS.enabled && Boolean(ANALYTICS.websiteId);

function send(event: string, data?: Record<string, string | number | boolean>) {
  if (typeof window === 'undefined') return;
  try {
    window.umami?.track(event, data);
  } catch {
    // Analytics must never break the page.
  }
}

/**
 * A click on a product's order button. `product` and `plan` are what make the
 * dashboard answer "which products actually convert".
 */
export function trackOrderClick(args: { product: string; plan: string; priceTND: number }) {
  send(EVENTS.order, {
    produit: args.product,
    formule: args.plan,
    // 0 means the price is not published yet, which is worth telling apart from
    // a real price when reading the funnel.
    prix: args.priceTND,
  });
}

/**
 * A click on "I have paid, send my proof".
 *
 * Same properties as the order click, so the two line up row for row in the
 * dashboard and the drop-off between them can be read directly.
 */
export function trackProofClick(args: { product: string; plan: string; priceTND: number }) {
  send(EVENTS.proof, { produit: args.product, formule: args.plan, prix: args.priceTND });
}

/** A click on a WhatsApp button that is not tied to a product. */
export function trackContactClick(source: 'header' | 'floating' | 'mobile-bar' | 'footer' | 'contact') {
  send(EVENTS.contact, { source });
}
