'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemText from '@mui/material/ListItemText';
import { useLocale } from '@/components/providers/LocaleProvider';
import { DEFAULT_LOCALE, LOCALES, LOCALE_META, type Locale } from '@/i18n';
import { Iconify } from '@/components/ui/Iconify';

/** Strips any locale prefix, so the same page is kept when switching. */
function pathWithoutLocale(pathname: string): string {
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length && (LOCALES as readonly string[]).includes(parts[0])) parts.shift();
  return parts.length ? `/${parts.join('/')}/` : '/';
}

export function targetHref(pathname: string, target: Locale): string {
  const rest = pathWithoutLocale(pathname);
  return target === DEFAULT_LOCALE ? rest : `/${target}${rest}`;
}

export function LanguageSwitcher() {
  const { locale, t } = useLocale();
  const pathname = usePathname() || '/';
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);

  return (
    <>
      <Button
        color="inherit"
        size="small"
        onClick={(e) => setAnchor(e.currentTarget)}
        startIcon={<Iconify icon="globe" size={18} />}
        aria-haspopup="menu"
        aria-expanded={Boolean(anchor)}
        aria-label={`${t('common.language')} : ${locale.toUpperCase()}`}
        sx={{ minWidth: 0, px: 1 }}
      >
        {locale.toUpperCase()}
      </Button>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        slotProps={{ list: { dense: true } }}
      >
        {LOCALES.map((l) => (
          <MenuItem
            key={l}
            component="a"
            href={targetHref(pathname, l)}
            hrefLang={LOCALE_META[l].hreflang}
            lang={LOCALE_META[l].htmlLang}
            selected={l === locale}
            onClick={() => setAnchor(null)}
            aria-label={t('a11y.switchTo', { lang: LOCALE_META[l].nativeLabel })}
          >
            <ListItemText primaryTypographyProps={{ variant: 'subtitle2' }}>
              {LOCALE_META[l].nativeLabel}
            </ListItemText>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
