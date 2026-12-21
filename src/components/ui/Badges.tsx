import Chip from '@mui/material/Chip';
import type { Badge } from '@/lib/catalog';

/** Stock pill: green when available, neutral-red when not. */
export function StockBadge({ inStock, labels }: { inStock: boolean; labels: { in: string; out: string } }) {
  return (
    <Chip
      size="small"
      color={inStock ? 'success' : 'error'}
      label={inStock ? labels.in : labels.out}
      sx={{ fontWeight: 700 }}
    />
  );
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
