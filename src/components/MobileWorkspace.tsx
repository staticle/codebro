import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CodeIcon from '@mui/icons-material/Code';
import { BottomNavigation, BottomNavigationAction, Box } from '@mui/material';
import { memo, useEffect, useState, type ElementType, type ReactNode } from 'react';
import { colors } from '../theme';

export type MobileTab = 'problem' | 'code' | 'tests';

const TABS = [
  { id: 'problem', label: 'Problem', Icon: ArticleOutlinedIcon },
  { id: 'code', label: 'Code', Icon: CodeIcon },
  { id: 'tests', label: 'Tests', Icon: CheckCircleOutlineIcon },
] as const satisfies readonly { id: MobileTab; label: string; Icon: ElementType }[];

interface MobileWorkspaceProps {
  tab: MobileTab;
  onTabChange(tab: MobileTab): void;
  problem: ReactNode;
  code: ReactNode;
  tests: ReactNode;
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
  '& .MuiBottomNavigationAction-root.Mui-selected': { color: colors.orange },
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

function MobileWorkspace(props: MobileWorkspaceProps) {
  return (
    <Box sx={ROOT_SX}>
      <Box sx={{ flex: 1, minHeight: 0, display: 'grid' }}>
        <Pane active={props.tab === 'problem'}>{props.problem}</Pane>
        <Pane active={props.tab === 'code'}>{props.code}</Pane>
        <Pane active={props.tab === 'tests'}>{props.tests}</Pane>
      </Box>
      <BottomNavigation
        showLabels
        value={props.tab}
        onChange={(_, value: MobileTab) => props.onTabChange(value)}
        sx={NAV_SX}
      >
        {TABS.map(({ id, label, Icon }) => (
          <BottomNavigationAction key={id} value={id} label={label} icon={<Icon />} />
        ))}
      </BottomNavigation>
    </Box>
  );
}

export default memo(MobileWorkspace);
