import { createTheme } from '@mui/material/styles';

/**
 * Material 1 palette in two modes, after the Google Code-in archive: a
 * light-blue primary toolbar over a grey canvas with white elevated cards,
 * and a dark variant with the same structure and brighter accents.
 *
 * Components read `colors`, whose values are CSS variables, so switching
 * `data-theme` on <html> re-skins every surface without re-rendering styles.
 * MUI's own palette needs real hex, so `makeTheme(mode)` builds it from the
 * resolved palettes below.
 */
export type ThemeMode = 'light' | 'dark';

export const fontFamily = '"Roboto", "Helvetica Neue", Arial, sans-serif';

/** The resolved palettes: real values, one per mode. */
export const lightPalette = {
  bg: '#f1f3f4',
  panel: '#ffffff',
  panelAlt: '#f8f9fa',
  editor: '#ffffff',
  border: 'rgba(0, 0, 0, 0.12)',
  borderSubtle: 'rgba(0, 0, 0, 0.08)',
  text: 'rgba(0, 0, 0, 0.87)',
  textSecondary: 'rgba(0, 0, 0, 0.6)',
  textMuted: 'rgba(0, 0, 0, 0.54)',
  heading: '#202124',
  accent: '#0277bd',
  green: '#188038',
  easy: '#188038',
  medium: '#b06000',
  hard: '#d93025',
  blue: '#1a73e8',
  purple: '#7b1fa2',
  pink: '#c2185b',
  indigo: '#3f51b5',
  sky: '#0277bd',
  coral: '#d84315',
  lime: '#33691e',
  hover: 'rgba(0, 0, 0, 0.04)',
  selected: 'rgba(0, 0, 0, 0.08)',
  codeInline: 'rgba(0, 0, 0, 0.06)',
  onAccent: '#ffffff',
  strong: '#0277bd',
  selection: '#d2e3fc',
  locked: 'rgba(255, 196, 0, 0.14)',
  greenDark: '#137333',
  blueDark: '#1558b0',
  redDark: '#b3261e',
  goldDark: '#a05a00',
  greenTint: 'rgba(24, 128, 56, 0.1)',
  blueTint: 'rgba(26, 115, 232, 0.1)',
  redTint: 'rgba(217, 48, 37, 0.1)',
  popBg: '#f8f9fa',
  popBorder: '#dadce0',
  popText: '#3c4043',
  popShadow: '0 2px 8px rgba(0, 0, 0, 0.16)',
  cardShadow:
    '0 1px 3px 0 rgba(0, 0, 0, 0.2), 0 1px 1px 0 rgba(0, 0, 0, 0.14), 0 2px 1px -1px rgba(0, 0, 0, 0.12)',
  // Syntax tokens (VS Code Light+).
  tokVariable: '#001080',
  tokFunction: '#795e26',
  tokType: '#267f99',
  tokKeyword: '#0000ff',
  tokConstant: '#0070c1',
  tokString: '#a31515',
  tokNumber: '#098658',
  tokComment: '#008000',
  tokOperator: '#3c4043',
  tokPunctuation: '#3c4043',
  tokMeta: '#af00db',
  tokEscape: '#795e26',
  tokInvalid: '#d93025',
  tokTag: '#800000',
  tokAttribute: '#e50000',
} as const;

export const darkPalette = {
  bg: '#202124',
  panel: '#292a2e',
  panelAlt: '#303136',
  editor: '#25262a',
  border: 'rgba(255, 255, 255, 0.14)',
  borderSubtle: 'rgba(255, 255, 255, 0.08)',
  text: 'rgba(255, 255, 255, 0.87)',
  textSecondary: 'rgba(255, 255, 255, 0.6)',
  textMuted: 'rgba(255, 255, 255, 0.5)',
  heading: '#e8eaed',
  accent: '#8ab4f8',
  green: '#81c995',
  easy: '#81c995',
  medium: '#fdd663',
  hard: '#f28b82',
  blue: '#8ab4f8',
  purple: '#d7aefb',
  pink: '#f48fb1',
  indigo: '#9fa8da',
  sky: '#81d4fa',
  coral: '#ff8a65',
  lime: '#aed581',
  hover: 'rgba(255, 255, 255, 0.06)',
  selected: 'rgba(255, 255, 255, 0.1)',
  codeInline: 'rgba(255, 255, 255, 0.08)',
  onAccent: '#202124',
  strong: '#8ab4f8',
  selection: 'rgba(138, 180, 248, 0.24)',
  locked: 'rgba(255, 214, 64, 0.1)',
  greenDark: '#4f9e6d',
  blueDark: '#5f8bc7',
  redDark: '#c25f57',
  goldDark: '#c9a227',
  greenTint: 'rgba(129, 201, 149, 0.14)',
  blueTint: 'rgba(138, 180, 248, 0.14)',
  redTint: 'rgba(242, 139, 130, 0.14)',
  popBg: '#2d2e31',
  popBorder: '#5f6368',
  popText: '#e8eaed',
  popShadow: '0 2px 8px rgba(0, 0, 0, 0.5)',
  cardShadow:
    '0 1px 3px 0 rgba(0, 0, 0, 0.5), 0 1px 2px 0 rgba(0, 0, 0, 0.4), 0 2px 1px -1px rgba(0, 0, 0, 0.3)',
  // Syntax tokens (VS Code Dark+).
  tokVariable: '#9cdcfe',
  tokFunction: '#dcdcaa',
  tokType: '#4ec9b0',
  tokKeyword: '#569cd6',
  tokConstant: '#569cd6',
  tokString: '#ce9178',
  tokNumber: '#b5cea8',
  tokComment: '#6a9955',
  tokOperator: '#d4d4d4',
  tokPunctuation: '#d4d4d4',
  tokMeta: '#c586c0',
  tokEscape: '#d7ba7d',
  tokInvalid: '#f44747',
  tokTag: '#569cd6',
  tokAttribute: '#9cdcfe',
} as const;

