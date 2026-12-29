// The editor's code font: only the editor chunks need it, so its @font-face
// rules stay out of the home page's stylesheet.
import '@fontsource/cascadia-code/400.css';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import CloudDoneOutlinedIcon from '@mui/icons-material/CloudDoneOutlined';
import CodeIcon from '@mui/icons-material/Code';
import FormatAlignLeftIcon from '@mui/icons-material/FormatAlignLeft';
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import FullscreenExitIcon from '@mui/icons-material/FullscreenExit';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import OpenInFullIcon from '@mui/icons-material/OpenInFull';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import SettingsIcon from '@mui/icons-material/Settings';
import {
  Box,
  Chip,
  CircularProgress,
  IconButton,
  MenuItem,
  Select,
  Tooltip,
  Typography,
} from '@mui/material';
import { indentRange } from '@codemirror/language';
import { Compartment, EditorState, Transaction, type Extension } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEventHandler,
  type MutableRefObject,
  type ReactNode,
  type RefObject,
} from 'react';
import { shallow } from 'zustand/shallow';
import {
  breakpointGutter,
  executionLine,
  setBreakpointLines,
  setExecutionLineAt,
} from '../codemirror/breakpoints';
import { createEditor } from '../codemirror/editor';
import { debugLock, setDebugLocked } from '../codemirror/debug-lock';
import { editorSettingsExtension } from '../codemirror/editor-settings';
import {
  driverLock,
  lockLayoutField,
  setLockLayout,
  userTextOf,
  type LockLayout,
  type LockedRange,
} from '../codemirror/driver-lock';
import { applyLanguageExtensions, languageExtensions, usesAnchoredFoldGutter } from '../codemirror/languages';
import { clearServerDiagnostics, lspExtension, syntaxLinting } from '../codemirror/lsp';
import { signatureLocks } from '../codemirror/signature-lock';
import { driverSpecFor } from '../engine/driver';
import { debugsCodeAlone, editorDocument, type DriverSections } from '../engine/driver-source';
import type { LanguageClient } from '../engine/lsp/client';
import { releaseWorkerServers, WORKER_SERVERS } from '../engine/lsp/worker';
import { LANGUAGES } from '../languages';
import { useEditorSettings } from '../state/editor-settings';
import { useAppStore } from '../state/store';
import { colors } from '../theme';
import type { LanguageId, Problem } from '../types';
import { EditorSettingsDialog } from './EditorSettingsDialog';
import { useDriverPreview } from './use-driver-preview';
import { storedCodeFor } from './use-workspace-state';

interface CodePanelProps {
  language: LanguageId;
  problem: Problem;
  running: boolean;
  onChange(code: string): void;
  onLanguageChange(language: LanguageId): void;
  onReset(): void;
}

/** Connection state of the language server, shown in the footer. */
type LspStatus = 'idle' | 'connecting' | 'ready' | 'error';

const MONO = '"JetBrains Mono", "Fira Code", "SF Mono", Menlo, Consolas, monospace';
const EMPTY_LINES: readonly number[] = [];
const EMPTY_BREAKPOINT_ERRORS: Record<number, string> = {};

/** One editor document: the program and the spans that stay read-only. */
interface EditorLayout {
  doc: string;
  layout: LockLayout;
}

/**
 * Composes the editor document and the spans that stay read-only: the imports
 * and driver at the top, then the solution whose class name and entry-point
 * signature are locked as well. The starter's writable section inside the
 * entry-point body stays editable.
 */
function editorLayout(
  language: LanguageId,
  problem: Problem,
  code: string,
  sections: DriverSections | null,
): EditorLayout {
  const { doc, userFrom, userTo } = editorDocument(sections, code, language);
  const ranges: LockedRange[] = [];
  // The separator lines belong to the generated header too, so the whole block
  // above the solution is read-only.
  if (userFrom > 0) ranges.push({ from: 0, to: userFrom, kind: 'driver' });
  // PHP and Racket keep their generated harness below the solution; it is
  // read-only just like the driver above it.
  if (userTo < doc.length) ranges.push({ from: userTo, to: doc.length, kind: 'driver' });
  for (const span of signatureLocks(language, code, driverSpecFor(problem))) {
    ranges.push({ from: userFrom + span.from, to: userFrom + span.to, kind: 'signature' });
  }
  return { doc, layout: { userFrom, userTo, ranges } };
}

/**
 * Offset of the blank line inside the starter's writable section: the line
 * after `write code below`, where typing starts. Zero when the buffer predates
 * the marked section, so the cursor is left where it was.
 */
function writableOffset(code: string): number {
  const marker = code.indexOf('write code below');
  if (marker < 0) return 0;
  const lineEnd = code.indexOf('\n', marker);
  return lineEnd < 0 ? 0 : lineEnd + 1;
}

