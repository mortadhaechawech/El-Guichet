'use client';

import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import MuiBreadcrumbs from '@mui/material/Breadcrumbs';
import Link from '@mui/material/Link';
import Container from '@mui/material/Container';
import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { useLocale } from '@/components/providers/LocaleProvider';
import { route } from '@/i18n';
import { absolute } from '@/lib/seo';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';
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
  const pathname = usePathname();

  // The breadcrumb structured data is built from the very crumbs rendered
  // below, so the two can never disagree — Google treats a BreadcrumbList that
  // does not match the visible trail as a reason to ignore it. The last crumb
  // is the page itself and carries no link, so its URL comes from the router.
  const trail = [
    { name: t('nav.home'), url: absolute(route(locale, 'home')) },
    ...crumbs.map((c, i) => ({
      name: c.label,
      url: c.href && i < crumbs.length - 1 ? absolute(c.href) : absolute(pathname),
    })),
  ];

  return (
    <>
      {crumbs.length > 0 && <BreadcrumbJsonLd items={trail} />}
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
            {/*
              * The crumb links are 18px of text, under the 24px minimum for a
              * touch target, and on a phone they sit right under the header.
              * The padding takes them to 34px there and is dropped from md up,
              * where a mouse makes it unnecessary and the hero is tighter.
              */}
            <MuiBreadcrumbs
              separator={<Iconify icon="chevronDown" size={14} sx={{ transform: 'rotate(-90deg)', opacity: 0.5 }} />}
              sx={{
                '& .MuiBreadcrumbs-ol': { justifyContent: centered ? 'center' : 'flex-start' },
                '& a': { display: { xs: 'inline-block', md: 'inline' }, py: { xs: 1, md: 0 } },
              }}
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
    </>
  );
}
