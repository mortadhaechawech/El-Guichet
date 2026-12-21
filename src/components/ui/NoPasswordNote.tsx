'use client';

import Alert from '@mui/material/Alert';
import type { SxProps, Theme } from '@mui/material/styles';
import { useLocale } from '@/components/providers/LocaleProvider';
import { Iconify } from './Iconify';

/**
 * The standing promise, shown wherever a visitor might be about to type
 * something: there is no password field on this site, and there never will be.
 */
export function NoPasswordNote({ sx }: { sx?: SxProps<Theme> }) {
  const { t } = useLocale();
  return (
    <Alert
      severity="info"
      variant="outlined"
      icon={<Iconify icon="lock" size={20} />}
      sx={[{ borderRadius: 2, alignItems: 'center' }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      {t('product.neverPassword')}
    </Alert>
  );
}
