import { BottomNavigation, BottomNavigationAction, Box } from '@mui/material';
import { useEffect, useState, type ElementType, type ReactNode } from 'react';
import { colors } from '../theme';

export type MobileTab = 'problem' | 'code' | 'tests';

/** One pane of the mobile workspace: a bottom-nav tab and the content it shows. */
export interface MobilePane<T extends string = string> {
  id: T;
  label: string;
  Icon: ElementType;
  content: ReactNode;
}

export interface MobileWorkspaceProps<T extends string> {
  tab: T;
  onTabChange(tab: T): void;
  panes: readonly MobilePane<T>[];
}

const ROOT_SX = {
  height: '100%',
  minHeight: 0,
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: colors.bg,
} as const;

const NAV_SX = {
  flexShrink: 0,
  height: 'calc(56px + env(safe-area-inset-bottom))',
  pb: 'env(safe-area-inset-bottom)',
  backgroundColor: colors.panel,
  borderTop: `1px solid ${colors.border}`,
  '& .MuiBottomNavigationAction-root': {
    minWidth: 0,
    maxWidth: 'none',
    gap: 0.25,
    color: colors.textMuted,
  },
  '& .MuiBottomNavigationAction-root.Mui-selected': { color: colors.accent },
  '& .MuiBottomNavigationAction-label': { fontSize: 10.5 },
  '& .MuiSvgIcon-root': { fontSize: 21 },
} as const;

/**
 * Keeps a pane mounted once it has been visited so editor, language server and
 * test state survive a tab switch; hidden panes are invisible and out of the
 * tab order but keep their layout, so CodeMirror never has to re-measure.
 * A pane that was never opened is not mounted at all: the first visit should
 * not pay for the editor and test panel it has not shown yet.
 */
function Pane({ active, children }: { active: boolean; children: ReactNode }) {
  const [mounted, setMounted] = useState(active);
  useEffect(() => {
    if (active) setMounted(true);
  }, [active]);
  return (
    <Box
      aria-hidden={!active}
      sx={{
        gridArea: '1 / 1',
        minWidth: 0,
        minHeight: 0,
        overflow: 'hidden',
        visibility: active ? 'visible' : 'hidden',
      }}
    >
      {mounted ? children : null}
    </Box>
  );
}

/** One pane visible at a time behind a bottom tab bar; the tab set is the caller's. */
function MobileWorkspace<T extends string>({ tab, onTabChange, panes }: MobileWorkspaceProps<T>) {
  return (
    <Box sx={ROOT_SX}>
      <Box sx={{ flex: 1, minHeight: 0, display: 'grid' }}>
        {panes.map(({ id, content }) => (
          <Pane key={id} active={tab === id}>
            {content}
          </Pane>
        ))}
      </Box>
      <BottomNavigation
        showLabels
        value={tab}
        onChange={(_, value: T) => onTabChange(value)}
        sx={NAV_SX}
      >
        {panes.map(({ id, label, Icon }) => (
          <BottomNavigationAction key={id} value={id} label={label} icon={<Icon />} />
        ))}
      </BottomNavigation>
    </Box>
  );
}

export default MobileWorkspace;