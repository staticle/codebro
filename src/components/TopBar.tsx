/** The shared top bar: brand, section navigation and the notification bell. */
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import CodeIcon from '@mui/icons-material/Code';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import StickyNote2OutlinedIcon from '@mui/icons-material/StickyNote2Outlined';
import { Box, Button, Typography } from '@mui/material';
import { useNavigate } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { PROBLEMSET_PATH } from '../paths';
import { colors } from '../theme';
import NotificationBell from './NotificationBell';

/** The top-level sections, each with its own URL. */
export type AppSection = 'home' | 'learn' | 'notes' | 'bookmarks';

const SECTIONS: { id: AppSection; label: string; href: string; icon: typeof CodeIcon }[] = [
  { id: 'home', label: 'Problems', href: PROBLEMSET_PATH, icon: CodeIcon },
  { id: 'learn', label: 'Learning', href: '/learn', icon: SchoolOutlinedIcon },
  { id: 'notes', label: 'Notes', href: '/notes', icon: StickyNote2OutlinedIcon },
  { id: 'bookmarks', label: 'Bookmarks', href: '/bookmarks', icon: BookmarkBorderIcon },
];

export default function TopBar({ active, right }: { active: AppSection; right?: ReactNode }) {
  const navigate = useNavigate();
  return (
    <Box
      component="header"
      sx={{
        height: 48,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        px: 2,
        backgroundColor: colors.panel,
        borderBottom: `1px solid ${colors.border}`,
      }}
    >
      <CodeIcon sx={{ color: colors.orange, fontSize: 25 }} />
      <Typography sx={{ fontSize: 15, fontWeight: 700, mr: 1 }}>codebro</Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        {SECTIONS.map(({ id, label, href, icon: Icon }) => {
          const selected = active === id;
          return (
            <Button
              key={id}
              size="small"
              aria-label={label}
              onClick={() => void navigate({ href })}
              startIcon={<Icon sx={{ fontSize: '16px !important' }} />}
              sx={{
                height: 30,
                px: 1.25,
                borderRadius: 1,
                fontSize: 12.5,
                fontWeight: 600,
                color: selected ? colors.bg : colors.textSecondary,
                backgroundColor: selected ? colors.strong : 'transparent',
                '& .MuiButton-startIcon': { mr: { xs: 0, sm: 1 } },
                '&:hover': {
                  color: selected ? colors.bg : colors.text,
                  backgroundColor: selected ? colors.strong : colors.hover,
                },
              }}
            >
              <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                {label}
              </Box>
            </Button>
          );
        })}
      </Box>
      <Box sx={{ flex: 1 }} />
      {right}
      <NotificationBell />
    </Box>
  );
}
