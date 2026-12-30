'use client';

import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import { useLocale } from '@/components/providers/LocaleProvider';
import { route } from '@/i18n';
import { getHowItWorks } from '@/data/howItWorks';
import { PageHero } from '@/components/ui/PageHero';
import { HowItWorksSteps } from '@/sections/home/HowItWorksSteps';
import { Iconify } from '@/components/ui/Iconify';
import { Reveal } from '@/components/ui/Motion';
import { NoPasswordNote } from '@/components/ui/NoPasswordNote';

export function HowItWorksView() {
  const { locale, t } = useLocale();
  const blocks = getHowItWorks(locale);

  return (
    <>
      <PageHero
        title={t('howItWorks.title')}
        subtitle={t('howItWorks.subtitle')}
        crumbs={[{ label: t('nav.howItWorks') }]}
      />

      <HowItWorksSteps locale={locale} showHeading={false} />

      <Container sx={{ pb: { xs: 8, md: 12 } }}>
        <Stack spacing={3} sx={{ maxWidth: 820, mx: 'auto' }}>
          {blocks.map((b) => (
            <Reveal key={b.titleKey}>
              <Card sx={{ p: { xs: 2.5, md: 4 } }}>
                <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
                  <Box
                    aria-hidden
                    sx={{
                      flexShrink: 0,
                      width: 44,
                      height: 44,
                      borderRadius: 1.5,
                      display: 'grid',
                      placeItems: 'center',
                      color: 'primary.main',
                      bgcolor: 'rgba(var(--mui-palette-primary-mainChannel) / 0.12)',
                    }}
                  >
                    <Iconify icon={b.icon} size={22} />
                  </Box>
                  <Typography variant="h5" component="h2">
                    {t(b.titleKey)}
                  </Typography>
                </Stack>

                <Typography variant="body1" sx={{ color: 'text.secondary', mb: 2.5 }}>
                  {b.intro}
                </Typography>

                <Stack component="ul" spacing={1.5} sx={{ listStyle: 'none', m: 0, p: 0 }}>
                  {b.points.map((p) => (
                    <Stack key={p} component="li" direction="row" spacing={1.5} alignItems="flex-start">
                      <Box sx={{ color: 'primary.main', mt: '2px', flexShrink: 0 }} aria-hidden>
                        <Iconify icon="check" size={18} />
                      </Box>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        {p}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              </Card>
            </Reveal>
          ))}

          <NoPasswordNote />

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ pt: 1 }}>
            <Button
              variant="contained"
              color="inherit"
              size="large"
              component={NextLink}
              href={route(locale, 'shop')}
              endIcon={<Iconify icon="arrowRight" size={18} />}
            >
              {t('home.hero.ctaPrimary')}
            </Button>
            <Button variant="outlined" color="inherit" size="large" component={NextLink} href={route(locale, 'payment')}>
              {t('nav.payment')}
            </Button>
          </Stack>
        </Stack>
      </Container>
    </>
  );
}
