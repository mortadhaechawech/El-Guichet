'use client';

import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import { useLocale } from '@/components/providers/LocaleProvider';
import { route } from '@/i18n';
import { badgeOf, categoryArt, discountPercent, formatPrice, fromPrice, getCategory, localized, productArt, type Product } from '@/lib/catalog';
import { Iconify } from './Iconify';
import { ProductArt } from './ProductArt';
import { DiscountBadge, ProductBadge, StockBadge } from './Badges';

/**
 * The catalogue card: generated art, category eyebrow, name, from-price in
 * dinars with the old price struck through, delivery time and a stock pill.
 *
 * The whole card is one link, so there is a single tab stop and the hit area is
 * the full card on touch.
 */
export function ProductCard({
  product,
  /* The grid sets this on its first row, which is what a visitor sees before
     scrolling. */
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  const { locale, t } = useLocale();
  const category = getCategory(product.category);
  const price = fromPrice(product);
  const bestDiscount = product.plans.reduce<number | null>((best, p) => {
    const d = discountPercent(p);
    return d && (!best || d > best) ? d : best;
  }, null);

  return (
    <Card
      component={Link}
      href={route(locale, 'product', product.slug)}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        textDecoration: 'none',
        color: 'inherit',
        transition: (th) => th.transitions.create(['box-shadow', 'transform'], { duration: 250 }),
        '&:hover': { boxShadow: (th) => th.customShadows.z20, transform: 'translateY(-4px)' },
        '@media (prefers-reduced-motion: reduce)': { '&:hover': { transform: 'none' } },
      }}
    >
      <Box sx={{ position: 'relative', p: 1.5, pb: 0 }}>
        <ProductArt
          {...categoryArt(product.category)}
          image={product.image || productArt(product.slug)}
          priority={priority}
          name={localized(product.name, locale)}
          alt={localized(product.name, locale)}
          sx={{ aspectRatio: '1 / 1' }}
        />
        <Stack direction="row" spacing={1} sx={{ position: 'absolute', top: 20, insetInlineStart: 20 }}>
          {bestDiscount ? <DiscountBadge percent={bestDiscount} /> : null}
          {badgeOf(product) ? (
            <ProductBadge badge={badgeOf(product)} label={t(`common.badges.${badgeOf(product)}`)} />
          ) : null}
        </Stack>
      </Box>

      <Stack spacing={1.25} sx={{ p: 2.5, flexGrow: 1 }}>
        {category ? (
          <Typography variant="overline" sx={{ color: 'var(--eg-accent)' }}>
            {localized(category.name, locale)}
          </Typography>
        ) : null}

        <Typography variant="h6" component="h3" sx={{ lineHeight: 1.4 }}>
          {localized(product.name, locale)}
        </Typography>

        <Stack direction="row" spacing={1} alignItems="baseline" sx={{ flexWrap: 'wrap' }}>
          {price !== null ? (
            <>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {t('common.from')}
              </Typography>
              <Typography variant="h6" component="p" sx={{ fontWeight: 700 }}>
                {formatPrice(price, locale)} {t('common.currency')}
              </Typography>
            </>
          ) : (
            <Typography variant="subtitle2" sx={{ color: 'text.secondary' }}>
              {/* Only a quote product reaches this now: anything else with no
                  price is pulled from the shop rather than listed at a price
                  nobody can read. */}
              {t(product.quoteOnly ? 'common.priceOnQuote' : 'common.priceToConfirm')}
            </Typography>
          )}
        </Stack>

        <Box sx={{ flexGrow: 1 }} />

        {/* Two cards sit side by side on a phone now, and on one line the
            delivery time was cut to "1 à 6…". Stacked, it reads in full. */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={{ xs: 1, sm: 1 }}
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          justifyContent="space-between"
          sx={{ pt: 1.5, borderTop: (th) => `1px dashed ${th.palette.divider}` }}
        >
          <Stack direction="row" spacing={0.75} alignItems="center" sx={{ color: 'text.secondary', minWidth: 0 }}>
            <Iconify icon="clock" size={16} />
            <Typography variant="caption" noWrap>
              {localized(product.deliveryTime, locale)}
            </Typography>
          </Stack>
          <StockBadge
            stock={product.stock}
            labels={{ in: t('common.inStock'), out: t('common.outOfStock'), onRequest: t('common.onRequest') }}
          />
        </Stack>
      </Stack>
    </Card>
  );
}
