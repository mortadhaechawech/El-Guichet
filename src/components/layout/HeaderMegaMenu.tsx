'use client';

import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import Popper from '@mui/material/Popper';
import Paper from '@mui/material/Paper';
import Grow from '@mui/material/Grow';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import { useLocale } from '@/components/providers/LocaleProvider';
import { route } from '@/i18n';
import { categories, localized } from '@/lib/catalog';
import { Iconify } from '@/components/ui/Iconify';

/**
 * The category panel the top bar opens from "Catégories".
 *
 * It lives in its own file so that `Popper`, `Grow`, `Paper` and
 * `ClickAwayListener` — and Popper's own positioning library — are a chunk of
 * their own, fetched the first time someone opens the panel instead of on
 * every page load. Nothing here shows before that, so nothing here belongs in
 * the first load.
 */
export function HeaderMegaMenu({ anchorEl, onClose }: { anchorEl: HTMLElement | null; onClose: () => void }) {
  const { locale, t } = useLocale();

  return (
    <Popper
      open={Boolean(anchorEl)}
      anchorEl={anchorEl}
      placement="bottom-start"
      transition
      sx={{ zIndex: (th) => th.zIndex.appBar + 1 }}
      modifiers={[{ name: 'offset', options: { offset: [0, 8] } }]}
    >
      {({ TransitionProps }) => (
        <Grow {...TransitionProps} timeout={180}>
          <Paper
            onMouseLeave={onClose}
            sx={{
              p: 2,
              width: 640,
              maxWidth: '90vw',
              borderRadius: 3,
              boxShadow: (th) => th.customShadows.dropdown,
              bgcolor: 'background.paper',
            }}
          >
            <ClickAwayListener onClickAway={onClose}>
              <Box>
                <Typography variant="overline" sx={{ color: 'text.secondary', px: 1 }}>
                  {t('nav.categories')}
                </Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 0.5, mt: 1 }}>
                  {categories.map((c) => (
                    <Box
                      key={c.id}
                      component={NextLink}
                      href={route(locale, 'category', c.slug)}
                      sx={{
                        display: 'flex',
                        gap: 1.5,
                        alignItems: 'center',
                        p: 1.25,
                        borderRadius: 2,
                        textDecoration: 'none',
                        color: 'text.primary',
                        '&:hover': { bgcolor: 'action.hover' },
                      }}
                    >
                      <Box
                        aria-hidden
                        sx={{
                          width: 36,
                          height: 36,
                          borderRadius: 1.5,
                          display: 'grid',
                          placeItems: 'center',
                          color: c.accentColor,
                          bgcolor: `color-mix(in srgb, ${c.accentColor} 14%, transparent)`,
                        }}
                      >
                        <Iconify icon={c.icon} size={20} />
                      </Box>
                      <Typography variant="subtitle2">{localized(c.name, locale)}</Typography>
                    </Box>
                  ))}
                </Box>
                <Divider sx={{ my: 1.5 }} />
                <Button component={NextLink} href={route(locale, 'shop')} endIcon={<Iconify icon="arrowRight" size={16} />}>
                  {t('nav.allProducts')}
                </Button>
              </Box>
            </ClickAwayListener>
          </Paper>
        </Grow>
      )}
    </Popper>
  );
}
