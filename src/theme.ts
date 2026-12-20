import { createTheme } from '@mui/material/styles';

/** Dark, LeetCode-inspired palette. */
export const fontFamily =
  '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

/**
 * The one palette every surface, control and accent draws from.
 *
 * Contrast is checked against the three dark surfaces (bg, panel, panelAlt) for
 * WCAG 2.2 AA: text colors clear 4.5:1 on the darkest surface they sit on, and
 * every accent used as a fill clears 4.5:1 with `onAccent` on top of it.
 */
export const colors = {
  bg: '#1a1a1a',
  panel: '#262626',
  panelAlt: '#2b2b2b',
  editor: '#1e1e1e',
  border: '#3a3a3a',
  borderSubtle: '#333333',
  text: '#eff1f6',
  textSecondary: '#a3a6ad',
  /** 4.6:1 on panelAlt - the muted hints and labels still meet AA. */
  textMuted: '#90939b',
  orange: '#ffa116',
  green: '#2cbb5d',
  easy: '#00b8a3',
  medium: '#ffc01e',
  /** 4.8:1 on panelAlt (the old #ff375f was 4.0). */
  hard: '#ff5c78',
  /** 5.9:1 on panelAlt and 4.9:1 on its own 12% tint (the old #3b82f6 was 3.9). */
  blue: '#6ba3fa',
  purple: '#c084fc',
  pink: '#f472b6',
  indigo: '#9188ff',
  sky: '#7dd3fc',
  coral: '#ff8a65',
  lime: '#8bd649',
  hover: '#333333',
  selected: '#3a3a3a',
  codeInline: '#3a3a3a',
  /** Text on a bright accent fill (green, blue, gold, red...). */
  onAccent: '#1a1a1a',
  /** The active pill/section fill; dark text sits on it. */
  strong: '#ffffff',
};

/**
 * The app's radius scale. Controls (buttons, tabs, inputs) share one radius,
 * surfaces (cards, popovers, dialogs) a larger one, and chips/progress are
 * fully round - so no component invents its own corner.
 */
const radii = {
  small: 4,
  control: 8,
  card: 16,
  pill: 999,
  circle: '50%',
} as const;

export const theme = createTheme({
  palette: {
    mode: 'dark',
    background: { default: colors.bg, paper: colors.panel },
    primary: { main: colors.orange },
    secondary: { main: colors.blue },
    success: { main: colors.green },
    warning: { main: colors.medium },
    error: { main: colors.hard },
    info: { main: colors.blue },
    text: { primary: colors.text, secondary: colors.textSecondary },
    divider: colors.border,
    action: {
      hover: colors.hover,
      selected: colors.selected,
      disabled: colors.textMuted,
    },
  },
  typography: {
    fontFamily,
    fontSize: 13,
  },
  shape: { borderRadius: radii.control },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: colors.bg,
          color: colors.text,
          overflow: 'hidden',
        },
        '::-webkit-scrollbar': { width: 10, height: 10 },
        '::-webkit-scrollbar-thumb': {
          background: '#4a4a4a',
          borderRadius: radii.pill,
        },
        '::-webkit-scrollbar-track': { background: 'transparent' },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          minWidth: 0,
          boxShadow: 'none',
          borderRadius: radii.control,
        },
        sizeSmall: { fontSize: 12.5 },
      },
    },
    MuiIconButton: {
      styleOverrides: { root: { borderRadius: radii.control } },
    },
    MuiToggleButton: {
      styleOverrides: { root: { borderRadius: radii.control } },
    },
    MuiTab: {
      styleOverrides: {
        root: { textTransform: 'none', minHeight: 38, fontSize: 13, borderRadius: radii.control },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: { backgroundColor: colors.orange, borderRadius: radii.pill },
      },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 600, borderRadius: radii.pill } },
    },
    MuiOutlinedInput: {
      styleOverrides: { root: { borderRadius: radii.control } },
    },
    MuiAutocomplete: {
      styleOverrides: { paper: { borderRadius: radii.control } },
    },
    MuiMenu: {
      styleOverrides: { paper: { borderRadius: radii.control } },
    },
    MuiPopover: {
      styleOverrides: { paper: { borderRadius: radii.card } },
    },
    MuiDialog: {
      styleOverrides: { paper: { borderRadius: radii.card } },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { borderRadius: radii.pill },
        bar: { borderRadius: radii.pill },
      },
    },
    MuiTooltip: {
      defaultProps: { arrow: true },
      styleOverrides: {
        tooltip: {
          backgroundColor: '#3a3a3a',
          fontSize: 11.5,
          color: colors.text,
          borderRadius: radii.small,
        },
        arrow: { color: '#3a3a3a' },
      },
    },
  },
});