export type Palette = Record<keyof typeof lightPalette, string>;

const kebab = (key: string) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/**
 * The component-facing surface map. Every value is a CSS variable resolved
 * from `data-theme`, so one set of styles serves both modes.
 */
export const colors: Record<keyof Palette, string> = Object.fromEntries(
  Object.keys(lightPalette).map((key) => [key, `var(--cb-${kebab(key)})`]),
) as Record<keyof Palette, string>;

/** The card elevation as a variable: z1 in light, deeper in dark. */
export const cardShadow = 'var(--cb-card-shadow)';

/** One mode's variable sheet as a CSS-declaration object for CssBaseline. */
function varsObject(p: Palette): Record<string, string> {
  return Object.fromEntries(Object.entries(p).map(([key, value]) => [`--cb-${kebab(key)}`, value]));
}

const radii = {
  small: 4,
  control: 8,
  card: 12,
  pill: 999,
  circle: '50%',
} as const;

/** Builds the MUI theme for one mode from the resolved palette. */
export function makeTheme(mode: ThemeMode) {
  const p = mode === 'light' ? lightPalette : darkPalette;
  return createTheme({
    palette: {
      mode,
      background: { default: p.bg, paper: p.panel },
      primary: {
        main: p.accent,
        dark: mode === 'light' ? '#01579b' : '#669df6',
        light: mode === 'light' ? '#4f9dd4' : '#aecbfa',
        contrastText: p.onAccent,
      },
      secondary: { main: p.blue },
      success: { main: p.green },
      warning: { main: p.medium },
      error: { main: p.hard },
      info: { main: p.blue },
      text: { primary: p.text, secondary: p.textSecondary },
      divider: p.border,
      action: { hover: p.hover, selected: p.selected, disabled: p.textMuted },
    },
    typography: {
      fontFamily,
      fontSize: 13,
      button: { textTransform: 'uppercase', fontWeight: 500, letterSpacing: '0.01em' },
    },
    shape: { borderRadius: radii.control },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          // The variable sheet for both modes; `data-theme` on <html> picks one.
          ':root': varsObject(lightPalette),
          '[data-theme="dark"]': varsObject(darkPalette),
          body: {
            backgroundColor: p.bg,
            color: p.text,
            overflow: 'hidden',
          },
          '::-webkit-scrollbar': { width: 10, height: 10 },
          '::-webkit-scrollbar-thumb': {
            background: mode === 'light' ? 'rgba(0, 0, 0, 0.26)' : 'rgba(255, 255, 255, 0.26)',
            borderRadius: radii.pill,
          },
          '::-webkit-scrollbar-track': { background: 'transparent' },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            fontWeight: 500,
            letterSpacing: '0.01em',
            minWidth: 0,
            boxShadow: 'none',
            borderRadius: radii.pill,
          },
          contained: { boxShadow: '0 2px 5px 0 rgba(0, 0, 0, 0.26)' },
          sizeSmall: { fontSize: 12.5 },
        },
      },
      MuiIconButton: { styleOverrides: { root: { borderRadius: radii.circle } } },
      MuiToggleButton: { styleOverrides: { root: { borderRadius: radii.control } } },
      MuiTab: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            minHeight: 48,
            fontSize: 14,
            fontWeight: 500,
            letterSpacing: '0.01em',
          },
        },
      },
      MuiTabs: {
        styleOverrides: { indicator: { backgroundColor: p.accent, height: 2 } },
      },
      MuiPaper: {
        styleOverrides: { rounded: { borderRadius: radii.card } },
      },
      MuiCard: {
        styleOverrides: {
          root: { borderRadius: radii.card, boxShadow: p.cardShadow, backgroundImage: 'none' },
        },
      },
      MuiChip: { styleOverrides: { root: { fontWeight: 500, borderRadius: radii.pill } } },
      MuiOutlinedInput: { styleOverrides: { root: { borderRadius: radii.control } } },
      MuiAutocomplete: { styleOverrides: { paper: { borderRadius: radii.control } } },
      MuiMenu: { styleOverrides: { paper: { borderRadius: radii.control } } },
      MuiPopover: { styleOverrides: { paper: { borderRadius: radii.card } } },
      MuiDialog: { styleOverrides: { paper: { borderRadius: radii.card } } },
      MuiLinearProgress: {
        styleOverrides: { root: { borderRadius: radii.pill }, bar: { borderRadius: radii.pill } },
      },
      MuiTooltip: {
        defaultProps: { arrow: true },
        styleOverrides: {
          tooltip: {
            backgroundColor: mode === 'light' ? '#424242' : '#e8eaed',
            fontSize: 11.5,
            color: mode === 'light' ? '#ffffff' : '#202124',
            borderRadius: radii.small,
          },
          arrow: { color: mode === 'light' ? '#424242' : '#e8eaed' },
        },
      },
    },
  });
}

/** The default theme; the app swaps it when the mode toggles. */
export const theme = makeTheme('light');