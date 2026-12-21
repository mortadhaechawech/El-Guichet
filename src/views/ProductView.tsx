'use client';

import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Divider from '@mui/material/Divider';
import { useLocale } from '@/components/providers/LocaleProvider';
import { route } from '@/i18n';
import {
  brandFor,
  getCategory,
  localized,
  productsInCategory,
  type Product,
} from '@/lib/catalog';
import { PageHero } from '@/components/ui/PageHero';
import { ProductArt } from '@/components/ui/ProductArt';
import { ProductCard } from '@/components/ui/ProductCard';
import { StockBadge, ProductBadge } from '@/components/ui/Badges';
import { Iconify } from '@/components/ui/Iconify';
import { Reveal } from '@/components/ui/Motion';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { OrderPanel } from '@/components/product/OrderPanel';

/** One labelled fact in the "delivery & activation" card. */
function Fact({ icon, label, children }: { icon: string; label: string; children: React.ReactNode }) {
  return (
    <Stack direction="row" spacing={2} alignItems="flex-start">
      <Box
        aria-hidden
        sx={{
          flexShrink: 0,
          width: 40,
          height: 40,
          borderRadius: 1.5,
          display: 'grid',
          placeItems: 'center',
          color: 'primary.main',
          bgcolor: 'rgba(var(--mui-palette-primary-mainChannel) / 0.12)',
        }}
      >
        <Iconify icon={icon} size={20} />
      </Box>
      <Box>
        <Typography variant="subtitle2" sx={{ mb: 0.25 }}>
          {label}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {children}
        </Typography>
      </Box>
    </Stack>
  );
}

export function ProductView({ product }: { product: Product }) {
  const { locale, t } = useLocale();
  const category = getCategory(product.category);
  const own = product.activationMethod === 'own-account';
  const related = productsInCategory(product.category)
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  return (
    <>
      <PageHero
        eyebrow={category ? localized(category.name, locale) : undefined}
        title={product.name}
        subtitle={localized(product.description, locale)}
        crumbs={[{ label: t('nav.shop'), href: route(locale, 'shop') }, { label: product.name }]}
      >
        <Stack direction="row" spacing={1} sx={{ pt: 1 }}>
          <StockBadge inStock={product.inStock} labels={{ in: t('common.inStock'), out: t('common.outOfStock') }} />
          {product.badge ? <ProductBadge badge={product.badge} label={t(`common.badges.${product.badge}`)} /> : null}
        </Stack>
      </PageHero>

      <Container sx={{ py: { xs: 5, md: 8 } }}>
        <Box
          sx={{
            display: 'grid',
            gap: { xs: 4, lg: 6 },
            gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 420px' },
            alignItems: 'start',
          }}
        >
          {/* Left column: what this is, and how it reaches the customer. */}
          <Stack spacing={4}>
            <Reveal>
              <ProductArt
                icon={product.icon}
                accentColor={product.accentColor}
                image={product.image || undefined}
                brand={brandFor(product)}
                alt={product.name}
                size="lg"
                sx={{ aspectRatio: '16 / 7', borderRadius: 3 }}
              />
            </Reveal>

            {!product.inStock ? (
              <Alert severity="warning" variant="outlined" sx={{ borderRadius: 2 }}>
                {t('product.stockOut')}
              </Alert>
            ) : null}

            <Card sx={{ p: { xs: 2.5, md: 3.5 } }}>
              <Stack spacing={3}>
                <Fact icon="clock" label={t('product.deliveryTime')}>
                  {localized(product.deliveryTime, locale)}
                </Fact>
                <Divider />
                <Fact icon={own ? 'shield' : 'gift'} label={t('product.activationMethod')}>
                  <Box component="span" sx={{ display: 'block', color: 'text.primary', fontWeight: 600, mb: 0.5 }}>
                    {own ? t('product.activationOwn') : t('product.activationGift')}
                  </Box>
                  {own ? t('product.activationOwnText') : t('product.activationGiftText')}
                </Fact>
                <Divider />
                <Fact icon="lock" label={t('product.whatWeNeed')}>
                  {own ? t('product.whatWeNeedOwn') : t('product.whatWeNeedGift')}
                </Fact>
              </Stack>
            </Card>

            <Card sx={{ p: { xs: 2.5, md: 3.5 }, bgcolor: 'background.neutral', boxShadow: 'none' }}>
              <Typography variant="h6" component="h2" sx={{ mb: 1.5 }}>
                {t('product.howToOrder')}
              </Typography>
              <Stack component="ol" spacing={1.25} sx={{ m: 0, pl: 2.5 }}>
                {['home.steps.step1.text', 'home.steps.step2.text', 'home.steps.step3.text'].map((k) => (
                  <Typography key={k} component="li" variant="body2" sx={{ color: 'text.secondary' }}>
                    {t(k)}
                  </Typography>
                ))}
              </Stack>
            </Card>

            {category ? (
              <Button
                component={NextLink}
                href={`${route(locale, 'shop')}?c=${category.slug}`}
                color="inherit"
                startIcon={<Iconify icon="arrowRight" size={16} sx={{ transform: 'scaleX(-1)' }} />}
                sx={{ alignSelf: 'flex-start' }}
              >
                {t('product.backToCategory')}
              </Button>
            ) : null}
          </Stack>

          {/* Right column: the order panel. */}
          <OrderPanel product={product} />
        </Box>
      </Container>

      {related.length ? (
        <Box component="section" sx={{ bgcolor: 'background.neutral', py: { xs: 8, md: 12 } }}>
          <Container>
            <SectionHeading align="start" title={t('product.relatedProducts')} />
            <Box
              sx={{
                display: 'grid',
                gap: 2.5,
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
              }}
            >
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </Box>
          </Container>
        </Box>
      ) : null}
    </>
  );
}
