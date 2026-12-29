'use client';

import NextLink from 'next/link';
import IconButton from '@mui/material/IconButton';
import Badge from '@mui/material/Badge';
import Tooltip from '@mui/material/Tooltip';
import { useLocale } from '@/components/providers/LocaleProvider';
import { useCart } from '@/components/providers/CartProvider';
import { route } from '@/i18n';
import { Iconify } from '@/components/ui/Iconify';

/**
 * The cart icon in the header, with its counter.
 *
 * The badge is hidden until the stored cart has been read, so the number never
 * jumps from nothing to three on hydration — and so the static HTML, which is
 * the same for every visitor, carries no count at all.
 */
export function CartButton() {
  const { locale, t } = useLocale();
  const { count, ready } = useCart();
  const label = count > 0 ? `${t('cart.title')} (${count})` : t('cart.title');

  return (
    <Tooltip title={label}>
      <IconButton
        component={NextLink}
        href={route(locale, 'cart')}
        aria-label={label}
        size="small"
        sx={{ color: 'text.primary' }}
      >
        <Badge
          badgeContent={ready ? count : 0}
          color="primary"
          overlap="circular"
          sx={{ '& .MuiBadge-badge': { fontSize: 11, height: 18, minWidth: 18 } }}
        >
          <Iconify icon="cart" size={21} />
        </Badge>
      </IconButton>
    </Tooltip>
  );
}
