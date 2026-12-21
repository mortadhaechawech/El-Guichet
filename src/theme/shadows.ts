import { GREY_CH } from './palette';

const KEYS = [
  'z1', 'z4', 'z8', 'z12', 'z16', 'z20', 'z24',
  'card', 'dropdown', 'dialog',
  'primary', 'secondary', 'info', 'success', 'warning', 'error',
] as const;

export type CustomShadowKey = (typeof KEYS)[number];
export type CustomShadows = Record<CustomShadowKey, string>;

/**
 * The shadow values themselves (DESIGN-SYSTEM.md §4). In light mode they are
 * tinted with the grey-500 channel; in dark mode they fall back to black, which
 * is what the reference does.
 */
function values(mode: 'light' | 'dark'): CustomShadows {
  const ch = mode === 'light' ? GREY_CH : '0 0 0';
  const s = (a: number) => `rgba(${ch} / ${a})`;
  const tint = (c: string) => `0 8px 16px 0 rgba(${c} / 0.24)`;
  return {
    z1: `0 1px 2px 0 ${s(0.16)}`,
    z4: `0 4px 8px 0 ${s(0.16)}`,
    z8: `0 8px 16px 0 ${s(0.16)}`,
    z12: `0 12px 24px -4px ${s(0.16)}`,
    z16: `0 16px 32px -4px ${s(0.16)}`,
    z20: `0 20px 40px -4px ${s(0.16)}`,
    z24: `0 24px 48px 0 ${s(0.16)}`,
    card: `0 0 2px 0 ${s(0.2)}, 0 12px 24px -4px ${s(0.12)}`,
    dropdown: `0 0 2px 0 ${s(0.24)}, -20px 20px 40px -4px ${s(0.24)}`,
    dialog: '-40px 40px 80px -8px rgba(0 0 0 / 0.24)',
    primary: tint('250 84 28'),
    secondary: tint('142 51 255'),
    info: tint('0 184 217'),
    success: tint('34 197 94'),
    warning: tint('255 171 0'),
    error: tint('255 86 48'),
  };
}

const varName = (k: CustomShadowKey) => `--eg-shadow-${k}`;

/**
 * `theme.customShadows.card` resolves to `var(--eg-shadow-card)`, so a single
 * `data-color-scheme` flip on <html> re-tints every shadow with no re-render.
 */
export const customShadows: CustomShadows = Object.fromEntries(
  KEYS.map((k) => [k, `var(${varName(k)})`]),
) as CustomShadows;

/** Emitted into CssBaseline so the variables exist for both schemes. */
export function shadowVars(mode: 'light' | 'dark'): Record<string, string> {
  const v = values(mode);
  return Object.fromEntries(KEYS.map((k) => [varName(k), v[k]]));
}
