'use client';

import Box from '@mui/material/Box';
import { useLocale } from '@/components/providers/LocaleProvider';

/** Visible only on keyboard focus (WCAG 2.4.1). */
export function SkipLink() {
  const { t } = useLocale();
  return (
    <Box
      component="a"
      href="#main"
      sx={{
        position: 'absolute',
        insetInlineStart: 16,
        top: -64,
        zIndex: (th) => th.zIndex.tooltip,
        px: 2,
        py: 1.25,
        borderRadius: 1.5,
        bgcolor: 'primary.main',
        color: 'primary.contrastText',
        fontWeight: 700,
        textDecoration: 'none',
        transition: 'top .2s',
        '&:focus': { top: 16 },
      }}
    >
      {t('nav.skipToContent')}
    </Box>
  );
}