/**
 * Re-indents a user buffer with the language's own indentation rules. It runs
 * on a throwaway state so the locked signature and generated code are not
 * involved: the result replaces the whole buffer through the normal external
 * change path. The grammar loads on demand, so this is async.
 */
async function formatUserCode(language: LanguageId, code: string): Promise<string> {
  const state = EditorState.create({ doc: code, extensions: await languageExtensions(language) });
  const changes = indentRange(state, 0, code.length);
  return changes.empty ? code : changes.apply(state.doc).toString();
}

/**
 * The editor line showing a line of the debug program.
 *
 * The debugger runs the editor document itself, so breakpoints, the execution
 * line and the language server all speak in editor coordinates and no mapping
 * is needed.
 */
function editorLineOf(state: EditorState, line: number): number | null {
  return line >= 1 && line <= state.doc.lines ? line : null;
}

/** Marks the stored breakpoints at their editor lines. */
function showBreakpoints(
  view: EditorView,
  lines: readonly number[],
  errors: Record<number, string>,
): void {
  const mapped = lines.flatMap((line) => {
    const editorLine = editorLineOf(view.state, line);
    return editorLine === null ? [] : [{ line: editorLine, message: errors[line] }];
  });
  setBreakpointLines(view, mapped);
}

/** The breakpoints for a language; the empty list is shared to stay stable. */
function breakpointsFor(
  breakpoints: Record<string, number[]>,
  language: LanguageId,
): readonly number[] {
  return breakpoints[language] ?? EMPTY_LINES;
}

/** Rejection reasons for a language, sharing one empty object for stability. */
function breakpointErrorsFor(
  errors: Record<string, Record<number, string>>,
  language: LanguageId,
): Record<number, string> {
  return errors[language] ?? EMPTY_BREAKPOINT_ERRORS;
}

/** Sends the buffer to the server when one is connected. */
function notifyChange(
  client: LanguageClient | null,
  code: string,
  editable?: { from: number; to: number },
): void {
  client?.didChange(code, editable);
}

/**
 * Replaces only the generated prefix/suffix, keeping the user's text, cursor
 * and undo history. Used when the driver arrives or changes under a buffer the
 * user has already typed into.
 */
function syncGeneratedText(
  view: EditorView,
  next: EditorLayout,
  layout: LockLayout,
  breakpoints: readonly number[],
  breakpointErrors: Record<number, string>,
): void {
  const current = view.state.doc.toString();
  const changes: { from: number; to: number; insert: string }[] = [];
  const prefix = current.slice(0, layout.userFrom);
  const nextPrefix = next.doc.slice(0, next.layout.userFrom);
  if (prefix !== nextPrefix) {
    changes.push({ from: 0, to: layout.userFrom, insert: nextPrefix });
  }
  const suffix = current.slice(layout.userTo);
  const nextSuffix = next.doc.slice(next.layout.userTo);
  if (suffix !== nextSuffix) {
    changes.push({ from: layout.userTo, to: current.length, insert: nextSuffix });
  }
  if (!changes.length) return;
  view.dispatch({
    changes,
    annotations: [setLockLayout.of(next.layout), Transaction.addToHistory.of(false)],
  });
  // The driver arrived above the solution: follow the cursor when it sits in
  // the writable section, so that section stays on screen instead of the
  // driver's top. A buffer without the marked section opens at its own first
  // line.
  if (layout.userFrom === 0 && next.layout.userFrom > 0) {
    const head = view.state.selection.main.head;
    const anchor = head >= next.layout.userFrom ? head : next.layout.userFrom;
    view.dispatch({ effects: EditorView.scrollIntoView(anchor, { y: 'center' }) });
  }
  // The prefix may have gained or lost lines, so the dots move with it.
  showBreakpoints(view, breakpoints, breakpointErrors);
}

/**
 * Replaces the whole buffer (problem, language, reset, history) and puts the
 * cursor back in the writable section when the starter has one.
 */
function replaceDocument(
  view: EditorView,
  next: EditorLayout,
  code: string,
  breakpoints: readonly number[],
  breakpointErrors: Record<number, string>,
): void {
  const anchor = next.layout.userFrom + writableOffset(code);
  view.dispatch({
    changes: { from: 0, to: view.state.doc.length, insert: next.doc },
    annotations: setLockLayout.of(next.layout),
    selection: { anchor },
    effects: EditorView.scrollIntoView(anchor, { y: 'center' }),
  });
  showBreakpoints(view, breakpoints, breakpointErrors);
}

const ROOT_SX = {
  height: '100%',
  minWidth: 0,
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: colors.editor,
  overflow: 'hidden',
} as const;

