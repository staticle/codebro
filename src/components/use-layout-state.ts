import { useMediaQuery } from '@mui/material';
import { useCallback, useState } from 'react';
import { theme } from '../theme';
import type { TestCase } from '../types';
import type { MobileTab } from './MobileWorkspace';

/**
 * Local workspace-shell state: the open drawer/dock, the cursor readout, the
 * per-problem test-case overrides and the mobile tab. Kept together so the
 * shell only wires the results into the layout.
 */
export function useLayoutState(
  toggleDebug: (open?: boolean) => void,
  openProblem: (id: number) => void,
) {
  const [listOpen, setListOpen] = useState(false);
  const [cursor, setCursor] = useState({ line: 1, col: 1 });
  const [caseOverrides, setCaseOverrides] = useState<Record<number, TestCase[]>>({});
  const [mobileTab, setMobileTab] = useState<MobileTab>('problem');
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const toggleProblemList = useCallback(() => setListOpen((open) => !open), []);
  const closeList = useCallback(() => setListOpen(false), []);
  const selectFromList = useCallback(
    (id: number) => {
      openProblem(id);
      setListOpen(false);
    },
    [openProblem],
  );
  const toggleDebugDock = useCallback(() => toggleDebug(), [toggleDebug]);
  const setDebugOpen = useCallback((open: boolean) => toggleDebug(open), [toggleDebug]);
  const closeDebug = useCallback(() => toggleDebug(false), [toggleDebug]);

  return {
    listOpen,
    cursor,
    caseOverrides,
    mobileTab,
    isMobile,
    setCursor,
    setCaseOverrides,
    setMobileTab,
    toggleProblemList,
    closeList,
    selectFromList,
    toggleDebugDock,
    setDebugOpen,
    closeDebug,
  };
}
