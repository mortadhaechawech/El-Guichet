'use client';

import NextLink from 'next/link';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { useLocale } from '@/components/providers/LocaleProvider';
import { route } from '@/i18n';
import { Iconify } from '@/components/ui/Iconify';

export function NotFoundView() {
  const { locale, t } = useLocale();

  return (
    <Container sx={{ py: { xs: 10, md: 16 } }}>
      <Stack spacing={3} alignItems="center" sx={{ textAlign: 'center', maxWidth: 520, mx: 'auto' }}>
        <Box
          aria-hidden
          sx={{
            width: 96,
            height: 96,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            color: 'primary.main',
            bgcolor: 'rgba(var(--mui-palette-primary-mainChannel) / 0.12)',
          }}
        >
          <Iconify icon="search" size={44} />
        </Box>
        <Typography variant="h2" component="h1">
          {t('notFound.title')}
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary' }}>
          {t('notFound.subtitle')}
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
          <Button variant="contained" color="inherit" size="large" component={NextLink} href={route(locale, 'home')}>
            {t('notFound.cta')}
          </Button>
          <Button variant="outlined" color="inherit" size="large" component={NextLink} href={route(locale, 'shop')}>
            {t('nav.shop')}
          </Button>
        </Stack>
      </Stack>
    </Container>
  );
}
