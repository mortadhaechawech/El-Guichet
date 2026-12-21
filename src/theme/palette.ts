/**
 * Color tokens extracted from the ZoneUI reference (see
 * design-reference/DESIGN-SYSTEM.md §1) and re-expressed as plain data.
 */

/** `#FA541C` -> `250 84 28`, for `rgba(var(--channel) / 0.16)` surfaces. */
export function channel(hex: string): string {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

type Ramp = { lighter: string; light: string; main: string; dark: string; darker: string };

const withChannels = <T extends Ramp>(r: T, contrastText: string) => ({
  ...r,
  contrastText,
  lighterChannel: channel(r.lighter),
  lightChannel: channel(r.light),
  mainChannel: channel(r.main),
  darkChannel: channel(r.dark),
  darkerChannel: channel(r.darker),
  contrastTextChannel: channel(contrastText),
});

export const grey = {
  50: '#FCFDFD',
  100: '#F9FAFB',
  200: '#F4F6F8',
  300: '#DFE3E8',
  400: '#C4CDD5',
  500: '#919EAB',
  600: '#637381',
  700: '#454F5B',
  800: '#1C252E',
  900: '#141A21',
} as const;

/** The grey-500 channel drives every translucent surface in the system. */
export const GREY_CH = channel(grey[500]);

export const primary = withChannels(
  { lighter: '#FEE9D1', light: '#FDAB76', main: '#FA541C', dark: '#B3200E', darker: '#770508' },
  '#FFFFFF',
);
export const secondary = withChannels(
  { lighter: '#EFD6FF', light: '#C684FF', main: '#8E33FF', dark: '#5119B7', darker: '#27097A' },
  '#FFFFFF',
);
export const info = withChannels(
  { lighter: '#CAFDF5', light: '#61F3F3', main: '#00B8D9', dark: '#006C9C', darker: '#003768' },
  '#FFFFFF',
);
export const success = withChannels(
  { lighter: '#D3FCD2', light: '#77ED8B', main: '#22C55E', dark: '#118D57', darker: '#065E49' },
  '#FFFFFF',
);
export const warning = withChannels(
  { lighter: '#FFF5CC', light: '#FFD666', main: '#FFAB00', dark: '#B76E00', darker: '#7A4100' },
  grey[800],
);
export const error = withChannels(
  { lighter: '#FFE9D5', light: '#FFAC82', main: '#FF5630', dark: '#B71D18', darker: '#7A0916' },
  '#FFFFFF',
);

const common = { black: '#000000', white: '#FFFFFF' };

const action = {
  hover: `rgba(${GREY_CH} / 0.08)`,
  selected: `rgba(${GREY_CH} / 0.16)`,
  focus: `rgba(${GREY_CH} / 0.24)`,
  disabled: `rgba(${GREY_CH} / 0.8)`,
  disabledBackground: `rgba(${GREY_CH} / 0.24)`,
  hoverOpacity: 0.08,
  disabledOpacity: 0.48,
};

const base = { primary, secondary, info, success, warning, error, grey, common, divider: `rgba(${GREY_CH} / 0.2)` };

export const lightPalette = {
  ...base,
  mode: 'light' as const,
  text: { primary: grey[800], secondary: grey[600], disabled: grey[500] },
  background: { paper: '#FFFFFF', default: '#FFFFFF', neutral: grey[200] },
  action: { ...action, active: grey[600] },
};

export const darkPalette = {
  ...base,
  mode: 'dark' as const,
  text: { primary: '#FFFFFF', secondary: grey[500], disabled: grey[600] },
  background: { paper: grey[800], default: grey[900], neutral: '#28323D' },
  action: { ...action, active: grey[500] },
};
