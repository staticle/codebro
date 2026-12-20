import { Box, Typography } from '@mui/material';
import { useOpenProblem, useOpenProblemset } from '../navigation';
import { colors } from '../theme';
import Header from './Header';
import ProblemListDrawer from './ProblemListDrawer';
import { useLayoutState } from './use-layout-state';
import { useWorkspaceState } from './use-workspace-state';

const CODE_SX = {
  fontFamily: '"JetBrains Mono", "Fira Code", "SF Mono", Menlo, Consolas, monospace',
  fontSize: '0.92em',
  backgroundColor: colors.codeInline,
  px: 0.5,
  py: 0.1,
  borderRadius: '4px',
} as const;

const noop = () => {};

/** The shell with no problem loaded: the app ships without a problem set. */
export default function EmptyWorkspace() {
  const { language, solved, toggleDebug } = useWorkspaceState();
  const openProblem = useOpenProblem();
  const openProblemset = useOpenProblemset();
  const layout = useLayoutState(toggleDebug, openProblem);

  return (
    <>
      <Header
        onHome={openProblemset}
        language={language}
        running={false}
        debugOpen={false}
        onRun={noop}
        onSubmit={noop}
        onToggleProblemList={layout.toggleProblemList}
        onPrev={noop}
        onNext={noop}
        onShuffle={noop}
        onToggleDebug={noop}
      />
      <Box sx={{ flex: 1, minHeight: 0, display: 'grid', placeItems: 'center', px: 3 }}>
        <Box sx={{ maxWidth: 480, textAlign: 'center' }}>
          <Typography sx={{ fontSize: 17, fontWeight: 600, color: colors.text }}>
            No problems yet
          </Typography>
          <Typography sx={{ mt: 1, fontSize: 13, lineHeight: 1.6, color: colors.textSecondary }}>
            Add problem JSON under <Box component="code" sx={CODE_SX}>problems/</Box> and run{' '}
            <Box component="code" sx={CODE_SX}>npm run ingest:problems -- problems/</Box>.
          </Typography>
        </Box>
      </Box>
      <ProblemListDrawer
        open={layout.listOpen}
        problems={[]}
        activeId={0}
        solved={solved}
        onSelect={noop}
        onClose={layout.closeList}
      />
    </>
  );
}
