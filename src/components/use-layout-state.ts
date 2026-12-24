import { useMediaQuery } from '@mui/material';
import { useCallback, useState } from 'react';
import { theme } from '../theme';
import type { TestCase } from '../types';
import type { MobileTab } from './MobileWorkspace';

/**
 * Local workspace-shell state: the open drawer/dock, the per-problem
 * test-case overrides and the mobile tab. Kept together so the shell only
 * wires the results into the layout. The editor's cursor readout lives in the
 * store so a caret move re-renders only the footer.
 */
export function useLayoutState(
  toggleDebug: (open?: boolean) => void,
  openProblem: (id: number) => void,
) {
  const [listOpen, setListOpen] = useState(false);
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
    caseOverrides,
    mobileTab,
    isMobile,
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
