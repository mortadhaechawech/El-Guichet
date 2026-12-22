'use client';

import { useEffect, useMemo, useState } from 'react';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Divider from '@mui/material/Divider';
import Alert from '@mui/material/Alert';
import { useLocale } from '@/components/providers/LocaleProvider';
import { enabledMethods, type PaymentMethodId } from '@/lib/payments';
import { discountPercent, formatPrice, localized, type Product } from '@/lib/catalog';
import { buildOrderMessage, makeOrderRef, notifyUrl, whatsappUrl } from '@/lib/order';
import { Iconify } from '@/components/ui/Iconify';
import { NoPasswordNote } from '@/components/ui/NoPasswordNote';
import { trackOrderClick } from '@/lib/analytics';

const ENABLED_METHODS = enabledMethods();
const WHATSAPP_GREEN = '#25D366';

/**
 * Plan selector + the small order form that prefills the WhatsApp message.
 *
 * Nothing is submitted anywhere: the button is a plain `wa.me` link. The form
 * asks for a name and the account's email address and nothing else — there is
 * deliberately no field for a password, a card number or an ID number.
 */
export function OrderPanel({ product }: { product: Product }) {
  const { locale, dict, t } = useLocale();
  const [planIndex, setPlanIndex] = useState(0);
  // With a single active method there is nothing to choose: leaving the field
  // empty only means the customer has to open a one-item dropdown, and if they
  // skip it the WhatsApp message loses the one payment method that exists.
  const [method, setMethod] = useState<PaymentMethodId | ''>(
    ENABLED_METHODS.length === 1 ? ENABLED_METHODS[0].id : '',
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [reference, setReference] = useState('');

  // Generated in the browser, after mount: a value baked into the static HTML
  // would be the same for every visitor and would break hydration.
  useEffect(() => setReference(makeOrderRef()), []);

  const plan = product.plans[planIndex] ?? product.plans[0];
  const discount = discountPercent(plan);
  const needsEmail = product.activationMethod === 'own-account';

  /*
   * Before hydration there is no reference yet, so the message is built
   * without one rather than left out altogether: a tap that lands in that
   * first instant must still arrive with the product, the plan and the price,
   * not in an empty composer. The reference joins it a moment later.
   */
  const outOfStock = product.stock === 'out';

  /*
   * Out of stock, the button cannot take an order, so it asks to be told when
   * the product is back — and still arrives naming the product, so I know what
   * the message is about without asking.
   */
  const notifyHref = useMemo(
    () => notifyUrl(dict, locale, localized(product.name, locale)),
    [product.name, locale, dict],
  );

  const href = useMemo(
    () =>
      whatsappUrl(
        buildOrderMessage({ product, plan, paymentMethod: method, name, email, reference }, locale, dict),
      ),
    [product, plan, method, name, email, reference, locale, dict],
  );

  return (
    <Card sx={{ p: { xs: 2.5, md: 3 }, position: { lg: 'sticky' }, top: { lg: 96 } }}>
      <Stack spacing={2.5}>
        <Box component="fieldset" sx={{ border: 0, p: 0, m: 0 }}>
          <Typography component="legend" variant="subtitle1" sx={{ mb: 1.5 }}>
            {t('product.choosePlan')}
          </Typography>
          <Stack spacing={1}>
            {product.plans.map((p, i) => {
              const selected = i === planIndex;
              const d = discountPercent(p);
              return (
                <Box
                  key={localized(p.label, locale)}
                  component="label"
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    px: 2,
                    py: 1.5,
                    borderRadius: 2,
                    cursor: 'pointer',
                    border: (th) => `1.5px solid ${selected ? th.palette.primary.main : th.palette.divider}`,
                    bgcolor: selected ? 'rgba(var(--mui-palette-primary-mainChannel) / 0.06)' : 'transparent',
                    transition: (th) => th.transitions.create(['border-color', 'background-color'], { duration: 150 }),
                    '&:hover': { borderColor: 'primary.main' },
                  }}
                >
                  <Box
                    component="input"
                    type="radio"
                    name="plan"
                    checked={selected}
                    onChange={() => setPlanIndex(i)}
                    sx={{
                      appearance: 'none',
                      width: 18,
                      height: 18,
                      flexShrink: 0,
                      borderRadius: '50%',
                      border: (th) => `2px solid ${selected ? th.palette.primary.main : th.palette.text.disabled}`,
                      position: 'relative',
                      m: 0,
                      '&::after': selected
                        ? {
                            content: '""',
                            position: 'absolute',
                            inset: 3,
                            borderRadius: '50%',
                            bgcolor: 'primary.main',
                          }
                        : undefined,
                    }}
                  />
                  <Typography variant="subtitle2" sx={{ flexGrow: 1 }}>
                    {localized(p.label, locale)}
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="baseline">
                    {p.oldPriceTND && p.priceTND > 0 ? (
                      <Typography
                        variant="caption"
                        sx={{ color: 'text.disabled', textDecoration: 'line-through' }}
                      >
                        {formatPrice(p.oldPriceTND, locale)}
                      </Typography>
                    ) : null}
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                      {p.priceTND > 0 ? `${formatPrice(p.priceTND, locale)} ${t('common.currency')}` : '—'}
                    </Typography>
                  </Stack>
                  {d ? (
                    <Box
                      sx={{
                        px: 0.75,
                        py: 0.25,
                        borderRadius: 0.75,
                        fontSize: 12,
                        fontWeight: 700,
                        color: 'error.main',
                        bgcolor: 'rgba(var(--mui-palette-error-mainChannel) / 0.14)',
                      }}
                    >
                      -{d}%
                    </Box>
                  ) : null}
                </Box>
              );
            })}
          </Stack>
        </Box>

        {plan.priceTND <= 0 ? (
          <Alert severity="warning" variant="outlined" sx={{ borderRadius: 2 }}>
            {t('common.priceToConfirmHint')}
          </Alert>
        ) : null}

        {discount ? (
          <Typography variant="body2" sx={{ color: 'success.dark', fontWeight: 600 }}>
            {t('common.save')} {formatPrice((plan.oldPriceTND ?? 0) - plan.priceTND, locale)} {t('common.currency')}
          </Typography>
        ) : null}

        <Divider />

        <Box component="fieldset" sx={{ border: 0, p: 0, m: 0 }}>
          <Typography component="legend" variant="subtitle1" sx={{ mb: 1.5 }}>
            {t('product.yourDetails')}
          </Typography>
          <Stack spacing={1.75}>
            <TextField
              select
              fullWidth
              value={method}
              onChange={(e) => setMethod(e.target.value as PaymentMethodId)}
              label={
                ENABLED_METHODS.length === 1
                  ? t('product.paymentMethod')
                  : `${t('product.paymentMethod')} (${t('common.optional')})`
              }
            >
              {ENABLED_METHODS.map((m) => (
                <MenuItem key={m.id} value={m.id}>
                  {m.label[locale]}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              fullWidth
              value={name}
              onChange={(e) => setName(e.target.value)}
              label={`${t('product.name')} (${t('common.optional')})`}
              autoComplete="name"
              slotProps={{ htmlInput: { maxLength: 60 } }}
            />

            {needsEmail ? (
              <TextField
                fullWidth
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                label={`${t('product.email')} (${t('common.optional')})`}
                helperText={t('product.emailHelp')}
                autoComplete="email"
                slotProps={{ htmlInput: { maxLength: 120 } }}
              />
            ) : null}
          </Stack>
        </Box>

        <NoPasswordNote />

        <Button
          fullWidth
          size="large"
          variant="contained"
          href={outOfStock ? notifyHref : href}
          target="_blank"
          rel="noopener noreferrer"
          // Fire-and-forget: the link opens whether or not the event lands.
          onClick={() => {
            if (outOfStock) return;
            trackOrderClick({
              product: localized(product.name, 'fr'),
              plan: localized(plan.label, 'fr'),
              priceTND: plan.priceTND,
            });
          }}
          startIcon={<Iconify icon={outOfStock ? 'bell' : 'whatsapp'} size={20} />}
          sx={
            outOfStock
              ? undefined
              : {
                  bgcolor: WHATSAPP_GREEN,
                  color: '#0B2B16',
                  boxShadow: 'none',
                  '&:hover': { bgcolor: '#1FBE5B', boxShadow: 'none' },
                }
          }
        >
          {t(outOfStock ? 'product.notifyMe' : 'common.orderOnWhatsApp')}
        </Button>

        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {t('product.orderRef')}
          </Typography>
          {/* Empty until the effect runs, so the server and client markup match. */}
          <Typography variant="caption" sx={{ fontFamily: 'monospace', fontWeight: 700, minHeight: 18 }}>
            {reference}
          </Typography>
        </Stack>

        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {t('product.howToOrderText')}
        </Typography>
      </Stack>
    </Card>
  );
}
