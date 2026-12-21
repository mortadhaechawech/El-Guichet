'use client';

import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import MuiBreadcrumbs from '@mui/material/Breadcrumbs';
import Link from '@mui/material/Link';
import Container from '@mui/material/Container';
import type { ReactNode } from 'react';
import { useLocale } from '@/components/providers/LocaleProvider';
import { route } from '@/i18n';
import { Iconify } from './Iconify';
import { Reveal } from './Motion';

export type Crumb = { label: string; href?: string };

/**
 * The band at the top of every inner page: breadcrumbs, an optional eyebrow,
 * the H1 and a lead paragraph.
 *
 * It reuses the hero's soft radial wash so inner pages sit in the same family
 * as the home page without repeating the full hero composition.
 */
export function PageHero({
  eyebrow,
  title,
  subtitle,
  crumbs = [],
  children,
  align = 'start',
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  crumbs?: Crumb[];
  children?: ReactNode;
  align?: 'start' | 'center';
}) {
  const { locale, t } = useLocale();
  const centered = align === 'center';

  return (
    <Box
      component="header"
      sx={{
        position: 'relative',
        pt: { xs: 6, md: 9 },
        pb: { xs: 5, md: 7 },
        bgcolor: 'background.neutral',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'radial-gradient(60% 120% at 15% 0%, rgba(var(--mui-palette-primary-mainChannel) / 0.12) 0%, transparent 60%), radial-gradient(50% 100% at 90% 10%, rgba(var(--mui-palette-secondary-mainChannel) / 0.10) 0%, transparent 60%)',
          pointerEvents: 'none',
        },
      }}
    >
      <Container sx={{ position: 'relative' }}>
        <Reveal>
          <Stack spacing={2} sx={{ textAlign: centered ? 'center' : 'start', alignItems: centered ? 'center' : 'flex-start' }}>
            <MuiBreadcrumbs
              separator={<Iconify icon="chevronDown" size={14} sx={{ transform: 'rotate(-90deg)', opacity: 0.5 }} />}
              sx={{ '& .MuiBreadcrumbs-ol': { justifyContent: centered ? 'center' : 'flex-start' } }}
            >
              <Link component={NextLink} href={route(locale, 'home')} underline="hover" color="text.secondary" variant="body2">
                {t('nav.home')}
              </Link>
              {crumbs.map((c, i) =>
                c.href && i < crumbs.length - 1 ? (
                  <Link key={c.label} component={NextLink} href={c.href} underline="hover" color="text.secondary" variant="body2">
                    {c.label}
                  </Link>
                ) : (
                  <Typography key={c.label} variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
                    {c.label}
                  </Typography>
                ),
              )}
            </MuiBreadcrumbs>

            {eyebrow ? (
              <Typography variant="overline" sx={{ color: 'var(--eg-accent)' }}>
                {eyebrow}
              </Typography>
            ) : null}

            <Typography variant="h1" component="h1" sx={{ fontSize: { xs: 34, sm: 44, md: 56 } }}>
              {title}
            </Typography>

            {subtitle ? (
              <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 680 }}>
                {subtitle}
              </Typography>
            ) : null}

            {children}
          </Stack>
        </Reveal>
      </Container>
    </Box>
  );
}
