'use client';

import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { useLocale } from '@/components/providers/LocaleProvider';
import { route } from '@/i18n';
import { Iconify } from '@/components/ui/Iconify';
import { Reveal, RevealGroup, RevealItem } from '@/components/ui/Motion';
import { PAYMENT_METHODS } from '@/config';
import { HeroArt } from './HeroArt';

/**
 * The hero. The reference puts a cut-out photograph on the right; here that
 * slot is a generated composition (see `HeroArt`), so no demo artwork or stock
 * photography is reused.
 */
export function Hero() {
  const { locale, t } = useLocale();
  const methods = PAYMENT_METHODS.filter((m) => m.enabled);

  return (
    <Box
      component="section"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        pt: { xs: 6, md: 10 },
        pb: { xs: 8, md: 14 },
        // The reference's pale wash behind the hero.
        backgroundImage: (th) =>
          `radial-gradient(70% 90% at 85% 10%, ${th.palette.primary.lighter} 0%, transparent 60%),
           radial-gradient(60% 80% at 0% 0%, rgba(var(--mui-palette-secondary-lighterChannel) / 0.7) 0%, transparent 55%)`,
        ...{ '@media (prefers-color-scheme: dark)': {} },
      }}
    >
      <Container>
        <Box
          sx={{
            display: 'grid',
            alignItems: 'center',
            gap: { xs: 6, md: 6 },
            gridTemplateColumns: { xs: '1fr', md: '1.05fr 1fr' },
          }}
        >
          <RevealGroup>
            <Stack spacing={3}>
              <RevealItem>
                <Typography variant="overline" sx={{ color: 'var(--eg-accent)' }}>
                  {t('home.hero.eyebrow')}
                </Typography>
              </RevealItem>

              <RevealItem>
                <Typography variant="h1" component="h1" sx={{ maxWidth: 620 }}>
                  {t('home.hero.titleLine1')}{' '}
                  <Box
                    component="span"
                    sx={{
                      color: 'primary.main',
                      whiteSpace: 'nowrap',
                      // A real underline rather than a positioned pseudo-element:
                      // it stays inside the line box, so it cannot collide with
                      // the next line in Arabic, where the script is taller.
                      textDecoration: 'underline',
                      textDecorationThickness: '0.07em',
                      textUnderlineOffset: '0.14em',
                      textDecorationSkipInk: 'none',
                    }}
                  >
                    {t('home.hero.titleHighlight')}
                  </Box>{' '}
                  {t('home.hero.titleLine2')}
                </Typography>
              </RevealItem>

              <RevealItem>
                <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 520 }}>
                  {t('home.hero.subtitle')}
                </Typography>
              </RevealItem>

              <RevealItem>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ pt: 1 }}>
                  <Button
                    size="large"
                    variant="contained"
                    color="inherit"
                    component={NextLink}
                    href={route(locale, 'shop')}
                    endIcon={<Iconify icon="arrowRight" size={18} />}
                  >
                    {t('home.hero.ctaPrimary')}
                  </Button>
                  <Button
                    size="large"
                    variant="outlined"
                    color="inherit"
                    component={NextLink}
                    href={route(locale, 'howItWorks')}
                  >
                    {t('home.hero.ctaSecondary')}
                  </Button>
                </Stack>
              </RevealItem>

              <RevealItem>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ color: 'text.secondary', pt: 1 }}>
                  <Iconify icon="lock" size={18} />
                  <Typography variant="caption">{t('home.hero.noPassword')}</Typography>
                </Stack>
              </RevealItem>

              <RevealItem>
                <Stack direction="row" spacing={1} sx={{ pt: 1, flexWrap: 'wrap', gap: 1 }}>
                  {methods.map((m) => (
                    <Stack
                      key={m.id}
                      direction="row"
                      spacing={0.75}
                      alignItems="center"
                      sx={{
                        px: 1.25,
                        py: 0.75,
                        borderRadius: 1.5,
                        bgcolor: 'background.paper',
                        border: (th) => `1px solid ${th.palette.divider}`,
                      }}
                    >
                      <Box sx={{ color: m.accent, display: 'flex' }}>
                        <Iconify icon={m.icon} size={16} />
                      </Box>
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>
                        {m.label[locale]}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              </RevealItem>
            </Stack>
          </RevealGroup>

          <Reveal variant="scaleIn" sx={{ display: { xs: 'none', sm: 'block' } }}>
            <HeroArt />
          </Reveal>
        </Box>
      </Container>
    </Box>
  );
}
