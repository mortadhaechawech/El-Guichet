'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import { useLocale } from '@/components/providers/LocaleProvider';
import { PageHero } from '@/components/ui/PageHero';
import { RevealGroup } from '@/components/ui/Motion';
import { ProductCard } from '@/components/ui/ProductCard';
import { Iconify } from '@/components/ui/Iconify';
import { promoProducts } from '@/lib/catalog';
import { route } from '@/i18n';

/**
 * Whatever currently has a struck-through price, and nothing else.
 *
 * The list is derived, not curated: a product appears here the moment a plan
 * gets an `oldPriceTND` above its price, and leaves when that goes. There is
 * no separate "promotions" list to keep in step with the catalogue, and so no
 * way for the page to advertise a discount the product page no longer gives.
 */
export function PromosView() {
  const { t, locale } = useLocale();
  const promos = promoProducts();

  return (
    <>
      <PageHero
        eyebrow={t('nav.promos')}
        title={t('promos.title')}
        subtitle={promos.length ? t('promos.subtitle') : undefined}
        crumbs={[{ label: t('nav.promos') }]}
      />

      <Container maxWidth="lg" sx={{ pb: { xs: 8, md: 12 } }}>
        {promos.length ? (
          <>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
              {promos.length === 1
                ? t('promos.countOne')
                : t('promos.countOther').replace('{n}', String(promos.length))}
            </Typography>
            <RevealGroup
              sx={{
                display: 'grid',
                gap: 2.5,
                gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
              }}
            >
              {promos.map((p) => (
                <ProductCard locale={locale} key={p.id} product={p} />
              ))}
            </RevealGroup>
          </>
        ) : (
          <Stack
            spacing={2.5}
            alignItems="center"
            sx={{
              maxWidth: 520,
              mx: 'auto',
              px: 3,
              py: { xs: 5, md: 7 },
              textAlign: 'center',
              borderRadius: 3,
              border: (th) => `1px dashed ${th.palette.divider}`,
            }}
          >
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                display: 'grid',
                placeItems: 'center',
                color: 'text.disabled',
                bgcolor: 'action.hover',
              }}
            >
              <Iconify icon="tag" size={28} />
            </Box>
            <Typography variant="body1" sx={{ color: 'text.secondary' }}>
              {t('promos.empty')}
            </Typography>
            <Button
              variant="outlined"
              color="inherit"
              href={route(locale, 'shop')}
              endIcon={<Iconify icon="arrowRight" size={16} />}
            >
              {t('promos.emptyCta')}
            </Button>
          </Stack>
        )}
      </Container>
    </>
  );
}
