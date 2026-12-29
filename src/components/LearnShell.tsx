/** Shared chrome for the /learning section pages. */
import { Box } from '@mui/material';
import type { ReactNode } from 'react';
import AppFooter from './AppFooter';
import TopBar from './TopBar';

export type LearnTab = 'today' | 'codelingo' | 'lessons' | 'dsa';

/** The shared hub chrome: top bar with the section tabs. */
export function LearnShell({ tab, children }: { tab: LearnTab; children: ReactNode }) {
  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <TopBar active="learn" />
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: tab === 'today' || tab === 'codelingo' ? 'auto' : 'hidden',
        }}
      >
        {children}
        {tab === 'today' && <AppFooter />}
      </Box>
    </Box>
  );
}
