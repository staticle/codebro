/**
 * The shared top bar, in the Google Code-in archive's two-toolbar pattern: a
 * dark-blue primary toolbar with the brand and the page's own actions, then a
 * white secondary toolbar with the section tabs and, when a page has
 * sub-navigation, its own tab row below.
 */
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness6Icon from '@mui/icons-material/Brightness6';
import CodeIcon from '@mui/icons-material/Code';
import { Box, Button, IconButton, Typography } from '@mui/material';
import { useNavigate } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { PROBLEMSET_PATH } from '../paths';
import { useThemeStore } from '../state/theme-store';
import { colors } from '../theme';
import NotificationBell from './NotificationBell';

/** The top-level sections, each with its own URL. */
export type AppSection = 'home' | 'learn' | 'notes' | 'bookmarks';

const SECTIONS: { id: AppSection; label: string; href: string }[] = [
  { id: 'home', label: 'Problems', href: PROBLEMSET_PATH },
  { id: 'learn', label: 'Learning', href: '/learning' },
  { id: 'notes', label: 'Notes', href: '/notes' },
  { id: 'bookmarks', label: 'Bookmarks', href: '/bookmarks' },
];

/** The archive's primary toolbar color. */
export const TOOLBAR_BLUE = '#01579b';

/** Switches the app between the light and dark palettes. */
export function ThemeModeToggle() {
  const mode = useThemeStore((state) => state.mode);
  const toggle = useThemeStore((state) => state.toggle);
  const dark = mode === 'dark';
  return (
    <IconButton
      onClick={toggle}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      size="small"
      sx={{ mx: 0.25 }}
    >
      {dark ? <Brightness6Icon /> : <Brightness4Icon />}
    </IconButton>
  );
}

export default function TopBar({
  active,
  right,
  tabs,
}: {
  active: AppSection;
  right?: ReactNode;
  /** Sub-navigation rendered on the secondary toolbar, after the section tabs. */
  tabs?: ReactNode;
}) {
  const navigate = useNavigate();
  return (
    // Sticky so the band and the tabs stay reachable on pages whose body
    // scrolls inside the shell.
    <Box component="header" sx={{ position: 'sticky', top: 0, zIndex: 1100, flexShrink: 0 }}>
      <Box
        sx={{
          height: 56,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          px: { xs: 1.5, sm: 3 },
          backgroundColor: TOOLBAR_BLUE,
          color: '#ffffff',
        }}
      >
        <CodeIcon sx={{ fontSize: 27 }} />
        <Typography sx={{ fontSize: 21, fontWeight: 400, letterSpacing: '0.2px' }}>
          codebro
        </Typography>
        <Box sx={{ flex: 1 }} />
        {right}
        {/* The bell and mode toggle draw from the light palette; on the blue band they turn white. */}
        <Box
          sx={{
            display: 'flex',
            '& .MuiIconButton-root': {
              color: 'rgba(255, 255, 255, 0.85)',
              '&:hover': { color: '#ffffff', backgroundColor: 'rgba(255, 255, 255, 0.12)' },
            },
          }}
        >
          <ThemeModeToggle />
          <NotificationBell />
        </Box>
      </Box>
      <Box
        sx={{
          minHeight: 48,
          display: 'flex',
          // Page sub-navigation gets its own row below the section tabs.
          flexDirection: tabs ? 'column' : 'row',
          alignItems: tabs ? 'stretch' : 'center',
          px: { xs: 1, sm: 2.5 },
          backgroundColor: colors.panel,
          borderBottom: `1px solid ${colors.border}`,
        }}
      >
        <Box component="nav" sx={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
          {SECTIONS.map(({ id, label, href }) => {
            const selected = active === id;
            return (
              <Button
                key={id}
                aria-label={label}
                onClick={() => void navigate({ href })}
                sx={{
                  height: 47,
                  minWidth: 0,
                  px: { xs: 1, sm: 1.5 },
                  borderRadius: 0,
                  fontSize: 15,
                  fontWeight: 500,
                  letterSpacing: '0.01em',
                  textTransform: 'none',
                  color: selected ? colors.accent : colors.textSecondary,
                  borderBottom: `2px solid ${selected ? colors.accent : 'transparent'}`,
                  '&:hover': { backgroundColor: colors.hover, color: selected ? colors.accent : colors.text },
                }}
              >
                {label}
              </Button>
            );
          })}
        </Box>
        {tabs && <Box sx={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center' }}>{tabs}</Box>}
      </Box>
    </Box>
  );
}
