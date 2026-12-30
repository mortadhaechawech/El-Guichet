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
import { buildOrderMessage, buildProofMessage, orderRef, notifyUrl, whatsappUrl } from '@/lib/order';
import { CheckoutSteps } from './CheckoutSteps';
import { Iconify } from '@/components/ui/Iconify';
import { NoPasswordNote } from '@/components/ui/NoPasswordNote';
import { trackOrderClick, trackProofClick } from '@/lib/analytics';
import { useCart } from '@/components/providers/CartProvider';
import { route } from '@/i18n';
import NextLink from 'next/link';

const ENABLED_METHODS = enabledMethods();
const WHATSAPP_GREEN = '#25D366';

/** Marks that the order message was sent for this product, so the steps come back on a reload. */
const SENT_KEY = (slug: string) => `eg-sent-${slug}`;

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
  /*
   * Whether this visitor has already sent the order message. It survives a
   * reload, because the stretch between paying and sending the receipt is
   * exactly when someone closes the tab and comes back: the steps and the
   * proof button have to still be there when they do.
   */
  const [sent, setSent] = useState(false);
  /*
   * Whether the cart button has just been pressed, so it can say so for a
   * moment. It is the only feedback the customer gets that anything happened:
   * the header counter is small and sits at the other end of the page.
   */
  const [added, setAdded] = useState(false);
  const cart = useCart();

  // Read in the browser, after mount: a value baked into the static HTML would
  // be the same for every visitor and would break hydration.
  useEffect(() => {
    setReference(orderRef(product.slug));
    try {
      setSent(window.localStorage.getItem(SENT_KEY(product.slug)) === '1');
    } catch {
      // Storage refused: the steps then show for this visit only.
    }
  }, [product.slug]);

  const markSent = () => {
    setSent(true);
    try {
      window.localStorage.setItem(SENT_KEY(product.slug), '1');
    } catch {
      /* ignored, as above */
    }
  };

  const plan = product.plans[planIndex] ?? product.plans[0];
  const discount = discountPercent(plan);
  // The panel is keyed to the buyer's e-mail just as an account activation is,
  // so the field is asked for in both cases. Still never a password.
  const needsEmail =
    product.activationMethod === 'own-account' || product.activationMethod === 'download-panel';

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

  const draft = useMemo(
    () => ({ product, plan, paymentMethod: method, name, email, reference }),
    [product, plan, method, name, email, reference],
  );

  const href = useMemo(() => whatsappUrl(buildOrderMessage(draft, locale, dict)), [draft, locale, dict]);

  const proofHref = useMemo(
    () => whatsappUrl(buildProofMessage(draft, locale, dict)),
    [draft, locale, dict],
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
            markSent();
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

        {/*
          The cart sits under the WhatsApp button, not in front of it. Someone
          buying one subscription — which is most orders — still gets the direct
          button first and never has to pass through a cart to use it. The cart
          is for the second product, and it says so once something is in it.
        */}
        {outOfStock ? null : (
          <Stack spacing={1}>
            <Button
              fullWidth
              size="large"
              variant="outlined"
              startIcon={<Iconify icon={added ? 'check' : 'cart'} size={20} />}
              onClick={() => {
                cart.add(product.slug, planIndex);
                setAdded(true);
                window.setTimeout(() => setAdded(false), 2000);
              }}
            >
              {t(added ? 'cart.added' : 'cart.add')}
            </Button>
            {cart.ready && cart.count > 0 ? (
              <Button
                component={NextLink}
                href={route(locale, 'cart')}
                size="small"
                endIcon={<Iconify icon="arrowRight" size={16} />}
                sx={{ alignSelf: 'center' }}
              >
                {t('cart.view')} ({cart.count})
              </Button>
            ) : null}
          </Stack>
        )}

        {outOfStock ? null : (
          <Stack direction="row" spacing={1} alignItems="center">
            <Iconify icon="clock" size={16} />
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {t('checkout.delivery')}
            </Typography>
          </Stack>
        )}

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

        {sent && !outOfStock ? (
          <CheckoutSteps
            proofHref={proofHref}
            reference={reference}
            amount={
              plan.priceTND > 0 ? `${formatPrice(plan.priceTND, locale)} ${t('common.currency')}` : ''
            }
            onProofClick={() =>
              trackProofClick({
                product: localized(product.name, 'fr'),
                plan: localized(plan.label, 'fr'),
                priceTND: plan.priceTND,
              })
            }
          />
        ) : null}
      </Stack>
    </Card>
  );
}
