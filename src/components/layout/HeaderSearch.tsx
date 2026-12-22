'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import InputBase from '@mui/material/InputBase';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import { useLocale } from '@/components/providers/LocaleProvider';
import { Iconify } from '@/components/ui/Iconify';
import { route } from '@/i18n';

/**
 * Site-wide product search.
 *
 * It searches nothing itself: it hands the text to /boutique?q=…, where the
 * shop already filters the catalogue by name, description and category in the
 * current language. One filter to reason about instead of two, and the rest of
 * the site pays for an input and nothing else.
 *
 * There is exactly ONE form in the DOM, shown as a field from `md` up and as a
 * button that opens it below. Rendering a copy per breakpoint and hiding one
 * with CSS would put two fields with the same accessible name on the page, and
 * a screen reader would announce two search forms on every page of the site.
 */
export function HeaderSearch() {
  const { t, locale } = useLocale();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const submit = () => {
    const q = value.trim();
    if (!q) return;
    router.push(`${route(locale, 'shop')}?q=${encodeURIComponent(q)}`);
    setOpen(false);
    setValue('');
  };

  return (
    <ClickAwayListener onClickAway={() => setOpen(false)}>
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        {/* A name of its own: the button and the field must not answer to the
            same one, or a screen reader lists two "search for a product". */}
        <Tooltip title={t('search.open')}>
          <IconButton
            onClick={() => setOpen(true)}
            aria-label={t('search.open')}
            aria-expanded={open}
            sx={{ display: { xs: open ? 'none' : 'inline-flex', md: 'none' } }}
          >
            <Iconify icon="search" size={20} />
          </IconButton>
        </Tooltip>

        <Box
          component="form"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          sx={{
            display: { xs: open ? 'flex' : 'none', md: 'flex' },
            alignItems: 'center',
            gap: 0.5,
            pl: 1.5,
            pr: 0.5,
            height: 40,
            borderRadius: 999,
            bgcolor: { xs: 'background.paper', md: 'action.hover' },
            border: (th) => `1px solid ${th.palette.divider}`,
            // On a phone it floats over the toolbar, which has no room for a
            // field beside the logo, the burger and the language switcher.
            position: { xs: 'absolute', md: 'static' },
            insetInline: { xs: 16, md: 'auto' },
            top: { xs: 12, md: 'auto' },
            zIndex: 2,
            // Narrower than it was: the bar has to fit five links, the
            // language switcher, the theme toggle and the order button, and
            // the French labels are longer than the English ones.
            width: { md: 150, lg: 190 },
          }}
        >
          <Iconify icon="search" size={18} sx={{ color: 'text.disabled', flexShrink: 0 }} />
          <InputBase
            inputRef={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={t('search.placeholder')}
            slotProps={{ input: { 'aria-label': t('search.label'), enterKeyHint: 'search' } }}
            sx={{ fontSize: 14, flexGrow: 1, minWidth: 0 }}
          />
          {value ? (
            <IconButton type="submit" size="small" aria-label={t('search.submit')}>
              <Iconify icon="arrowRight" size={16} />
            </IconButton>
          ) : null}
        </Box>
      </Box>
    </ClickAwayListener>
  );
}
