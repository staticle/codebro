/**
 * Shared CodeLingo chrome: the accent palette drawn from the app theme, the
 * inline owl mascot, the path's press/bounce motion and the lesson-complete
 * confetti.
 *
 * CodeLingo is playful, not a separate brand: its accents are the same tokens
 * as the rest of codebro, and every filled button puts `onAccent` (near-black)
 * on the bright fill so it stays readable (white was under 2.5:1 on the old
 * Duolingo greens and golds).
 */
import { Box, keyframes, type SxProps, type Theme } from '@mui/material';
import { colors } from '../theme';

/** CodeLingo's accents, all from the app palette (mode-aware variables). */
export const CODELINGO = {
  green: colors.green,
  greenDark: colors.greenDark,
  greenTint: colors.greenTint,
  blue: colors.blue,
  blueDark: colors.blueDark,
  blueTint: colors.blueTint,
  red: colors.hard,
  redDark: colors.redDark,
  redTint: colors.redTint,
  gold: colors.medium,
  goldDark: colors.goldDark,
  purple: colors.purple,
  locked: colors.border,
  lockedDark: colors.panelAlt,
} as const;

/**
 * The curriculum stores a bright accent per unit; map each one onto the app
 * palette so the path and the banners use the same colors as every other page.
 */
const TRACK_ACCENTS: Record<string, string> = {
  '#58cc02': colors.green,
  '#00cd9c': colors.easy,
  '#1cb0f6': colors.blue,
  '#2b70c9': colors.indigo,
  '#7c5cff': colors.purple,
  '#8ecae6': colors.sky,
  '#ce82ff': colors.purple,
  '#ff4b4b': colors.hard,
  '#ff6d4d': colors.coral,
  '#ff86d0': colors.pink,
  '#ff9600': colors.accent,
  '#ffc800': colors.medium,
};

/** A track/unit accent from the curriculum, normalized to the app palette. */
export function trackAccent(color: string): string {
  return TRACK_ACCENTS[color.toLowerCase()] ?? color;
}

/** The bouncing "Start" bubble above the current lesson. */
export const bounce = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
`;

/** Duolingo's 3D button: a solid color with a darker shadow that presses down. */
export function threeD(color: string, shadow: string): SxProps<Theme> {
  return {
    backgroundColor: color,
    color: colors.onAccent,
    boxShadow: `0 4px 0 ${shadow}`,
    transition: 'transform 80ms ease, box-shadow 80ms ease, filter 120ms ease',
    '&:hover': { backgroundColor: color, filter: 'brightness(1.06)' },
    '&:active': { transform: 'translateY(3px)', boxShadow: `0 1px 0 ${shadow}` },
    '&.Mui-disabled': {
      backgroundColor: CODELINGO.locked,
      color: colors.textMuted,
      boxShadow: `0 4px 0 ${CODELINGO.lockedDark}`,
    },
  };
}

/** The generated mascot render when present; the inline SVG stays the fallback. */
const MASCOT_SRC = Object.values(
  import.meta.glob('../assets/mascot.*', { eager: true, import: 'default' }),
)[0] as string | undefined;

export function CodeLingoMascot({ size = 56 }: { size?: number }) {
  if (MASCOT_SRC) {
    return (
      <Box
        component="img"
        src={MASCOT_SRC}
        alt=""
        aria-hidden
        width={size}
        height={size}
        sx={{ flexShrink: 0, display: 'block' }}
      />
    );
  }
  return (
    <Box
      component="svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-hidden
      sx={{ flexShrink: 0, display: 'block' }}
    >
      {/* SVG presentation attributes cannot carry var(), so fills ride on style. */}
      <ellipse cx="32" cy="46" rx="21" ry="16" style={{ fill: CODELINGO.blue }} />
      <circle cx="32" cy="27" r="19" style={{ fill: CODELINGO.blue }} />
      <path d="M13 30 L4 40 L15 42 Z" style={{ fill: CODELINGO.blueDark }} />
      <path d="M51 30 L60 40 L49 42 Z" style={{ fill: CODELINGO.blueDark }} />
      {/* Eyes stay fixed: white sclera and near-black pupils read on both blues. */}
      <circle cx="24" cy="25" r="8" style={{ fill: '#ffffff' }} />
      <circle cx="40" cy="25" r="8" style={{ fill: '#ffffff' }} />
      <circle cx="25" cy="26" r="3.6" style={{ fill: '#202124' }} />
      <circle cx="39" cy="26" r="3.6" style={{ fill: '#202124' }} />
      <path d="M32 31 L38 36 L32 41 L26 36 Z" style={{ fill: CODELINGO.gold }} />
      <path
        d="M26 45 Q32 50 38 45"
        style={{ stroke: CODELINGO.blueDark }}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
    </Box>
  );
}

const PIECES = 70;
const CONFETTI_COLORS = [
  CODELINGO.green,
  CODELINGO.blue,
  CODELINGO.gold,
  CODELINGO.red,
  CODELINGO.purple,
];

const fall = keyframes`
  0% { transform: translateY(-10vh) rotate(0deg); opacity: 1; }
  100% { transform: translateY(105vh) rotate(720deg); opacity: 0.9; }
`;

/** A one-shot confetti shower for the lesson-complete screen. */
export function Confetti() {
  return (
    <Box
      aria-hidden
      sx={{
        position: 'fixed',
        inset: 0,
        zIndex: 1400,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      {Array.from({ length: PIECES }, (_, index) => {
        const left = (index * 37) % 100;
        const delay = ((index * 13) % 10) / 10;
        const duration = 2.4 + ((index * 7) % 20) / 10;
        const width = 6 + (index % 3) * 3;
        return (
          <Box
            key={index}
            sx={{
              position: 'absolute',
              top: 0,
              left: `${left}%`,
              width,
              height: width * 1.6,
              borderRadius: '1px',
              backgroundColor: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
              animation: `${fall} ${duration}s ${delay}s ease-in forwards`,
            }}
          />
        );
      })}
    </Box>
  );
}
