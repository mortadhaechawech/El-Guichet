import Box, { type BoxProps } from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Iconify } from './Iconify';

/**
 * The "photo" slot of a product card.
 *
 * Two ways to fill it:
 *
 *  1. `image` — a picture uploaded in /admin. Always wins, so the owner can
 *     put a photo of their own on a product without touching the code.
 *  2. the generated illustration — a wash in the category's colour, the
 *     category's icon, and the product's name written underneath.
 *
 * It used to show each service's own logo, vendored from simple-icons. That
 * is gone: no mark belonging to another company is reproduced here, whatever
 * its licence. The name in text is what tells a customer which product this
 * is, and it works for every product rather than the quarter of them whose
 * logo happened to be freely licensed.
 */
export function ProductArt({
  icon,
  accentColor,
  image,
  name,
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
  /**
   * The product's name, written on the art.
   *
   * Left out, the tile is the icon alone — which is what a guide card and the
   * admin's small thumbnails want. Omitted at `sm` too, where there is no room
   * for text that anyone could read.
   */
  name?: string;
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
  const iconSize = size === 'lg' ? 48 : size === 'sm' ? 24 : 32;
  const tile = iconSize * 1.9;
  const informative = Boolean(alt);
  const showName = Boolean(name) && size !== 'sm' && !image;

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
            // Absolute, not a percentage max-height on a static image: the
            // tile gets its height from aspect-ratio, so a percentage height
            // does not resolve there and the picture spilled past the tile and
            // was cropped. Against a positioned parent it resolves.
            position: 'absolute',
            inset: 0,
            margin: 'auto',
            zIndex: 1,
            width: '76%',
            height: '92%',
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
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: showName ? (size === 'lg' ? 1.75 : 1.25) : 0,
            px: 2,
            maxWidth: '100%',
          }}
        >
          <Box
            sx={{
              display: 'grid',
              placeItems: 'center',
              width: tile,
              height: tile,
              borderRadius: size === 'sm' ? 1.5 : 2.5,
              bgcolor: 'background.paper',
              boxShadow: (t) => t.customShadows.z8,
              flexShrink: 0,
            }}
          >
            <Iconify icon={icon} size={iconSize} label={informative && !showName ? alt : undefined} />
          </Box>
          {showName ? (
            <Typography
              // Not a heading: the card and the page both carry the real one
              // just outside this tile. This is the picture's own caption.
              component="span"
              sx={{
                // Deliberately quieter than the card's own title (h6, 17-18px,
                // weight 600): smaller, lighter and in the secondary colour, so
                // the tile labels the picture without competing with the
                // heading two lines below it.
                color: 'text.secondary',
                fontWeight: 600,
                lineHeight: 1.3,
                textAlign: 'center',
                fontSize: size === 'lg' ? { xs: 15, sm: 17 } : { xs: 12, sm: 12.5 },
                // Two lines at most: a long name wraps once and then clips,
                // rather than pushing the icon out of a fixed-ratio tile.
                display: '-webkit-box',
                WebkitBoxOrient: 'vertical',
                WebkitLineClamp: 2,
                overflow: 'hidden',
                textWrap: 'balance',
              }}
            >
              {name}
            </Typography>
          ) : null}
        </Box>
      )}
    </Box>
  );
}
