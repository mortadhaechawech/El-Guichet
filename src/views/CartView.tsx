'use client';

import { useEffect, useMemo, useState } from 'react';
import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import { useLocale } from '@/components/providers/LocaleProvider';
import { useCart } from '@/components/providers/CartProvider';
import { route } from '@/i18n';
import { categoryArt, formatPrice, localized, productArt } from '@/lib/catalog';
import { cartRef, cartTotal, cartUrl, clearCartRef } from '@/lib/cart';
import { PageHero } from '@/components/ui/PageHero';
import { Iconify } from '@/components/ui/Iconify';
import { NoPasswordNote } from '@/components/ui/NoPasswordNote';
import { ProductArt } from '@/components/ui/ProductArt';
import { trackOrderClick } from '@/lib/analytics';

const WHATSAPP_GREEN = '#25D366';

/**
 * The cart page.
 *
 * Everything here comes from the browser: the lines from localStorage, the
 * prices from the catalogue that is baked into the page, the total from the
 * two. Nothing is sent anywhere, there is no account and no order is recorded
 * — the order happens when the customer presses WhatsApp, in WhatsApp.
 */
export function CartView() {
  const { locale, dict, t } = useLocale();
  const { resolved, ready, setPlan, remove, clear } = useCart();
  const [reference, setReference] = useState('');

  // Browser-only, after mount, like the per-product reference: a value baked
  // into the static HTML would be the same for every visitor.
  useEffect(() => {
    setReference(cartRef());
  }, []);

  const total = useMemo(() => cartTotal(resolved), [resolved]);
  const href = useMemo(
    () => cartUrl(resolved, locale, dict, reference),
    [resolved, locale, dict, reference],
  );

  const empty = ready && resolved.length === 0;

  return (
    <>
      <PageHero title={t('cart.title')} subtitle={t('cart.subtitle')} />
      <Container maxWidth="lg" sx={{ pb: { xs: 8, md: 12 } }}>
        {/*
          Before the stored cart has been read there is nothing truthful to
          show: an empty state would be wrong for anyone who has a cart, and a
          list would be wrong for everyone. A blank block of the right height
          keeps the page from jumping when the real answer arrives.
        */}
        {!ready ? (
          <Box sx={{ minHeight: 240 }} aria-hidden />
        ) : empty ? (
          <Card sx={{ p: { xs: 3, md: 5 }, textAlign: 'center' }}>
            <Stack spacing={2.5} alignItems="center">
              <Iconify icon="cart" size={40} sx={{ color: 'text.disabled' }} />
              <Typography variant="h6">{t('cart.emptyTitle')}</Typography>
              <Typography sx={{ color: 'text.secondary', maxWidth: 420 }}>
                {t('cart.emptyText')}
              </Typography>
              <Button
                component={NextLink}
                href={route(locale, 'shop')}
                variant="contained"
                endIcon={<Iconify icon="arrowRight" size={18} />}
              >
                {t('cart.browse')}
              </Button>
            </Stack>
          </Card>
        ) : (
          <Stack direction={{ xs: 'column', lg: 'row' }} spacing={3} alignItems="flex-start">
            <Stack spacing={2} sx={{ flex: 1, width: '100%' }}>
              {resolved.map(({ product, plan, planIndex }) => (
                <Card key={product.slug} sx={{ p: { xs: 2, md: 2.5 } }}>
                  <Stack direction="row" spacing={2} alignItems="flex-start">
                    <Box sx={{ width: 72, flexShrink: 0, borderRadius: 1.5, overflow: 'hidden' }}>
                      <ProductArt
                        {...categoryArt(product.category)}
                        image={product.image || productArt(product.slug)}
                        name={localized(product.name, locale)}
                        alt={localized(product.name, locale)}
                        style={{ aspectRatio: '1 / 1' }}
                      />
                    </Box>
                    <Stack spacing={1.25} sx={{ flex: 1, minWidth: 0 }}>
                      <Stack direction="row" spacing={1} alignItems="flex-start" justifyContent="space-between">
                        <Typography
                          component={NextLink}
                          href={route(locale, 'product', product.slug)}
                          variant="subtitle1"
                          sx={{ fontWeight: 700, textDecoration: 'none', color: 'text.primary', '&:hover': { textDecoration: 'underline' } }}
                        >
                          {localized(product.name, locale)}
                        </Typography>
                        <Tooltip title={t('cart.remove')}>
                          <IconButton
                            aria-label={`${t('cart.remove')} — ${localized(product.name, locale)}`}
                            size="small"
                            onClick={() => remove(product.slug)}
                          >
                            <Iconify icon="trash" size={18} />
                          </IconButton>
                        </Tooltip>
                      </Stack>

                      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }}>
                        <TextField
                          select
                          size="small"
                          label={t('cart.plan')}
                          value={planIndex}
                          onChange={(e) => setPlan(product.slug, Number(e.target.value))}
                          sx={{ minWidth: 200 }}
                        >
                          {product.plans.map((p, i) => (
                            <MenuItem key={localized(p.label, locale)} value={i}>
                              {localized(p.label, locale)}
                              {typeof p.priceTND === 'number' ? ` — ${formatPrice(p.priceTND, locale)} ${t('common.currency')}` : ''}
                            </MenuItem>
                          ))}
                        </TextField>
                        <Typography variant="h6" sx={{ ml: { sm: 'auto' } }}>
                          {formatPrice(plan.priceTND, locale)} {t('common.currency')}
                        </Typography>
                      </Stack>

                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {localized(product.deliveryTime, locale)}
                      </Typography>
                    </Stack>
                  </Stack>
                </Card>
              ))}

              <Button
                size="small"
                color="inherit"
                startIcon={<Iconify icon="trash" size={16} />}
                onClick={() => {
                  clear();
                  // A new cart deserves a new reference: keeping the old one
                  // would quote, on the next order, a reference the customer
                  // may already have sent for a different list.
                  clearCartRef();
                  setReference('');
                }}
                sx={{ alignSelf: 'flex-start', color: 'text.secondary' }}
              >
                {t('cart.clear')}
              </Button>
            </Stack>

            <Card sx={{ p: { xs: 2.5, md: 3 }, width: { xs: '100%', lg: 360 }, position: { lg: 'sticky' }, top: { lg: 96 } }}>
              <Stack spacing={2.5}>
                <Typography variant="subtitle1">{t('cart.summary')}</Typography>
                <Stack spacing={1}>
                  {resolved.map(({ product, plan }) => (
                    <Stack key={product.slug} direction="row" justifyContent="space-between" spacing={2}>
                      <Typography variant="body2" sx={{ color: 'text.secondary', minWidth: 0 }} noWrap>
                        {localized(product.name, locale)}
                      </Typography>
                      <Typography variant="body2" sx={{ whiteSpace: 'nowrap' }}>
                        {formatPrice(plan.priceTND, locale)}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
                <Divider />
                <Stack direction="row" justifyContent="space-between" alignItems="baseline">
                  <Typography variant="subtitle1">{t('cart.total')}</Typography>
                  <Typography variant="h5">
                    {formatPrice(total, locale)} {t('common.currency')}
                  </Typography>
                </Stack>

                <NoPasswordNote />

                <Button
                  fullWidth
                  size="large"
                  variant="contained"
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    resolved.forEach(({ product, plan }) =>
                      trackOrderClick({
                        product: localized(product.name, 'fr'),
                        plan: localized(plan.label, 'fr'),
                        priceTND: plan.priceTND,
                      }),
                    )
                  }
                  startIcon={<Iconify icon="whatsapp" size={20} />}
                  sx={{
                    bgcolor: WHATSAPP_GREEN,
                    color: '#0B2B16',
                    boxShadow: 'none',
                    '&:hover': { bgcolor: '#1FBE5B', boxShadow: 'none' },
                  }}
                >
                  {t('cart.order')}
                </Button>

                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {t('product.orderRef')}
                  </Typography>
                  <Typography variant="caption" sx={{ fontFamily: 'monospace', fontWeight: 700, minHeight: 18 }}>
                    {reference}
                  </Typography>
                </Stack>

                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {t('cart.note')}
                </Typography>
              </Stack>
            </Card>
          </Stack>
        )}
      </Container>
    </>
  );
}
