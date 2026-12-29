import Box from '@mui/material/Box';
import type { SxProps, Theme } from '@mui/material/styles';
import Link from 'next/link';
import { route, type Locale } from '@/i18n';

/**
 * Text logo. "elGuichet" is written exactly so: lowercase `el`, capital `G`.
 * The dot borrows the reference's accent full stop.
 *
 * TODO: swap for the real mark once the owner supplies one — keep the same
 * height so the header does not shift.
 */
export function Logo({
  locale,
  href,
  sx,
}: {
  locale: Locale;
  /** Where the wordmark points. Defaults to the home page; the admin sends it to /admin. */
  href?: string;
  sx?: SxProps<Theme>;
}) {
  return (
    <Box
      component={Link}
      href={href ?? route(locale, 'home')}
      aria-label="elGuichet"
      // Latin wordmark: pinned to LTR so Arabic pages do not reorder it.
      dir="ltr"
      sx={[
        {
          display: 'inline-flex',
          alignItems: 'baseline',
          /*
           * The wordmark is 22px tall, under the 24px minimum for a touch
           * target, and it is the link back to the home page on every page.
           * This band gives it 44px to be tapped in without moving anything:
           * it is centred on the wordmark, no taller than the header around
           * it, and exactly as wide, so it takes no tap from the burger or
           * the icons beside it.
           */
          position: 'relative',
          '&::after': {
            content: '""',
            position: 'absolute',
            left: 0,
            right: 0,
            top: '50%',
            transform: 'translateY(-50%)',
            height: 44,
          },
          textDecoration: 'none',
          color: 'text.primary',
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: { xs: 22, md: 24 },
          letterSpacing: '-0.5px',
          lineHeight: 1,
          '&:hover': { color: 'text.primary' },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Box component="span" sx={{ color: 'text.secondary' }}>
        el
      </Box>
      <Box component="span">Guichet</Box>
      <Box
        component="span"
        aria-hidden
        sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'primary.main', ml: '3px', display: 'inline-block' }}
      />
    </Box>
  );
}