const SELECT_SX = {
  flexShrink: 0,
  height: 28,
  minWidth: { xs: 96, sm: 128 },
  fontSize: 12.5,
  color: colors.text,
  backgroundColor: colors.panelAlt,
  '& .MuiSelect-select': { py: 0.5, px: 1.25, display: 'flex', alignItems: 'center' },
  '& .MuiOutlinedInput-notchedOutline': { borderColor: colors.border },
  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: colors.textMuted },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: colors.accent, borderWidth: 1 },
  '& .MuiSelect-icon': { color: colors.textSecondary, fontSize: 18, right: 6 },
} as const;

const LANGUAGE_MENU_PAPER_SX = {
  mt: 0.5,
  width: { xs: 'calc(100vw - 32px)', sm: 280 },
  maxHeight: 340,
  backgroundColor: colors.panelAlt,
  border: `1px solid ${colors.border}`,
  '& .MuiMenu-list': {
    display: 'grid',
    gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)' },
    gap: 0.25,
    p: 0.75,
  },
} as const;

const LANGUAGE_ITEM_SX = {
  minHeight: 30,
  justifyContent: 'center',
  fontSize: 12.5,
  color: colors.textSecondary,
  '&:hover': { backgroundColor: colors.hover, color: colors.text },
  '&.Mui-selected': { backgroundColor: 'rgba(2, 119, 189, 0.08)', color: colors.accent },
  '&.Mui-selected:hover': { backgroundColor: 'rgba(2, 119, 189, 0.16)' },
} as const;

/** The debugger's view of the store for one language: markers, pauses and toggles. */
function useDebugState(language: LanguageId) {
  const { breakpoints, breakpointErrors, debugActive } = useAppStore(
    (state) => ({
      breakpoints: breakpointsFor(state.breakpoints, language),
      breakpointErrors: breakpointErrorsFor(state.breakpointErrors, language),
      debugActive: state.debugActive,
    }),
    shallow,
  );
  const toggleBreakpoint = useAppStore((state) => state.toggleBreakpoint);
  const pausedLine = useAppStore((state) => state.pausedLine);
  return { breakpoints, breakpointErrors, debugActive, toggleBreakpoint, pausedLine };
}

/**
 * Editor settings wiring: the gear opens the dialog and every persisted
 * preference reconfigures the compartment the editor seeded from.
 */
function useEditorSettingsSync(
  editorRef: RefObject<EditorView | null>,
  settingsCompartment: Compartment,
): { openSettings(): void; dialog: ReactNode } {
  const settings = useEditorSettings();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    editorRef.current?.dispatch({
      effects: settingsCompartment.reconfigure(editorSettingsExtension(settings)),
    });
  }, [settings, settingsCompartment, editorRef]);
  return {
    openSettings: () => setOpen(true),
    dialog: <EditorSettingsDialog open={open} onClose={() => setOpen(false)} />,
  };
}

function ToolButton({
  title,
  onClick,
  active = false,
  children,
}: {
  title: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  active?: boolean;
  children: ReactNode;
}) {
  return (
    <Tooltip title={title}>
      <IconButton
        size="small"
        onClick={onClick}
        aria-label={title}
        sx={{
          width: 26,
          height: 26,
          color: active ? colors.accent : colors.textSecondary,
          '& svg': { fontSize: 16 },
          '&:hover': { color: colors.text, backgroundColor: colors.hover },
        }}
      >
        {children}
      </IconButton>
    </Tooltip>
  );
}

