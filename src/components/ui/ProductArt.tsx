import Box, { type BoxProps } from '@mui/material/Box';
import type { BrandLogo } from '@/lib/catalog';
import { Iconify } from './Iconify';

/**
 * The "photo" slot of a product card.
 *
 * Three ways to fill it, in order:
 *
 *  1. `image` — a picture uploaded in /admin. Always wins, so the owner can
 *     override anything from the phone without touching the code.
 *  2. `brand` — the service's own logo, vendored from simple-icons into
 *     /brands and served from this origin. Only the brands whose owners allow
 *     it get one; see BRAND-LOGOS.md.
 *  3. `icon` — the generated illustration, which is what every product had
 *     before and what the eight unlicensed ones still have.
 *
 * A logo sits on a plain white tile at its official colour, never recoloured,
 * never stretched, with clear space around it. The tile is white in both
 * colour schemes on purpose: these marks are specified for light backgrounds,
 * and a dark tile would swallow the black ones (Steam, GitHub Copilot).
 */
export function ProductArt({
  icon,
  accentColor,
  image,
  brand,
  alt,
  size = 'md',
  sx,
  ...other
}: {
  icon: string;
  accentColor: string;
  /**
   * An uploaded picture, served from /uploads. When set it replaces the icon
   * tile and sits on the same tinted wash, so a card with a picture and a card
   * without still read as the same shape.
   */
  image?: string;
  /** The service's logo, when its owner permits showing it. */
  brand?: BrandLogo;
  /**
   * A description of the art, for the one place it carries meaning.
   *
   * Left out — the usual case — the whole tile is `aria-hidden` and the image
   * inside carries `alt=""`. That is right for a card in a grid: the product
   * name is the next thing in the DOM, so naming the picture too would make a
   * screen reader say it twice.
   *
   * Passed, the tile stops being hidden and the image gets this text. The
   * product page does that for its main art, because there it is the page's
   * primary image and the one Google Images has to understand.
   */
  alt?: string;
  size?: 'sm' | 'md' | 'lg';
} & BoxProps) {
  const iconSize = size === 'lg' ? 56 : size === 'sm' ? 24 : 36;
  const tile = iconSize * 1.9;
  const informative = Boolean(alt);

  return (
    <Box
      aria-hidden={informative ? undefined : true}
      sx={[
        {
          position: 'relative',
          display: 'grid',
          placeItems: 'center',
          overflow: 'hidden',
          borderRadius: 2,
          color: accentColor,
          backgroundColor: `color-mix(in srgb, ${accentColor} 10%, transparent)`,
          backgroundImage: `radial-gradient(120% 90% at 20% 0%, color-mix(in srgb, ${accentColor} 26%, transparent) 0%, transparent 60%),
                            radial-gradient(90% 80% at 90% 100%, color-mix(in srgb, ${accentColor} 18%, transparent) 0%, transparent 55%)`,
          '&::after': {
            // A faint dotted field, echoing the reference's decorative grid.
            content: '""',
            position: 'absolute',
            inset: 0,
            backgroundImage: `radial-gradient(currentColor 1px, transparent 1px)`,
            backgroundSize: '14px 14px',
            opacity: 0.1,
          },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      {image ? (
        <Box
          component="img"
          src={image}
          alt={alt ?? ''}
          loading="lazy"
          decoding="async"
          sx={{
            position: 'relative',
            zIndex: 1,
            maxWidth: '72%',
            maxHeight: '72%',
            objectFit: 'contain',
            // A picture can be any aspect ratio; contain keeps it undistorted
            // and the wash behind it fills whatever is left.
            filter: 'drop-shadow(0 6px 16px rgba(0,0,0,0.12))',
          }}
        />
      ) : (
        <Box
          sx={{
            position: 'relative',
            zIndex: 1,
            display: 'grid',
            placeItems: 'center',
            width: tile,
            height: tile,
            borderRadius: size === 'sm' ? 1.5 : 2.5,
            bgcolor: brand ? '#FFFFFF' : 'background.paper',
            // Keeps a white tile from dissolving into a pale wash in light mode.
            border: brand ? '1px solid rgba(145, 158, 171, 0.18)' : 'none',
            boxShadow: (t) => t.customShadows.z8,
          }}
        >
          {brand ? (
            <Box
              component="img"
              src={brand.src}
              // Decorative by default: the product name always sits beside the
              // art, so naming the logo would make a screen reader say it
              // twice, and the whole tile is aria-hidden for the same reason.
              // On the product page `alt` is passed and this becomes the
              // page's primary image.
              alt={alt ?? ''}
              width={tile}
              height={tile}
              loading="lazy"
              decoding="async"
              sx={{
                // Clear space: the glyph never fills more than 56% of the
                // tile, which keeps a margin wider than the marks' own
                // published minimums on every side.
                width: '56%',
                height: '56%',
                objectFit: 'contain',
              }}
            />
          ) : (
            <Iconify icon={icon} size={iconSize} label={informative ? alt : undefined} />
          )}
        </Box>
      )}
    </Box>
  );
}
