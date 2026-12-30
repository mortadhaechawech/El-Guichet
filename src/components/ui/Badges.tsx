import type { Badge, StockStatus } from '@/lib/catalog';

/**
 * The catalogue's pills. Plain `<span>`s on the `.eg-badge` classes rather
 * than MUI's `Chip`: a chip that only prints a word was dragging every card
 * that shows one into the client bundle.
 */

/**
 * Stock pill: green available, red out, amber on request.
 *
 * Amber rather than green for "on request": it is not a product the customer
 * can have in the next ten minutes, and saying so on the card is what stops
 * the disappointment landing later, in the WhatsApp thread.
 */
export function StockBadge({
  stock,
  labels,
}: {
  stock: StockStatus;
  labels: { in: string; out: string; onRequest: string };
}) {
  const style = {
    in: { color: 'success', label: labels.in },
    out: { color: 'error', label: labels.out },
    'on-request': { color: 'warning', label: labels.onRequest },
  }[stock];
  return <span className={`eg-badge eg-badge--${style.color}`}>{style.label}</span>;
}

/** `-30%` discount tag. */
export function DiscountBadge({ percent }: { percent: number }) {
  return <span className="eg-badge eg-badge--error">-{percent}%</span>;
}

const BADGE_COLOR: Record<string, 'primary' | 'secondary' | 'warning'> = {
  bestseller: 'warning',
  new: 'secondary',
  promo: 'primary',
};

export function ProductBadge({ badge, label }: { badge: Badge; label: string }) {
  if (!badge) return null;
  return <span className={`eg-badge eg-badge--${BADGE_COLOR[badge] ?? 'primary'}`}>{label}</span>;
}
