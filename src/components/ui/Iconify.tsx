import Box from '@mui/material/Box';
import { PATHS } from './Icon';
import type { SxProps, Theme } from '@mui/material/styles';

/**
 * A small inline icon set.
 *
 * Inline paths rather than an icon font or a sprite URL: nothing extra to
 * download, nothing to flash in, and the CSP needs no new source. Every icon is
 * drawn on a 24×24 grid with `currentColor`, so it inherits text color.
 */
/*
 * facebook, instagram and tiktok are the official marks, taken verbatim from
 * the simple-icons package (the icon data is CC0) and pinned here rather than
 * hotlinked. They are drawn on the same 24x24 grid as the rest. They stand
 * for links to elGuichet's own pages on those platforms, which is what each
 * platform's brand rules allow; they are never used to dress up a product.
 */

export type IconName = keyof typeof PATHS | string;

/** Every icon name, for the admin's icon picker. */
export const ICON_NAMES = Object.keys(PATHS);

export function Iconify({
  icon,
  size = 24,
  sx,
  label,
}: {
  icon: IconName;
  size?: number;
  sx?: SxProps<Theme>;
  /**
   * Makes the icon an image with this accessible name, instead of decoration.
   *
   * Icons are decorative almost everywhere here — they sit beside text that
   * already says the same thing — so the default stays `aria-hidden`. Pass a
   * label only where the icon is the content.
   */
  label?: string;
}) {
  const d = PATHS[icon] ?? PATHS.tag;
  return (
    <Box
      component="svg"
      viewBox="0 0 24 24"
      // Every icon is drawn as a single `d`; even-odd turns the inner
      // sub-paths into holes, which is how the rings and cut-outs are made.
      fillRule="evenodd"
      width={size}
      height={size}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      focusable="false"
      sx={[{ flexShrink: 0, display: 'inline-block' }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      <path fill="currentColor" d={d} />
    </Box>
  );
}

export const hasIcon = (name: string) => name in PATHS;