function useCodeEditor(
  hostRef: RefObject<HTMLDivElement | null>,
  language: LanguageId,
  problem: Problem,
  code: string,
  gen: number,
  onChange: (
    code: string,
    source: 'user' | 'external',
    doc: string,
    editable?: { from: number; to: number },
  ) => void,
  onCursorChange: (pos: { line: number; col: number }) => void,
  breakpoints: readonly number[],
  breakpointErrors: Record<number, string>,
  onToggleBreakpoint: (line: number) => void,
  pausedLine: number | null,
  debugActive: boolean,
  extraExtensions: Extension[],
): RefObject<EditorView | null> {
  const editorRef = useRef<EditorView | null>(null);
  const syncingRef = useRef(false);
  const callbacksRef = useRef({
    onChange,
    onCursorChange,
    onToggleBreakpoint,
    breakpoints,
    breakpointErrors,
  });
  const codeRef = useRef(code);
  const appliedGenRef = useRef(gen);
  const sections = useDriverPreview(language, problem, code);
  const sectionsRef = useRef(sections);
  callbacksRef.current = {
    onChange,
    onCursorChange,
    onToggleBreakpoint,
    breakpoints,
    breakpointErrors,
  };
  codeRef.current = code;
  sectionsRef.current = sections;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    // The grammar chunk loads on demand: the editor paints at once and the
    // language's parser and support land through the compartment when they
    // arrive, so an unused language is never in this chunk.
    const languageCompartment = new Compartment();
    const initial = editorLayout(language, problem, codeRef.current, sectionsRef.current);
    const view = createEditor(host, {
      doc: initial.doc,
      foldGutter: !usesAnchoredFoldGutter(language),
      extensions: [
        languageCompartment.of([]),
        driverLock(),
        // Any line of the program can carry a breakpoint, driver code
        // included: the debugger runs the same document the editor shows.
        breakpointGutter((line) => callbacksRef.current.onToggleBreakpoint(line)),
        executionLine(null),
        debugLock(),
        syntaxLinting(),
        ...extraExtensions,
      ],
      onChange: (doc, source, state) => {
        const layout = state.field(lockLayoutField, false);
        callbacksRef.current.onChange(
          userTextOf(state),
          source,
          doc,
          layout ? { from: layout.userFrom, to: layout.userTo } : undefined,
        );
      },
      isExternalChange: () => syncingRef.current,
      onCursor: (line, col) => callbacksRef.current.onCursorChange({ line, col }),
    });
    editorRef.current = view;
    // The guard drops a late load when the language changed or the panel
    // went away while the chunk was in flight.
    applyLanguageExtensions(view, languageCompartment, language, () => editorRef.current === view);
    view.dispatch({ annotations: setLockLayout.of(initial.layout) });
    // Open on the writable section instead of the top of the generated driver,
    // so the place to type is on screen however long the driver is.
    const offset = writableOffset(codeRef.current);
    if (offset > 0) {
      const anchor = initial.layout.userFrom + offset;
      view.dispatch({
        selection: { anchor },
        effects: EditorView.scrollIntoView(anchor, { y: 'center' }),
      });
    }
    showBreakpoints(
      view,
      callbacksRef.current.breakpoints,
      callbacksRef.current.breakpointErrors,
    );
    const head = view.state.selection.main.head;
    const line = view.state.doc.lineAt(head);
    callbacksRef.current.onCursorChange({ line: line.number, col: head - line.from + 1 });
    return () => {
      view.destroy();
      editorRef.current = null;
    };
    // extraExtensions are only read when the editor is (re)created; the LSP
    // extension is reconfigured through its compartment afterwards.
  }, [hostRef, language]);

  useEffect(() => {
    const view = editorRef.current;
    if (!view) return;
    // A new generation is a buffer written from outside the editor (reset, a
    // copied solution, hydration, another problem or language). Otherwise this
    // run is the driver preview arriving, and the editor's own text - the
    // uncontrolled document the user is typing into - stays the source of
    // truth, so a slow preview can never replace keystrokes in flight.
    const external = gen !== appliedGenRef.current;
    appliedGenRef.current = gen;
    const currentCode = userTextOf(view.state);
    const targetCode = external ? code : currentCode;
    const next = editorLayout(language, problem, targetCode, sections);
    const current = view.state.doc.toString();
    if (current === next.doc) return;
    const layout = view.state.field(lockLayoutField, false);
    syncingRef.current = true;
    try {
      if (layout && currentCode === targetCode) {
        syncGeneratedText(
          view,
          next,
          layout,
          callbacksRef.current.breakpoints,
          callbacksRef.current.breakpointErrors,
        );
      } else {
        replaceDocument(
          view,
          next,
          targetCode,
          callbacksRef.current.breakpoints,
          callbacksRef.current.breakpointErrors,
        );
      }
    } finally {
      syncingRef.current = false;
    }
  }, [code, gen, sections, language, problem]);

  useEffect(() => {
    const view = editorRef.current;
    if (view) showBreakpoints(view, breakpoints, breakpointErrors);
  }, [breakpoints, breakpointErrors]);

  useEffect(() => {
    const view = editorRef.current;
    if (!view) return;
    setExecutionLineAt(view, pausedLine === null ? null : editorLineOf(view.state, pausedLine));
    // The session owns the document: lock the text, keep the gutter live.
    view.dispatch({ effects: setDebugLocked.of(debugActive) });
  }, [pausedLine, debugActive]);

  return editorRef;
}

function useFullscreen(rootRef: RefObject<HTMLElement | null>) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onChange = () => setIsFullscreen(document.fullscreenElement === rootRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, [rootRef]);

  const toggle = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
      return;
    }
    if (rootRef.current) void rootRef.current.requestFullscreen().catch(() => undefined);
  }, [rootRef]);

  return { isFullscreen, toggle };
}

/** Backoff for a failed start or a server that died while in use. */
const RETRY_MIN_MS = 1_000;
const RETRY_MAX_MS = 10_000;
/** A server that stayed up this long restarts immediately when it dies. */
const STABLE_MS = 60_000;

function retryDelay(attempt: number): number {
  return Math.min(RETRY_MAX_MS, RETRY_MIN_MS * 2 ** Math.min(attempt, 4));
}

