import Chip from '@mui/material/Chip';
import type { Badge, StockStatus } from '@/lib/catalog';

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
    in: { color: 'success' as const, label: labels.in },
    out: { color: 'error' as const, label: labels.out },
    'on-request': { color: 'warning' as const, label: labels.onRequest },
  }[stock];
  return <Chip size="small" color={style.color} label={style.label} sx={{ fontWeight: 700 }} />;
}

/** `-30%` discount tag. */
export function DiscountBadge({ percent }: { percent: number }) {
  return <Chip size="small" color="error" label={`-${percent}%`} sx={{ fontWeight: 700 }} />;
}

const BADGE_COLOR: Record<string, 'primary' | 'secondary' | 'warning'> = {
  bestseller: 'warning',
  new: 'secondary',
  promo: 'primary',
};

export function ProductBadge({ badge, label }: { badge: Badge; label: string }) {
  if (!badge) return null;
  return <Chip size="small" color={BADGE_COLOR[badge] ?? 'primary'} label={label} sx={{ fontWeight: 700 }} />;
}
