import type { CSSProperties } from 'react';
import { Icon } from './Icon';
import styles from './ProductArt.module.css';

/**
 * The "photo" slot of a product card.
 *
 * Plain HTML: it draws a tinted frame and an `<img>`, and it is the most
 * repeated component on the shop page, so building it out of MUI meant every
 * card in the grid was hydrated for a picture nobody can click.
 *
 * Two ways to fill it:
 *
 *  1. `image` — a picture uploaded in /admin. Always wins, so the owner can
 *     put a photo of their own on a product without touching the code.
 *  2. the generated illustration — a wash in the category's colour, the
 *     category's icon, and the product's name written underneath.
 *
 * The generated picture is a square produced by `npm run art`: a retail card
 * for the products delivered as a code, a brand panel for the rest, with the
 * brand's logo where one is published and the product's name set large where
 * it is not. Each one fills its frame edge to edge, the way a digital-goods
 * shop shows a product, and is written at 800x800 with a 400x400 copy beside
 * it for phones. The wash and icon below are what a product with no picture
 * at all falls back to.
 */
export function ProductArt({
  icon,
  accentColor,
  image,
  name,
  alt,
  fit = 'cover',
  priority = false,
  size = 'md',
  className,
  style,
}: {
  icon: string;
  accentColor: string;
  image?: string;
  name?: string;
  alt?: string;
  fit?: 'cover' | 'contain';
  priority?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  /** The frame's own box: callers set `aspectRatio`, or a fixed size. */
  style?: CSSProperties;
}) {
  const iconSize = size === 'lg' ? 48 : size === 'sm' ? 24 : 32;
  const tile = iconSize * 1.9;
  const informative = Boolean(alt);
  const showName = Boolean(name) && size !== 'sm' && !image;

  return (
    <div
      aria-hidden={informative ? undefined : true}
      className={[styles.frame, className].filter(Boolean).join(' ')}
      style={{
        color: accentColor,
        backgroundColor: `color-mix(in srgb, ${accentColor} 10%, transparent)`,
        backgroundImage: `radial-gradient(120% 90% at 20% 0%, color-mix(in srgb, ${accentColor} 26%, transparent) 0%, transparent 60%),
                          radial-gradient(90% 80% at 90% 100%, color-mix(in srgb, ${accentColor} 18%, transparent) 0%, transparent 55%)`,
        ...style,
      }}
    >
      {image ? (
        <img
          src={image}
          /* Only the generated art has a half-size copy; a picture uploaded
             in /admin is served exactly as it was given. */
          {...(image.startsWith('/art/')
            ? {
                srcSet: `${image.replace(/\.webp$/, '-400.webp')} 400w, ${image} 800w`,
                sizes: size === 'lg' ? '(max-width: 900px) 92vw, 620px' : '(max-width: 600px) 45vw, 320px',
              }
            : null)}
          alt={alt ?? ''}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          decoding="async"
          className={styles.img}
          style={{ objectFit: fit }}
        />
      ) : (
        <div className={styles.stack} style={{ gap: showName ? (size === 'lg' ? 14 : 10) : 0 }}>
          <span
            className={styles.tile}
            style={{ width: tile, height: tile, borderRadius: size === 'sm' ? 12 : 20 }}
          >
            <Icon icon={icon} size={iconSize} label={informative && !showName ? alt : undefined} />
          </span>
          {showName ? (
            /* Not a heading: the card and the page both carry the real one
               just outside this tile. This is the picture's own caption. */
            <span className={size === 'lg' ? `${styles.name} ${styles.nameLg}` : styles.name}>{name}</span>
          ) : null}
        </div>
      )}
    </div>
  );
}