/** Resolves after `ms`, or as soon as `signal` aborts. */
function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    if (signal.aborted) {
      resolve();
      return;
    }
    const done = (): void => {
      clearTimeout(timer);
      signal.removeEventListener('abort', done);
      resolve();
    };
    const timer = setTimeout(done, ms);
    signal.addEventListener('abort', done, { once: true });
  });
}

/** Starts a server for one document; `onClose` fires when it goes away. */
type StartServer = (options: {
  language: LanguageId;
  code: string;
  onClose?(reason: Error): void;
}) => Promise<LanguageClient>;

/** Everything the supervisor needs from the panel. */
interface ServerContext {
  language: LanguageId;
  editorRef: RefObject<EditorView | null>;
  /** The document the editor shows: the whole program, driver included. */
  currentDocument(): string;
  compartment: Compartment;
  clientRef: MutableRefObject<LanguageClient | null>;
  signal: AbortSignal;
  setStatus(status: LspStatus): void;
  setError(error: string | undefined): void;
}

/** The learner's writable span in an editor, when the driver layout is known. */
function editableRangeOf(
  view: EditorView | null,
): { from: number; to: number } | undefined {
  const layout = view?.state.field(lockLayoutField, false);
  return layout ? { from: layout.userFrom, to: layout.userTo } : undefined;
}

/**
 * Starts one server, attaches it to the editor and waits for it to go away.
 * Returns 'aborted' when the panel moved on before the server was ready.
 */
async function runServer(start: StartServer, context: ServerContext): Promise<'closed' | 'aborted'> {
  const code = context.currentDocument();
  let resolveClosed = (_reason: Error): void => undefined;
  const closed = new Promise<Error>((resolve) => {
    resolveClosed = resolve;
  });
  const client = await start({ language: context.language, code, onClose: resolveClosed });
  if (context.signal.aborted) {
    await client.dispose().catch(() => undefined);
    return 'aborted';
  }
  context.clientRef.current = client;
  // The server opened the text it was started with; send the writable span
  // (and any edits made during a slow worker start) so its analysis has both.
  client.didChange(context.currentDocument(), editableRangeOf(context.editorRef.current));
  context.setStatus('ready');
  context.setError(undefined);
  context.editorRef.current?.dispatch({
    effects: context.compartment.reconfigure(lspExtension(client)),
  });
  const reason = await closed;
  if (context.signal.aborted) return 'aborted';
  context.clientRef.current = null;
  // Detach the dead client's lint/hover extensions and its diagnostics so
  // stale errors do not linger while the server is restarted.
  context.editorRef.current?.dispatch({
    effects: [clearServerDiagnostics(), context.compartment.reconfigure([])],
  });
  context.setStatus('connecting');
  context.setError(reason.message);
  console.warn('[lsp] the language server closed; restarting', reason);
  return 'closed';
}

/**
 * Shows a failed start in the footer. Returns false when the panel moved on or
 * the failure is deterministic and retrying cannot help.
 */
function recordStartFailure(
  err: unknown,
  isRetryable: (error: unknown) => boolean,
  context: ServerContext,
): boolean {
  if (context.signal.aborted) return false;
  const message = err instanceof Error ? err.message : String(err);
  console.warn('[lsp] could not start the language server', err);
  context.setStatus(isRetryable(err) ? 'connecting' : 'error');
  context.setError(message);
  return isRetryable(err);
}

/** Retries failed starts and restarts servers that died until the panel moves on. */
async function superviseServer(
  start: StartServer,
  isRetryable: (error: unknown) => boolean,
  context: ServerContext,
): Promise<void> {
  let attempt = 0;
  while (!context.signal.aborted) {
    const startedAt = Date.now();
    try {
      if ((await runServer(start, context)) === 'aborted') return;
      attempt = Date.now() - startedAt >= STABLE_MS ? 0 : attempt + 1;
    } catch (err) {
      if (!recordStartFailure(err, isRetryable, context)) return;
      attempt += 1;
    }
    await wait(retryDelay(attempt), context.signal);
  }
}

/**
 * Starts the language server registered for `language` in a Web Worker and
 * attaches its CodeMirror extension through the compartment. The server is
 * supervised for the life of the panel: a start that fails is retried with
 * backoff, and a server that exits while in use is started again, so the
 * editor recovers instead of staying dead until the language changes.
 * Languages without a server in `WORKER_SERVERS` start nothing.
 */
