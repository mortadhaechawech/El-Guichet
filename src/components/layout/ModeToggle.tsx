'use client';

import { useEffect, useState } from 'react';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import { useColorScheme } from '@mui/material/styles';
import { useLocale } from '@/components/providers/LocaleProvider';
import { Iconify } from '@/components/ui/Iconify';

/**
 * Light/dark toggle. Until the client has mounted, the resolved scheme is
 * unknown, so a neutral icon is rendered — this keeps the static HTML and the
 * first client render identical and avoids a hydration mismatch.
 */
export function ModeToggle() {
  const { mode, systemMode, setMode } = useColorScheme();
  const { t } = useLocale();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const resolved = mode === 'system' ? systemMode : mode;
  const isDark = mounted && resolved === 'dark';
  const label = isDark ? t('common.lightMode') : t('common.darkMode');

  return (
    <Tooltip title={label}>
      <IconButton
        color="inherit"
        onClick={() => setMode(isDark ? 'light' : 'dark')}
        aria-label={t('a11y.toggleTheme')}
        sx={{ width: 40, height: 40 }}
      >
        <Iconify icon={isDark ? 'sun' : 'moon'} size={20} />
      </IconButton>
    </Tooltip>
  );
}
