'use client';

import type { ReactNode } from 'react';
import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Divider from '@mui/material/Divider';
import { useLocale } from '@/components/providers/LocaleProvider';
import { route } from '@/i18n';
import type { Guide } from '@/data/guides';
import { categoryArt, getProduct, localized, productArt } from '@/lib/catalog';
import { PageHero } from '@/components/ui/PageHero';
import { Iconify } from '@/components/ui/Iconify';
import { ProductArt } from '@/components/ui/ProductArt';
import { NoPasswordNote } from '@/components/ui/NoPasswordNote';

const DATE_LOCALE: Record<string, string> = { fr: 'fr-TN', ar: 'ar-TN-u-nu-latn', en: 'en-GB' };

/**
 * An article page. The body arrives as rendered MDX from the route, so this
 * component only supplies the frame around it.
 */
export function GuideView({ guide, children }: { guide: Guide; children: ReactNode }) {
  const { locale, t } = useLocale();
  const related = guide.relatedProduct ? getProduct(guide.relatedProduct) : undefined;
  const date = new Intl.DateTimeFormat(DATE_LOCALE[locale] ?? 'fr-TN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(guide.updated ?? guide.published));

  return (
    <>
      <PageHero
        title={guide.title[locale]}
        subtitle={guide.excerpt[locale]}
        crumbs={[{ label: t('nav.guides'), href: route(locale, 'guides') }, { label: guide.title[locale] }]}
      >
        <Stack direction="row" spacing={2} alignItems="center" sx={{ pt: 1, color: 'text.secondary' }}>
          <Stack direction="row" spacing={0.75} alignItems="center">
            <Iconify icon="clock" size={16} />
            <Typography variant="caption">{t('guides.readingTime', { count: guide.readingMinutes })}</Typography>
          </Stack>
          <Typography variant="caption">
            {guide.updated ? t('guides.updated') : t('guides.published')} {date}
          </Typography>
        </Stack>
      </PageHero>

      <Container sx={{ py: { xs: 5, md: 8 } }}>
        <Box
          sx={{
            display: 'grid',
            gap: { xs: 4, lg: 6 },
            gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 320px' },
            alignItems: 'start',
          }}
        >
          <Box component="article" sx={{ maxWidth: 720, '& > :first-of-type': { mt: 0 } }}>
            {children}
            <NoPasswordNote sx={{ mt: 4 }} />
            <Button
              component={NextLink}
              href={route(locale, 'guides')}
              color="inherit"
              startIcon={<Iconify icon="arrowRight" size={16} sx={{ transform: 'scaleX(-1)' }} />}
              sx={{ mt: 3 }}
            >
              {t('guides.backToGuides')}
            </Button>
          </Box>

          {related ? (
            <Card sx={{ p: 2.5, position: { lg: 'sticky' }, top: { lg: 96 } }}>
              <Typography variant="overline" sx={{ color: 'text.secondary' }}>
                {t('guides.relatedProduct')}
              </Typography>
              <Box sx={{ my: 1.5 }}>
                <ProductArt
                  {...categoryArt(related.category)}
                  image={related.image || productArt(related.slug)}
                  name={localized(related.name, locale)}
                  style={{ aspectRatio: '16 / 9' }}
                />
              </Box>
              <Typography variant="h6" component="p" sx={{ mb: 0.5 }}>
                {localized(related.name, locale)}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
                {localized(related.description, locale)}
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Button
                fullWidth
                variant="contained"
                color="inherit"
                component={NextLink}
                href={route(locale, 'product', related.slug)}
                endIcon={<Iconify icon="arrowRight" size={16} />}
              >
                {t('common.discover')}
              </Button>
            </Card>
          ) : null}
        </Box>
      </Container>
    </>
  );
}
