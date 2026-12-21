import Box, { type BoxProps } from '@mui/material/Box';
import { Iconify } from './Iconify';

/**
 * The "photo" slot of a product card, generated rather than sourced.
 *
 * Each product carries an `accentColor`, from which this builds a soft radial
 * wash and a tinted icon tile. No brand logo and no stock photography is used:
 * product names stay plain text with a neutral icon.
 */
export function ProductArt({
  icon,
  accentColor,
  image,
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
  alt?: string;
  size?: 'sm' | 'md' | 'lg';
} & BoxProps) {
  const iconSize = size === 'lg' ? 56 : size === 'sm' ? 24 : 36;
  return (
    <Box
      aria-hidden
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
            width: iconSize * 1.9,
            height: iconSize * 1.9,
            borderRadius: size === 'sm' ? 1.5 : 2.5,
            bgcolor: 'background.paper',
            boxShadow: (t) => t.customShadows.z8,
          }}
        >
          <Iconify icon={icon} size={iconSize} />
        </Box>
      )}
    </Box>
  );
}
