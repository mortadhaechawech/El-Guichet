'use client';

import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { useLocale } from '@/components/providers/LocaleProvider';
import { route } from '@/i18n';
import { categories, localized, productsInCategory } from '@/lib/catalog';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { RevealGroup, RevealItem } from '@/components/ui/Motion';
import { Iconify } from '@/components/ui/Iconify';

export function CategoryGrid() {
  const { locale, t } = useLocale();

  return (
    <Section>
      <SectionHeading
        align="start"
        eyebrow={t('nav.categories')}
        title={t('home.categories.title')}
        subtitle={t('home.categories.subtitle')}
        action={
          <Button
            variant="contained"
            color="inherit"
            component={NextLink}
            href={route(locale, 'shop')}
            endIcon={<Iconify icon="arrowRight" size={16} />}
          >
            {t('common.seeAll')}
          </Button>
        }
      />

      <RevealGroup
        sx={{
          display: 'grid',
          gap: 2.5,
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
        }}
      >
        {categories.map((c) => {
          const count = productsInCategory(c.id).length;
          return (
            <RevealItem key={c.id} variant="scaleIn">
              <Box
                component={NextLink}
                href={`${route(locale, 'shop')}?c=${c.slug}`}
                aria-label={t('a11y.categoryCard', { name: localized(c.name, locale) })}
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1.5,
                  height: '100%',
                  p: 3,
                  borderRadius: 3,
                  textDecoration: 'none',
                  color: 'text.primary',
                  bgcolor: 'background.paper',
                  border: (th) => `1px solid ${th.palette.divider}`,
                  transition: (th) => th.transitions.create(['box-shadow', 'border-color'], { duration: 250 }),
                  '&:hover': {
                    borderColor: 'transparent',
                    boxShadow: (th) => th.customShadows.z16,
                  },
                }}
              >
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    display: 'grid',
                    placeItems: 'center',
                    color: c.accentColor,
                    bgcolor: `color-mix(in srgb, ${c.accentColor} 14%, transparent)`,
                  }}
                >
                  <Iconify icon={c.icon} size={26} />
                </Box>
                <Typography variant="h6" component="h3">
                  {localized(c.name, locale)}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', flexGrow: 1 }}>
                  {localized(c.description, locale)}
                </Typography>
                <Stack direction="row" spacing={0.75} alignItems="center" sx={{ color: 'primary.main', pt: 0.5 }}>
                  <Typography variant="subtitle2">{t('shop.results', { count })}</Typography>
                  <Iconify icon="arrowRight" size={16} />
                </Stack>
              </Box>
            </RevealItem>
          );
        })}
      </RevealGroup>
    </Section>
  );
}