function useLanguageServer(
  language: LanguageId,
  editorRef: RefObject<EditorView | null>,
  currentDocument: () => string,
  compartment: Compartment,
  clientRef: MutableRefObject<LanguageClient | null>,
): { status: LspStatus; error?: string } {
  const [status, setStatus] = useState<LspStatus>('idle');
  const [error, setError] = useState<string>();
  // Starting the server pulls in the language-service worker (megabytes for
  // TypeScript), so it waits for the page to go idle instead of competing
  // with the editor's own first render.
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (armed) return;
    const arm = (): void => setArmed(true);
    if (typeof globalThis.requestIdleCallback === 'function') {
      const handle = globalThis.requestIdleCallback(arm, { timeout: 2_000 });
      return () => globalThis.cancelIdleCallback(handle);
    }
    const handle = window.setTimeout(arm, 500);
    return () => window.clearTimeout(handle);
  }, [armed]);

  useEffect(() => {
    if (!armed) return;
    if (!WORKER_SERVERS[language]) {
      setStatus('idle');
      setError(undefined);
      // A language without a server still leaves the pooled worker behind;
      // free it instead of holding the heap. The module is already in this
      // chunk via the static import above, so a dynamic import here would
      // only teach rollup that the same module is imported two ways.
      releaseWorkerServers();
      return;
    }
    const abort = new AbortController();
    setStatus('connecting');
    setError(undefined);

    void (async () => {
      const { startLanguageServer } = await import('../engine/lsp/start');
      const { isRetryableStartError } = await import('../engine/lsp/errors');
      await superviseServer(startLanguageServer, isRetryableStartError, {
        language,
        editorRef,
        currentDocument,
        compartment,
        clientRef,
        signal: abort.signal,
        setStatus,
        setError,
      });
    })();

    return () => {
      abort.abort();
      const client = clientRef.current;
      clientRef.current = null;
      if (client) void client.dispose().catch(() => undefined);
      setStatus('idle');
    };
  }, [armed, language, compartment, editorRef, currentDocument, clientRef]);

  return { status, error };
}

const CodePanelHeader = memo(function CodePanelHeader({
  isFullscreen,
  onToggleFullscreen,
}: {
  isFullscreen: boolean;
  onToggleFullscreen(): void;
}) {
  return (
    <Box
      sx={{
        height: 34,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        px: 1.25,
        borderBottom: `1px solid ${colors.borderSubtle}`,
        backgroundColor: colors.panel,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
        <CodeIcon sx={{ fontSize: 16, color: colors.accent }} />
        <Typography sx={{ fontSize: 13, fontWeight: 600 }}>Code</Typography>
      </Box>
      <ToolButton
        title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
        onClick={onToggleFullscreen}
      >
        {isFullscreen ? <FullscreenExitIcon /> : <FullscreenIcon />}
      </ToolButton>
    </Box>
  );
});

function LanguageSelect({
  language,
  onChange,
}: {
  language: LanguageId;
  onChange(language: LanguageId): void;
}) {
  return (
    <Select
      size="small"
      value={language}
      onChange={(event) => onChange(event.target.value as LanguageId)}
      inputProps={{ 'aria-label': 'Programming language' }}
      renderValue={(value) => {
        const id = value as LanguageId;
        return LANGUAGES.find((item) => item.id === id)?.label ?? id;
      }}
      MenuProps={{ PaperProps: { sx: LANGUAGE_MENU_PAPER_SX } }}
      sx={SELECT_SX}
    >
      {LANGUAGES.map((item) => (
        <MenuItem key={item.id} value={item.id} sx={LANGUAGE_ITEM_SX}>
          {item.label}
        </MenuItem>
      ))}
    </Select>
  );
}

function AutoChip() {
  return (
    <Chip
      icon={<LockOutlinedIcon />}
      label="Auto"
      size="small"
      variant="outlined"
      sx={{
        height: 24,
        fontSize: 11,
        color: colors.textSecondary,
        borderColor: colors.border,
        '& .MuiChip-icon': { ml: 0.75, mr: -0.25, fontSize: 13, color: 'inherit' },
      }}
    />
  );
}

interface CodeToolbarProps {
  language: LanguageId;
  onLanguageChange(language: LanguageId): void;
  bookmarked: boolean;
  onToggleBookmark(): void;
  onFormat(): void;
  onReset(): void;
  onExpand(): void;
  onOpenSettings(): void;
}

type ToolbarActionsProps = Pick<
  CodeToolbarProps,
  'bookmarked' | 'onToggleBookmark' | 'onFormat' | 'onReset' | 'onExpand' | 'onOpenSettings'
>;

function ToolbarActions(props: ToolbarActionsProps) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25, flexShrink: 0 }}>
      <ToolButton title="Editor settings" onClick={props.onOpenSettings}>
        <SettingsIcon />
      </ToolButton>
      <ToolButton title="Format code" onClick={props.onFormat}>
        <FormatAlignLeftIcon />
      </ToolButton>
      <ToolButton title={props.bookmarked ? 'Remove bookmark' : 'Bookmark'} active={props.bookmarked} onClick={props.onToggleBookmark}>
        {props.bookmarked ? <BookmarkIcon /> : <BookmarkBorderIcon />}
      </ToolButton>
      <ToolButton title="Reset code" onClick={props.onReset}>
        <RestartAltIcon />
      </ToolButton>
      <ToolButton title="Expand" onClick={props.onExpand}>
        <OpenInFullIcon />
      </ToolButton>
    </Box>
  );
}

