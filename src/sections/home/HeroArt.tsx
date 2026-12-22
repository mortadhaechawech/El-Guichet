'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useLocale } from '@/components/providers/LocaleProvider';
import { Iconify } from '@/components/ui/Iconify';

/**
 * The idle float, as a CSS animation rather than a JS one.
 *
 * Six elements bobbing forever is exactly what the compositor is for: this
 * costs no JavaScript at all, and `prefers-reduced-motion` is honoured by a
 * media query, so it keeps up if the visitor changes the setting while the
 * page is open.
 */
const float = (delay: number) =>
  ({
    '@keyframes eg-float': { '0%, 100%': { translate: '0 0' }, '50%': { translate: '0 -10px' } },
    animation: `eg-float 5s ease-in-out ${delay}s infinite`,
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
  }) as const;

/**
 * The hero illustration, drawn entirely in the browser.
 *
 * The reference fills this slot with a cut-out photograph and 3-D app icons;
 * neither is reused. Instead: a dotted orbit, a mock "order" card and three
 * floating service tiles built from the inline icon set and the theme's accent
 * colours. Nothing here is downloaded, so it costs no network request and
 * cannot shift the layout.
 */
export function HeroArt() {
  const { t } = useLocale();

  // Kept clear of the central card: the card spans roughly 22–78% across and
  // 30–70% down, so the tiles sit in the corners and on the outer edges.
  const tiles = [
    { icon: 'sparkles', color: '#8E33FF', top: '2%', insetInlineStart: '8%', delay: 0 },
    { icon: 'music', color: '#1DB954', top: '40%', insetInlineStart: '-2%', delay: 0.8 },
    { icon: 'gamepad', color: '#FFAB00', top: '4%', insetInlineEnd: '4%', delay: 1.6 },
    { icon: 'code', color: '#00B8D9', top: '82%', insetInlineEnd: '4%', delay: 2.2 },
  ];

  return (
    <Box aria-hidden sx={{ position: 'relative', width: '100%', aspectRatio: '1 / 1', maxWidth: 520, mx: 'auto' }}>
      {/* Dotted orbit */}
      <Box
        sx={{
          position: 'absolute',
          inset: '6%',
          borderRadius: '50%',
          border: (th) => `2px dashed ${th.palette.divider}`,
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          inset: '20%',
          borderRadius: '50%',
          backgroundImage: (th) =>
            `radial-gradient(circle at 30% 20%, ${th.palette.primary.lighter} 0%, transparent 70%)`,
          filter: 'blur(8px)',
        }}
      />

      {/* The "order" card at the centre */}
      <Box
        sx={{
          position: 'absolute',
          insetInlineStart: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 2,
          width: { sm: 260, md: 290 },
          p: 2.5,
          borderRadius: 3,
          bgcolor: 'background.paper',
          boxShadow: (th) => th.customShadows.z24,
          ...float(0.3),
        }}
      >
        <Stack spacing={1.75}>
          <Stack direction="row" spacing={1.25} alignItems="center">
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 1.5,
                display: 'grid',
                placeItems: 'center',
                color: 'primary.main',
                bgcolor: 'primary.lighter',
              }}
            >
              <Iconify icon="bolt" size={22} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle2" noWrap>
                {t('common.orderOnWhatsApp')}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                EG-000000-XXXX
              </Typography>
            </Box>
          </Stack>

          <Box sx={{ height: 1, bgcolor: 'divider' }} />

          {[0, 1].map((i) => (
            <Stack key={i} direction="row" justifyContent="space-between" alignItems="center">
              <Box sx={{ height: 8, borderRadius: 1, bgcolor: 'action.hover', width: i === 0 ? '52%' : '38%' }} />
              <Box sx={{ height: 8, borderRadius: 1, bgcolor: 'action.hover', width: i === 0 ? '22%' : '30%' }} />
            </Stack>
          ))}

          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            sx={{ px: 1.25, py: 1, borderRadius: 1.5, bgcolor: 'success.lighter', color: 'success.darker' }}
          >
            <Iconify icon="check" size={16} />
            <Typography variant="caption" sx={{ fontWeight: 700 }}>
              {t('common.inStock')}
            </Typography>
          </Stack>
        </Stack>
      </Box>

      {/* Floating service tiles */}
      {tiles.map((tile) => (
        <Box
          key={tile.icon}
          sx={{
            position: 'absolute',
            top: tile.top,
            insetInlineStart: tile.insetInlineStart,
            insetInlineEnd: tile.insetInlineEnd,
            zIndex: 1,
            width: 64,
            height: 64,
            borderRadius: 2.5,
            display: 'grid',
            placeItems: 'center',
            color: tile.color,
            bgcolor: 'background.paper',
            boxShadow: (th) => th.customShadows.z16,
            ...float(tile.delay),
          }}
        >
          <Iconify icon={tile.icon} size={30} />
        </Box>
      ))}

      {/* Small dinar chip */}
      <Box
        sx={{
          position: 'absolute',
          bottom: '10%',
          insetInlineStart: '4%',
          px: 1.75,
          py: 1,
          borderRadius: 2,
          // primary.dark, not primary.main: white on #FA541C is 3.3:1, under
          // the 4.5:1 AA floor. The chip carries real text — the currency —
          // so it is not exempt as decoration.
          bgcolor: 'primary.dark',
          color: 'common.white',
          boxShadow: (th) => th.customShadows.primary,
          ...float(1.2),
        }}
      >
        <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
          {t('common.currency')}
        </Typography>
      </Box>
    </Box>
  );
}
