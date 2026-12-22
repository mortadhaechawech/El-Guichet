import type { Components, Theme } from '@mui/material/styles';
import { GREY_CH } from './palette';
import { shadowVars } from './shadows';

const SEMANTIC = ['primary', 'secondary', 'info', 'success', 'warning', 'error'] as const;

/**
 * Component overrides that give MUI the ZoneUI silhouette
 * (DESIGN-SYSTEM.md §5). Everything is expressed through theme tokens so both
 * color schemes and both text directions follow automatically.
 */
export function buildComponents(): Components<Theme> {
  return {
    MuiCssBaseline: {
      styleOverrides: {
        // Shadow tokens live as CSS variables so the dark scheme simply
        // redefines them; nothing re-renders when the mode flips.
        // `--eg-accent` is the brand colour at a contrast that passes AA for
        // small text: primary.main is only 3.3:1 on white, so eyebrows and
        // other 12px accent text use the dark step here and the light step in
        // the dark scheme.
        ':root': { ...shadowVars('light'), '--eg-accent': 'var(--mui-palette-primary-dark)' },
        '[data-color-scheme="dark"]': { ...shadowVars('dark'), '--eg-accent': 'var(--mui-palette-primary-light)' },
        html: { scrollBehavior: 'smooth', WebkitFontSmoothing: 'antialiased' },
        '@media (prefers-reduced-motion: reduce)': {
          html: { scrollBehavior: 'auto' },
          '*, *::before, *::after': {
            animationDuration: '0.01ms !important',
            animationIterationCount: '1 !important',
            transitionDuration: '0.01ms !important',
          },
        },
        body: { minHeight: '100%' },
        img: { maxWidth: '100%', verticalAlign: 'middle' },
        // Visible focus ring everywhere, for keyboard users only (WCAG 2.4.7).
        ':focus-visible': { outline: '2px solid var(--mui-palette-primary-main)', outlineOffset: 2 },
      },
    },

    MuiTypography: {
      defaultProps: {
        // MUI maps both subtitles to <h6>, which puts a card label into the
        // document outline and breaks heading order. Pages that want a heading
        // pass `component` explicitly.
        variantMapping: { subtitle1: 'p', subtitle2: 'p' },
      },
    },

    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 8,
          transition: theme.transitions.create(['background-color', 'box-shadow', 'border-color', 'color'], {
            duration: 250,
          }),
        }),
        // A text button is body-sized text on the page background, so it needs
        // the same contrast-safe step as links; primary.main is 3.3:1 on white.
        textPrimary: { color: 'var(--eg-accent)' },
        sizeSmall: { height: 30, paddingInline: 12 },
        sizeMedium: { height: 36, paddingInline: 16 },
        sizeLarge: { height: 48, paddingInline: 20, fontSize: '0.9375rem' },
        // The demo's signature near-black CTA.
        containedInherit: ({ theme }) => ({
          color: theme.palette.common.white,
          backgroundColor: theme.palette.grey[800],
          '&:hover': { backgroundColor: theme.palette.grey[700] },
          ...theme.applyStyles('dark', {
            color: theme.palette.grey[800],
            backgroundColor: theme.palette.common.white,
            '&:hover': { backgroundColor: theme.palette.grey[300] },
          }),
        }),
        outlinedInherit: ({ theme }) => ({
          border: `1px solid rgba(${GREY_CH} / 0.32)`,
          '&:hover': { borderColor: 'currentColor', backgroundColor: theme.palette.action.hover },
        }),
        ...Object.fromEntries(
          SEMANTIC.map((c) => [
            `contained${c[0].toUpperCase()}${c.slice(1)}`,
            ({ theme }: { theme: Theme }) => ({ boxShadow: theme.customShadows[c] }),
          ]),
        ),
      },
    },

    MuiCard: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 16,
          position: 'relative',
          zIndex: 0,
          boxShadow: theme.customShadows.card,
          backgroundImage: 'none',
        }),
      },
    },
    MuiCardHeader: { defaultProps: { titleTypographyProps: { variant: 'h6' }, subheaderTypographyProps: { variant: 'body2' } } },
    MuiPaper: { defaultProps: { elevation: 0 }, styleOverrides: { root: { backgroundImage: 'none' } } },

    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 8, fontWeight: 600 },
        sizeSmall: { height: 24, fontSize: '0.75rem' },
        label: { paddingInline: 8 },
        // "Soft" variant: the tinted badge used for stock and promo labels.
        filled: ({ theme, ownerState }) => {
          const c = ownerState.color;
          if (!c || c === 'default') {
            return { backgroundColor: `rgba(${GREY_CH} / 0.16)`, color: theme.palette.text.primary };
          }
          return {
            backgroundColor: `rgba(var(--mui-palette-${c}-mainChannel) / 0.16)`,
            // `darker`, not `dark`: on the 16% tint the dark step only reaches
            // 3.6:1 for success and warning, and these labels are 12px.
            color: theme.palette[c].darker,
            ...theme.applyStyles('dark', { color: theme.palette[c].light }),
          };
        },
      },
    },

    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 8,
          '& .MuiOutlinedInput-notchedOutline': { borderColor: `rgba(${GREY_CH} / 0.2)` },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: theme.palette.text.primary },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderWidth: 2, borderColor: theme.palette.primary.main },
        }),
      },
    },
    MuiInputLabel: { styleOverrides: { root: ({ theme }) => ({ color: theme.palette.text.secondary }) } },
    MuiFormHelperText: { styleOverrides: { root: { marginInline: 0 } } },

    MuiTabs: {
      styleOverrides: {
        root: { minHeight: 44 },
        indicator: ({ theme }) => ({ height: 3, borderRadius: 3, backgroundColor: theme.palette.text.primary }),
        flexContainer: { gap: 24 },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: ({ theme }) => ({
          minWidth: 'auto',
          minHeight: 44,
          padding: 0,
          fontWeight: 600,
          opacity: 1,
          color: theme.palette.text.secondary,
          '&.Mui-selected': { color: theme.palette.text.primary, fontWeight: 700 },
        }),
      },
    },

    MuiAccordion: {
      defaultProps: { disableGutters: true, elevation: 0, square: true },
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundColor: 'transparent',
          borderBottom: `1px solid ${theme.palette.divider}`,
          '&::before': { display: 'none' },
          '&:last-of-type': { borderBottom: 'none' },
        }),
      },
    },
    MuiAccordionSummary: {
      styleOverrides: {
        root: { paddingInline: 0, minHeight: 64 },
        content: ({ theme }) => ({ margin: theme.spacing(2, 0), fontWeight: 600 }),
        expandIconWrapper: { transition: 'transform .2s' },
      },
    },
    MuiAccordionDetails: { styleOverrides: { root: ({ theme }) => ({ paddingInline: 0, paddingBottom: theme.spacing(3), color: theme.palette.text.secondary }) } },

    MuiLink: {
      defaultProps: { underline: 'hover' },
      styleOverrides: {
        // primary.main is 3.3:1 on white, which fails AA for body text, and a
        // link is body text almost everywhere. `--eg-accent` is the same hue
        // at the contrast-safe step, already flipped per colour scheme.
        root: ({ ownerState }: { ownerState: { color?: string } }) =>
          ownerState.color === 'inherit' ? {} : { color: 'var(--eg-accent)' },
      },
    },
    MuiContainer: { defaultProps: { maxWidth: 'lg' } },
    MuiAppBar: { defaultProps: { color: 'transparent', elevation: 0 } },
    MuiDivider: { styleOverrides: { root: ({ theme }) => ({ borderColor: theme.palette.divider }) } },
    MuiMenu: { styleOverrides: { paper: ({ theme }) => ({ borderRadius: 12, boxShadow: theme.customShadows.dropdown }) } },
    MuiTooltip: { styleOverrides: { tooltip: ({ theme }) => ({ borderRadius: 8, backgroundColor: theme.palette.grey[800], fontSize: '0.75rem' }) } },
    MuiAlert: { styleOverrides: { root: { borderRadius: 12 } } },
    MuiSelect: { defaultProps: { MenuProps: { slotProps: { paper: { sx: { borderRadius: 2 } } } } } },
  };
}
