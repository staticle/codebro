/**
 * The rounded pill style shared by the problem and learning filter rows:
 * one source for both, so the two rows cannot drift apart.
 */
import { colors } from '../theme';

export function pillSx(active: boolean) {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 0.75,
    height: 36,
    px: 2,
    flexShrink: 0,
    border: 0,
    borderRadius: '999px',
    cursor: 'pointer',
    fontFamily: 'inherit',
    fontSize: 13,
    fontWeight: 600,
    whiteSpace: 'nowrap',
    color: active ? colors.bg : colors.textSecondary,
    backgroundColor: active ? colors.strong : colors.panelAlt,
    transition: 'background-color 120ms',
    '&:hover': {
      color: active ? colors.bg : colors.text,
      backgroundColor: active ? colors.strong : colors.hover,
    },
  } as const;
}