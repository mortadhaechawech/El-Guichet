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
/**
 * Where the bar becomes wide enough for a real search field.
 *
 * Written as a media query and not a theme breakpoint because the design is
 * specified at 1024px, and MUI's own steps are 900 and 1200: `md` let the
 * field open on a tablet it did not fit, `lg` would have kept the magnifier
 * on a 1100px laptop that has ample room.
 */
const DESKTOP = '@media (min-width:1024px)';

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
      <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', justifyContent: 'inherit' }}>
        {/* A name of its own: the button and the field must not answer to the
            same one, or a screen reader lists two "search for a product". */}
        <Tooltip title={t('search.open')}>
          <IconButton
            onClick={() => setOpen(true)}
            aria-label={t('search.open')}
            aria-expanded={open}
            sx={{ display: open ? 'none' : 'inline-flex', [DESKTOP]: { display: 'none' } }}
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
            display: open ? 'flex' : 'none',
            alignItems: 'center',
            gap: 0.5,
            pl: 1.5,
            pr: 0.5,
            height: 40,
            borderRadius: 999,
            border: (th) => `1px solid ${th.palette.divider}`,
            zIndex: 2,
            /*
             * Below 1024px there is no room for a field beside the logo and
             * the icons, so the magnifier opens one that floats over the bar.
             * That now covers tablets too, not just phones: at 900px the
             * field used to appear and leave the three links nowhere to go.
             */
            bgcolor: 'background.paper',
            position: 'absolute',
            insetInline: 16,
            top: 12,
            width: 'auto',
            /*
             * From 1024px it is the middle of the bar and simply fills what
             * the toolbar hands it, instead of the fixed 150px that pinned it
             * to the right-hand edge and left a hole beside the logo.
             */
            [DESKTOP]: {
              display: 'flex',
              position: 'static',
              insetInline: 'auto',
              top: 'auto',
              width: '100%',
              maxWidth: 480,
              bgcolor: 'action.hover',
            },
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