const CodeToolbar = memo(function CodeToolbar(props: CodeToolbarProps) {
  return (
    <Box
      sx={{
        height: 40,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 0.75,
        px: 1.25,
        borderBottom: `1px solid ${colors.borderSubtle}`,
        backgroundColor: colors.panel,
        overflowX: 'auto',
        '&::-webkit-scrollbar': { height: 0 },
      }}
    >
      <LanguageSelect language={props.language} onChange={props.onLanguageChange} />
      <Box sx={{ display: { xs: 'none', sm: 'block' }, flexShrink: 0 }}>
        <AutoChip />
      </Box>
      <Box sx={{ flex: 1 }} />
      <ToolbarActions {...props} />
    </Box>
  );
});

function EditorRegion({ hostRef }: { hostRef: RefObject<HTMLDivElement | null> }) {
  return (
    <Box
      ref={hostRef}
      sx={{
        flex: 1,
        minHeight: 0,
        overflow: 'hidden',
        backgroundColor: colors.editor,
        '& .cm-editor': { height: '100%' },
        '& .cm-scroller': { overflow: 'auto' },
      }}
    />
  );
}

function CodeFooter({
  running,
  lspStatus,
  lspError,
}: {
  running: boolean;
  lspStatus: LspStatus;
  lspError?: string;
}) {
  // The caret readout is the only consumer of the cursor slice, so a caret
  // move re-renders this footer and nothing else.
  const cursor = useAppStore((state) => state.cursor);
  return (
    <Box
      sx={{
        height: 28,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        px: 1.5,
        borderTop: `1px solid ${colors.borderSubtle}`,
        backgroundColor: colors.panel,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          fontSize: 11.5,
          color: colors.textMuted,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          {running ? (
            <CircularProgress size={10} sx={{ color: colors.accent }} />
          ) : (
            <CloudDoneOutlinedIcon sx={{ fontSize: 14, color: colors.green }} />
          )}
          {running ? 'Saving…' : 'Saved'}
        </Box>
        <LspIndicator status={lspStatus} error={lspError} />
      </Box>
      <Typography sx={{ fontSize: 11.5, color: colors.textMuted, fontFamily: MONO }}>
        Ln {cursor.line}, Col {cursor.col}
      </Typography>
    </Box>
  );
}

function LspIndicator({ status, error }: { status: LspStatus; error?: string }) {
  if (status === 'idle') return null;
  const color =
    status === 'ready' ? colors.green : status === 'error' ? colors.hard : colors.textMuted;
  const label =
    status === 'ready'
      ? 'LSP'
      : status === 'error'
        ? 'LSP error'
        : error
          ? 'LSP retrying'
          : 'LSP…';
  const indicator = (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color }}>
      {status === 'connecting' ? (
        <CircularProgress size={9} sx={{ color }} />
      ) : (
        <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: color }} />
      )}
      {label}
    </Box>
  );
  return error ? <Tooltip title={error}>{indicator}</Tooltip> : indicator;
}

/** The editor buffer as React sees it: the text the editor was created with
 * and every write from outside the editor since. */
interface EditorBuffer {
  /** The problem and language the buffer belongs to. */
  key: string;
  /** The buffer text the editor must show. */
  code: string;
  /** Bumped on every external write, so a same-text reset still applies. */
  gen: number;
}

/**
 * The uncontrolled editor's view of its buffer.
 *
 * The editor owns its document: typing goes straight to the store through
 * `onChange` and never re-renders the panel. React only tracks writes from
 * outside the editor - a reset, a copied solution, hydration, or another
 * problem or language - through a store subscription that ignores the echo of
 * the editor's own typing. `gen` bumps on each of those writes, which is how
 * the editor tells an external write apart from its driver preview arriving.
 */
function useEditorBuffer(problem: Problem, language: LanguageId) {
  const key = `${problem.id}:${language}`;
  const emittedRef = useRef<{ key: string; code: string } | null>(null);
  const seenRef = useRef<{ key: string; code: string } | null>(null);
  const [buffer, setBuffer] = useState<EditorBuffer>(() => ({
    key,
    code: storedCodeFor(problem, language),
    gen: 0,
  }));
  let current = buffer;
  if (buffer.key !== key) {
    // A new problem or language is a new buffer: read it during render so the
    // editor never commits a frame showing the previous buffer's text.
    const code = storedCodeFor(problem, language);
    current = { key, code, gen: buffer.gen + 1 };
    seenRef.current = { key, code };
    setBuffer(current);
  }
  if (seenRef.current === null) seenRef.current = { key: current.key, code: current.code };
  useEffect(() => {
    const sync = (): void => {
      const next = storedCodeFor(problem, language);
      const seen = seenRef.current;
      if (seen && seen.key === key && seen.code === next) return;
      seenRef.current = { key, code: next };
      // Typing echoes back through the store; only a write from outside the
      // editor replaces the document.
      if (emittedRef.current?.key === key && emittedRef.current.code === next) return;
      setBuffer((prev) => ({ key, code: next, gen: prev.gen + 1 }));
    };
    const unsubscribe = useAppStore.subscribe(sync);
    // Catch a write between this render and the subscription (hydration).
    sync();
    return unsubscribe;
  }, [key, problem, language]);
  const recordEcho = useCallback(
    (code: string) => {
      emittedRef.current = { key, code };
    },
    [key],
  );
  return { code: current.code, gen: current.gen, recordEcho };
}

