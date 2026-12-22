'use client';

import Box from '@mui/material/Box';
import Fab from '@mui/material/Fab';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import { useLocale } from '@/components/providers/LocaleProvider';
import { Iconify } from '@/components/ui/Iconify';
import { whatsappUrl } from '@/lib/order';
import { trackContactClick } from '@/lib/analytics';
import { openingHours } from '@/lib/contact';

const WHATSAPP_GREEN = '#25D366';

/**
 * A sticky bar at the bottom on mobile, a floating button on desktop.
 *
 * The mobile bar is `position: fixed`, so pages reserve space for it with
 * `pb: { xs: 10, md: 0 }` on the main element rather than letting it cover the
 * last line of content.
 */
export function WhatsAppCta() {
  const { t, locale } = useLocale();
  const hours = openingHours(locale);
  const href = whatsappUrl();

  return (
    <>
      {/* Mobile: sticky bottom bar */}
      <Box
        sx={{
          display: { xs: 'block', md: 'none' },
          position: 'fixed',
          insetInline: 0,
          bottom: 0,
          zIndex: (th) => th.zIndex.appBar,
          p: 1.5,
          pb: 'calc(12px + env(safe-area-inset-bottom))',
          bgcolor: 'rgba(var(--mui-palette-background-defaultChannel) / 0.9)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          borderTop: (th) => `1px solid ${th.palette.divider}`,
        }}
      >
        <Button
          fullWidth
          size="large"
          variant="contained"
          href={href}
          onClick={() => trackContactClick('mobile-bar')}
          target="_blank"
          rel="noopener noreferrer"
          startIcon={<Iconify icon="whatsapp" size={20} />}
          sx={{
            bgcolor: WHATSAPP_GREEN,
            color: '#0B2B16',
            boxShadow: 'none',
            '&:hover': { bgcolor: '#1FBE5B', boxShadow: 'none' },
          }}
        >
          {t('whatsapp.barLabel')}
        </Button>
      </Box>

      {/* Desktop: floating button with an inline label */}
      <Stack
        direction="row"
        spacing={1.5}
        alignItems="center"
        sx={{
          display: { xs: 'none', md: 'flex' },
          position: 'fixed',
          insetInlineEnd: 24,
          bottom: 24,
          zIndex: (th) => th.zIndex.speedDial,
        }}
      >
        <Box
          sx={{
            px: 2,
            py: 1,
            borderRadius: 2,
            bgcolor: 'background.paper',
            boxShadow: (th) => th.customShadows.dropdown,
            textAlign: 'end',
          }}
        >
          <Typography variant="subtitle2" sx={{ lineHeight: 1.2 }}>
            {t('whatsapp.floatingLabel')}
          </Typography>
          {hours ? (
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {hours}
            </Typography>
          ) : null}
        </Box>
        <Fab
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackContactClick('floating')}
          aria-label={t('whatsapp.ariaLabel')}
          sx={{
            bgcolor: WHATSAPP_GREEN,
            color: '#0B2B16',
            '&:hover': { bgcolor: '#1FBE5B' },
          }}
        >
          <Iconify icon="whatsapp" size={26} />
        </Fab>
      </Stack>
    </>
  );
}
