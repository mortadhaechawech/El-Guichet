'use client';

import NextLink from 'next/link';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useLocale } from '@/components/providers/LocaleProvider';
import { route } from '@/i18n';
import type { Guide } from '@/data/guides';
import { Iconify } from '@/components/ui/Iconify';
import { ProductArt } from './ProductArt';

export function GuideCard({ guide }: { guide: Guide }) {
  const { locale, t } = useLocale();

  return (
    <Card
      component={NextLink}
      href={route(locale, 'guides', guide.slug)}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        textDecoration: 'none',
        color: 'inherit',
        transition: (th) => th.transitions.create(['box-shadow', 'transform'], { duration: 250 }),
        '&:hover': { boxShadow: (th) => th.customShadows.z20, transform: 'translateY(-4px)' },
        '@media (prefers-reduced-motion: reduce)': { '&:hover': { transform: 'none' } },
      }}
    >
      <Box sx={{ p: 1.5, pb: 0 }}>
        <ProductArt icon={guide.icon} accentColor={guide.accentColor} sx={{ aspectRatio: '16 / 9' }} />
      </Box>
      <Stack spacing={1.25} sx={{ p: 2.5, flexGrow: 1 }}>
        <Stack direction="row" spacing={0.75} alignItems="center" sx={{ color: 'text.secondary' }}>
          <Iconify icon="clock" size={14} />
          <Typography variant="caption">{t('guides.readingTime', { count: guide.readingMinutes })}</Typography>
        </Stack>
        <Typography variant="h6" component="h3" sx={{ lineHeight: 1.4 }}>
          {guide.title[locale]}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', flexGrow: 1 }}>
          {guide.excerpt[locale]}
        </Typography>
        <Stack direction="row" spacing={0.75} alignItems="center" sx={{ color: 'var(--eg-accent)', pt: 0.5 }}>
          <Typography variant="subtitle2">{t('common.readGuide')}</Typography>
          <Iconify icon="arrowRight" size={16} />
        </Stack>
      </Stack>
    </Card>
  );
}