function CodePanel(props: CodePanelProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const lspCompartment = useMemo(() => new Compartment(), []);
  const lspClientRef = useRef<LanguageClient | null>(null);
  // CodeMirror owns the document (an uncontrolled editor): typing writes the
  // buffer to the store directly and never re-renders this component. `code`
  // and `gen` only move on writes from outside the editor.
  const { code, gen, recordEcho } = useEditorBuffer(props.problem, props.language);
  // Actions are stable references, so reading the store once avoids a
  // subscription just to forward the setter.
  const setCursor = useAppStore.getState().setCursor;
  const { isFullscreen, toggle: toggleFullscreen } = useFullscreen(rootRef);
  const { breakpoints, breakpointErrors, debugActive, toggleBreakpoint, pausedLine } = useDebugState(
    props.language,
  );
  const bookmarked = useAppStore((state) => state.bookmarks.includes(props.problem.id));
  const toggleBookmark = useAppStore.getState().toggleBookmark;
  const settingsCompartment = useMemo(() => new Compartment(), []);

  const editorRef = useCodeEditor(
    hostRef,
    props.language,
    props.problem,
    code,
    gen,
    (code, source, doc, editable) => {
      if (source === 'user') {
        // The store echo of this write is not an external change.
        recordEcho(code);
        props.onChange(code);
      }
      // The server sees the whole program, driver included, exactly as the
      // editor shows it, so its positions need no translation.
      notifyChange(lspClientRef.current, doc, editable);
    },
    setCursor,
    breakpoints,
    breakpointErrors,
    (line) => {
      // A code-only debuggee never runs the preview driver: a dot on a driver
      // line would map onto a line the debugger does not execute.
      if (debugsCodeAlone(props.language)) {
        const view = editorRef.current;
        const layout = view?.state.field(lockLayoutField, false);
        if (view && layout) {
          const first = view.state.doc.lineAt(layout.userFrom).number;
          const last = view.state.doc.lineAt(Math.max(layout.userFrom, layout.userTo - 1)).number;
          if (line < first || line > last) return;
        }
      }
      toggleBreakpoint(props.language, line);
    },
    pausedLine,
    debugActive,
    // The settings compartment is seeded once from the persisted state; the
    // effect below reconfigures it whenever a preference changes.
    [lspCompartment.of([]), settingsCompartment.of(editorSettingsExtension(useEditorSettings.getState()))],
  );
  const settingsSync = useEditorSettingsSync(editorRef, settingsCompartment);
  const currentDocument = useCallback(
    () => editorRef.current?.state.doc.toString() ?? '',
    [editorRef],
  );
  const lsp = useLanguageServer(
    props.language,
    editorRef,
    currentDocument,
    lspCompartment,
    lspClientRef,
  );

  /**
   * Formats the whole user buffer, including the signature line, and pushes it
   * through the store so the editor's external-change path applies it. The
   * grammar may still be loading, so the format lands asynchronously.
   */
  const formatCode = useCallback(() => {
    const view = editorRef.current;
    if (!view) return;
    const current = userTextOf(view.state);
    void formatUserCode(props.language, current).then((formatted) => {
      // Skip the result when the panel moved on while the grammar loaded.
      if (formatted !== current && editorRef.current === view) props.onChange(formatted);
    });
  }, [props.language, props.onChange, editorRef]);

  return (
    <Box ref={rootRef} sx={ROOT_SX}>
      <CodePanelHeader isFullscreen={isFullscreen} onToggleFullscreen={toggleFullscreen} />
      <CodeToolbar
        language={props.language}
        onLanguageChange={props.onLanguageChange}
        bookmarked={bookmarked}
        onToggleBookmark={() => toggleBookmark(props.problem.id)}
        onFormat={formatCode}
        onReset={props.onReset}
        onExpand={toggleFullscreen}
        onOpenSettings={settingsSync.openSettings}
      />
      <EditorRegion hostRef={hostRef} />
      <CodeFooter
        running={props.running}
        lspStatus={lsp.status}
        lspError={lsp.error}
      />
      {settingsSync.dialog}
    </Box>
  );
}

export default memo(CodePanel);
