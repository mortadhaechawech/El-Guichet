'use client';

import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Drawer from '@mui/material/Drawer';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { useLocale } from '@/components/providers/LocaleProvider';
import { route } from '@/i18n';
import { categories, localized } from '@/lib/catalog';
import { Logo } from '@/components/ui/Logo';
import { Iconify } from '@/components/ui/Iconify';
import { LanguageSwitcher } from './LanguageSwitcher';

/**
 * The drawer the burger opens, below 1024px.
 *
 * Its own file, for the same reason as the category panel: `Drawer` brings
 * `Modal`, `Backdrop`, `Portal` and a slide transition with it, and none of
 * that is on screen until someone taps the burger. The burger itself stays in
 * the bar the server sends, so the button is there and labelled from the first
 * paint; only what it opens arrives later.
 */
export function HeaderMenuDrawer({
  open,
  onClose,
  links,
  isActive,
}: {
  open: boolean;
  onClose: () => void;
  links: { key: string; href: string }[];
  isActive: (href: string) => boolean;
}) {
  const { locale, t } = useLocale();

  return (
    <Drawer open={open} onClose={onClose} slotProps={{ paper: { sx: { width: 300, px: 2, py: 2.5 } } }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
        <Logo locale={locale} />
        <IconButton onClick={onClose} aria-label={t('nav.closeMenu')}>
          <Iconify icon="close" size={20} />
        </IconButton>
      </Stack>
      <Divider sx={{ mb: 1 }} />
      <Stack component="nav" spacing={0.25} sx={{ mb: 2 }}>
        {[{ key: 'home', href: route(locale, 'home') }, ...links, { key: 'contact', href: route(locale, 'contact') }].map(
          (l) => (
            <Button
              key={l.key}
              component={NextLink}
              href={l.href}
              color="inherit"
              sx={{
                justifyContent: 'flex-start',
                height: 44,
                px: 1.5,
                color: isActive(l.href) ? 'primary.main' : 'text.primary',
                fontWeight: isActive(l.href) ? 700 : 600,
              }}
            >
              {t(`nav.${l.key}`)}
            </Button>
          ),
        )}
      </Stack>
      <Divider sx={{ mb: 1.5 }} />
      <Typography variant="overline" sx={{ color: 'text.secondary', px: 1.5 }}>
        {t('nav.categories')}
      </Typography>
      <Stack spacing={0.25} sx={{ mb: 2 }}>
        {categories.map((c) => (
          <Button
            key={c.id}
            component={NextLink}
            href={route(locale, 'category', c.slug)}
            color="inherit"
            startIcon={<Iconify icon={c.icon} size={18} />}
            sx={{ justifyContent: 'flex-start', height: 40, px: 1.5, color: 'text.secondary', fontWeight: 500 }}
          >
            {localized(c.name, locale)}
          </Button>
        ))}
      </Stack>
      <Box sx={{ mt: 'auto', pt: 2 }}>
        <LanguageSwitcher />
      </Box>
    </Drawer>
  );
}
