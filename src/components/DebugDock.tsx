import {
  Add,
  ArrowDownward,
  ArrowUpward,
  ChevronRight,
  Close,
  Delete,
  ExpandMore,
  Pause,
  PlayArrow,
  PowerSettingsNew,
  Replay,
  SkipNext,
  Stop,
} from '@mui/icons-material';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  InputBase,
  List,
  ListItemButton,
  ListItemText,
  Tooltip,
  Typography,
  type ChipProps,
} from '@mui/material';
import type { SxProps, Theme } from '@mui/material/styles';
import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';
import { supportsVariableExpansion, type DapClientOptions } from '../engine/dap';
import { debugsCodeAlone, driverLineOffset, programText } from '../engine/driver-source';
import { LANGUAGE_BY_ID } from '../languages';
import { useAppStore } from '../state/store';
import { useDriverPreview } from './use-driver-preview';
import { useProblemCode } from './use-workspace-state';
import { colors } from '../theme';
import type {
  Breakpoint,
  DebugBreakpointState,
  DebugClient,
  DebugSessionState,
  DebugStackFrame,
  DebugStatus,
  DebugVariable,
  LanguageId,
  Problem,
} from '../types';

interface DebugDockProps {
  open: boolean;
  problem: Problem;
  language: LanguageId;
  onClose(): void;
}

const MONO_FONT = '"JetBrains Mono", "Fira Code", "SF Mono", Menlo, Consolas, monospace';

const EMPTY_STATE: DebugSessionState = {
  status: 'idle',
  frames: [],
  variables: [],
  console: [],
  breakpoints: [],
};

const configuredBridge = import.meta.env.VITE_DEBUG_BRIDGE_URL as string | undefined;
const BRIDGE_URL = configuredBridge?.trim() ?? '';

const STATUS_COLOR: Record<DebugStatus, ChipProps['color']> = {
  idle: 'default',
  connecting: 'info',
  running: 'success',
  paused: 'warning',
  terminated: 'default',
  error: 'error',
};

const dockSx: SxProps<Theme> = {
  height: '100%',
  flex: 1,
  minHeight: 0,
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: colors.panel,
  color: colors.text,
};

const toolbarSx: SxProps<Theme> = {
  height: 42,
  flex: '0 0 auto',
  display: 'flex',
  alignItems: 'center',
  gap: 0.25,
  px: 1,
  borderBottom: `1px solid ${colors.border}`,
  backgroundColor: colors.panelAlt,
  overflowX: 'auto',
  '&::-webkit-scrollbar': { height: 0 },
  '& > *': { flexShrink: 0 },
};

const debugGridSx: SxProps<Theme> = {
  flex: 1,
  minHeight: 0,
  display: 'grid',
  gridTemplateColumns: { xs: '1fr 1fr', md: '1.25fr 0.95fr 0.9fr 1fr' },
  gridTemplateRows: { xs: 'minmax(120px, 1fr) minmax(120px, 1fr) 150px', md: 'minmax(0, 1fr) 112px' },
};

const consoleSectionSx: SxProps<Theme> = {
  gridColumn: '1 / -1',
  borderTop: `1px solid ${colors.borderSubtle}`,
  borderRight: 'none',
};

const promptSx: SxProps<Theme> = {
  flex: '0 0 auto',
  display: 'flex',
  alignItems: 'center',
  borderTop: `1px solid ${colors.borderSubtle}`,
  px: 1,
  py: 0.25,
};

const inlineInputSx: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  px: 0.75,
  py: 0.25,
  borderBottom: `1px solid ${colors.borderSubtle}`,
};

const panelRowSx: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  gap: 0.75,
  px: 1,
  py: 0.2,
  '&:hover': { backgroundColor: colors.hover },
};

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return String(error);
}

function sourceFile(problem: Problem, language: LanguageId): string {
  // Java requires the file name to match its public class; the harness's entry
  // point is `Main`, and the debugger launches that class.
  if (language === 'java') return '/work/Main.java';
  // Scala's adapter launches the generated harness object for this document.
  if (language === 'scala') return '/work/Main.scala';
  const ext = LANGUAGE_BY_ID[language]?.ext ?? 'txt';
  return `/work/${problem.slug}.${ext}`;
}

function pushLine(setter: Dispatch<SetStateAction<string[]>>, line: string): void {
  setter((lines) => [...lines.slice(-499), line]);
}

/* --------------------------------- hooks ---------------------------------- */

interface DebugSessionOptions {
  open: boolean;
  problem: Problem;
  language: LanguageId;
  code: string;
}

type RunAction = (action: (client: DebugClient) => Promise<void>) => Promise<void>;

interface DebugSession {
  state: DebugSessionState;
  error?: string;
  clearError(): void;
  reportError(message: string): void;
  client: DebugClient | null;
  file: string;
  /** Editor lines the debuggee's lines lag by (BEAM preview drivers). */
  lineOffset: number;
  run: RunAction;
  restart(): Promise<void>;
}

/** Shifts a session state's line coordinates from the debuggee into the editor's. */
function shiftSessionLines(state: DebugSessionState, offset: number): DebugSessionState {
  return {
    ...state,
    frames: state.frames.map((frame) => ({ ...frame, line: frame.line + offset })),
    breakpoints: state.breakpoints.map((breakpoint) => ({ ...breakpoint, line: breakpoint.line + offset })),
  };
}

function useDebugConnection(options: DebugSessionOptions): {
  client: DebugClient | null;
  state: DebugSessionState;
  file: string;
  lineOffset: number;
} {
  const { open, problem, language, code } = options;
  const [state, setState] = useState<DebugSessionState>(EMPTY_STATE);
  const [client, setClient] = useState<DebugClient | null>(null);
  // The debuggee is the same document the editor shows: generated imports and
  // driver included, so a breakpoint anywhere in it - driver code too - hits.
  // The BEAM languages are the exception: their debuggee is the code alone,
  // so their editor lines carry the driver prefix as an offset.
  const sections = useDriverPreview(language, problem, code);
  const source = useMemo(
    () => programText(sections, code, language),
    [sections, code, language],
  );
  const lineOffset = useMemo(
    () => (debugsCodeAlone(language) ? driverLineOffset(sections, code, language) : 0),
    [sections, code, language],
  );
  const codeRef = useRef(source);
  codeRef.current = source;
  const file = useMemo(() => sourceFile(problem, language), [problem, language]);

  useEffect(() => {
    if (!open) {
      setClient(null);
      setState(EMPTY_STATE);
      return;
    }
    const config: DapClientOptions = {
      baseUrl: BRIDGE_URL,
      language,
      getSource: () => codeRef.current,
      file,
      problem,
    };
    // The debug client is imported on demand, so
    // the effect connects asynchronously and tears down whatever it got.
    let disposed = false;
    let session: DebugClient | undefined;
    let unsubscribe: (() => void) | undefined;
    void (async () => {
      const { createDebugClient } = await import('../engine/dap');
      if (disposed) return;
      session = await createDebugClient(config);
      if (disposed) {
        void session.disconnect().catch(() => undefined);
        return;
      }
      setClient(session);
      const publish = (next: DebugSessionState) =>
        setState(lineOffset === 0 ? next : shiftSessionLines(next, lineOffset));
      publish(session.state());
      unsubscribe = session.subscribe(publish);
      // Load the runtime now, while the user is still reading the dock: the
      // connect below then only pays for the program's own compile.
      session.prewarm();
    })();
    return () => {
      disposed = true;
      unsubscribe?.();
      void session?.disconnect().catch(() => undefined);
    };
  }, [open, language, file, problem, lineOffset]);

  return { client, state, file, lineOffset };
}

function useDebugSession(options: DebugSessionOptions): DebugSession {
  const connection = useDebugConnection(options);
  const [actionError, setActionError] = useState<string>();

  const run = useCallback<RunAction>(
    async (action) => {
      const client = connection.client;
      if (!client) return;
      setActionError(undefined);
      try {
        await action(client);
      } catch (error) {
        setActionError(errorMessage(error));
      }
    },
    [connection.client],
  );

  const restart = useCallback(async () => {
    const client = connection.client;
    if (!client) return;
    setActionError(undefined);
    try {
      await client.disconnect();
      await client.connect();
    } catch (error) {
      setActionError(errorMessage(error));
    }
  }, [connection.client]);

  const clearError = useCallback(() => setActionError(undefined), []);
  const reportError = useCallback((message: string) => setActionError(message), []);

  return {
    state: connection.state,
    error: actionError ?? connection.state.error,
    clearError,
    reportError,
    client: connection.client,
    file: connection.file,
    lineOffset: connection.lineOffset,
    run,
    restart,
  };
}

interface BreakpointList {
  breakpoints: Breakpoint[];
  /** The same list in debuggee coordinates, for the client. */
  sent: Breakpoint[];
  lineInput: string;
  setLineInput(value: string): void;
  add(): void;
  remove(line: number): void;
}

/** The store's empty list, kept stable so the selector does not re-render. */
const EMPTY_LINES: readonly number[] = [];

/**
 * The editor's gutter and the dock's breakpoint panel are two views of one
 * list: the store's per-language breakpoints. A dot clicked in the gutter is
 * therefore already set when the debugger connects, and a line added here
 * shows up in the editor. The store speaks editor lines; the client gets them
 * shifted into the debuggee's coordinates for the BEAM languages.
 */
function useBreakpoints(
  client: DebugClient | null,
  file: string,
  language: LanguageId,
  status: DebugStatus,
  lineOffset: number,
  onError: (message: string) => void,
): BreakpointList {
  const lines = useAppStore((state) => state.breakpoints[language] ?? EMPTY_LINES);
  const toggleBreakpoint = useAppStore((state) => state.toggleBreakpoint);
  const [lineInput, setLineInput] = useState('');
  const breakpoints = useMemo<Breakpoint[]>(
    () => lines.map((line) => ({ file, line })),
    [file, lines],
  );
  const sent = useMemo<Breakpoint[]>(
    () =>
      lineOffset === 0
        ? breakpoints
        : breakpoints
            .map((breakpoint) => ({ ...breakpoint, line: breakpoint.line - lineOffset }))
            .filter((breakpoint) => breakpoint.line > 0),
    [breakpoints, lineOffset],
  );

  useEffect(() => {
    if (!client) return;
    void client.setBreakpoints(file, sent).catch((error: unknown) => onError(errorMessage(error)));
  }, [client, file, sent, onError]);

  // While the program runs, the worker is blocked inside the runtime and a
  // breakpoint edit queues behind it. At the next stop the mailbox is served,
  // so re-send there: the edit applies before the user resumes.
  const paused = status === 'paused';
  useEffect(() => {
    if (!client || !paused) return;
    void client.setBreakpoints(file, sent).catch((error: unknown) => onError(errorMessage(error)));
  }, [client, file, sent, onError, paused]);

  const add = useCallback(() => {
    const line = Number.parseInt(lineInput, 10);
    setLineInput('');
    if (!Number.isFinite(line) || line < 1) return;
    if (lines.includes(line)) return;
    toggleBreakpoint(language, line);
  }, [language, lineInput, lines, toggleBreakpoint]);

  const remove = useCallback(
    (line: number) => toggleBreakpoint(language, line),
    [language, toggleBreakpoint],
  );

  return { breakpoints, sent, lineInput, setLineInput, add, remove };
}

interface WatchList {
  watches: string[];
  values: Record<string, string>;
  input: string;
  setInput(value: string): void;
  add(): void;
  remove(expression: string): void;
  reset(): void;
}

function useWatches(
  client: DebugClient | null,
  status: DebugStatus,
  frames: DebugStackFrame[],
): WatchList {
  const [watches, setWatches] = useState<string[]>([]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [input, setInput] = useState('');

  useEffect(() => {
    if (!client || status !== 'paused' || watches.length === 0) {
      setValues({});
      return;
    }
    let cancelled = false;
    void evaluateAll(client, watches).then((next) => {
      if (!cancelled) setValues(next);
    });
    return () => {
      cancelled = true;
    };
  }, [client, watches, status, frames]);

  const add = useCallback(() => {
    const expression = input.trim();
    setInput('');
    if (!expression) return;
    setWatches((current) => (current.includes(expression) ? current : [...current, expression]));
  }, [input]);

  const remove = useCallback((expression: string) => {
    setWatches((current) => current.filter((entry) => entry !== expression));
  }, []);

  const reset = useCallback(() => {
    setWatches([]);
    setValues({});
  }, []);

  return { watches, values, input, setInput, add, remove, reset };
}

async function evaluateAll(
  client: DebugClient,
  expressions: string[],
): Promise<Record<string, string>> {
  const entries = await Promise.all(
    expressions.map(async (expression) => {
      try {
        return [expression, await client.evaluate(expression)] as const;
      } catch (error) {
        return [expression, `<${errorMessage(error)}>`] as const;
      }
    }),
  );
  return Object.fromEntries(entries);
}

interface ConsoleState {
  lines: string[];
  input: string;
  setInput(value: string): void;
  submit(): Promise<void>;
  reset(): void;
}

function useConsole(client: DebugClient | null): ConsoleState {
  const [lines, setLines] = useState<string[]>([]);
  const [input, setInput] = useState('');

  const submit = useCallback(async () => {
    const expression = input.trim();
    if (!expression) return;
    setInput('');
    pushLine(setLines, `> ${expression}`);
    if (!client) {
      pushLine(setLines, 'Debugger is not connected');
      return;
    }
    try {
      pushLine(setLines, await client.evaluate(expression));
    } catch (error) {
      pushLine(setLines, `<${errorMessage(error)}>`);
    }
  }, [client, input]);

  const reset = useCallback(() => setLines([]), []);
  return { lines, input, setInput, submit, reset };
}

interface FrameSelection {
  activeFrameId?: number;
  variables: DebugVariable[];
  loading: boolean;
  select(frameId: number): Promise<void>;
}

function useActiveFrame(
  client: DebugClient | null,
  frames: DebugStackFrame[],
  onError: (message: string) => void,
): FrameSelection {
  const [activeFrameId, setActiveFrameId] = useState<number>();
  const [variables, setVariables] = useState<DebugVariable[]>([]);
  const [loading, setLoading] = useState(false);
  /** Bumped on every new stop so a late fetch cannot publish stale variables. */
  const version = useRef(0);

  useEffect(() => {
    version.current += 1;
    setActiveFrameId(frames[0]?.id);
    setVariables([]);
    setLoading(false);
  }, [frames]);

  const select = useCallback(
    async (frameId: number) => {
      const at = version.current;
      setActiveFrameId(frameId);
      if (!client) return;
      setLoading(true);
      try {
        const loaded = await client.variables(frameId);
        if (version.current === at) setVariables(loaded);
      } catch (error) {
        if (version.current === at) onError(errorMessage(error));
      } finally {
        if (version.current === at) setLoading(false);
      }
    },
    [client, onError],
  );

  return { activeFrameId, variables, loading, select };
}

/**
 * Mirrors the session's editor markers into the store: the paused line and the
 * rejected breakpoints. The gutter lives outside the dock, so the store is how
 * it hears about them.
 */
function useDebugMarkers(language: LanguageId, state: DebugSessionState): void {
  const setPausedLine = useAppStore((store) => store.setPausedLine);
  const setBreakpointErrors = useAppStore((store) => store.setBreakpointErrors);
  const setDebugActive = useAppStore((store) => store.setDebugActive);

  // The editor locks while the session owns the document: it debugs exactly
  // what the editor shows, so an edit mid-session would desync breakpoints,
  // the execution line and the language server.
  useEffect(() => {
    const active = state.status === 'connecting' || state.status === 'running' || state.status === 'paused';
    setDebugActive(active);
  }, [state.status, setDebugActive]);
  useEffect(() => () => setDebugActive(false), [setDebugActive]);

  useEffect(() => {
    const frame = state.status === 'paused' ? state.frames[0] : undefined;
    setPausedLine(frame?.line ?? null);
  }, [state.status, state.frames, setPausedLine]);
  useEffect(() => () => setPausedLine(null), [setPausedLine]);

  // The adapter's latest verdicts replace the previous ones; a removed
  // breakpoint is gone from the next response, so its entry disappears too.
  useEffect(() => {
    const errors: Record<number, string> = {};
    for (const breakpoint of state.breakpoints) {
      if (!breakpoint.verified && breakpoint.message) errors[breakpoint.line] = breakpoint.message;
    }
    setBreakpointErrors(language, errors);
  }, [state.breakpoints, language, setBreakpointErrors]);
}

function useDebugShortcuts(open: boolean, status: DebugStatus, run: RunAction): void {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const action = shortcutAction(status, event);
      if (!action) return;
      event.preventDefault();
      void run(action);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, status, run]);
}

function shortcutAction(
  status: DebugStatus,
  event: KeyboardEvent,
): ((client: DebugClient) => Promise<void>) | undefined {
  // Shortcuts obey the same state machine as the toolbar: stepping while the
  // debuggee runs (or before connecting) sends a request the adapter cannot
  // answer, and F5 on a live session would start a second adapter.
  const paused = status === 'paused';
  switch (event.key) {
    case 'F5':
      if (paused) return (client) => client.continue();
      return canStart(status) ? (client) => client.connect() : undefined;
    case 'F10':
      return paused ? (client) => client.stepOver() : undefined;
    case 'F11':
      if (!paused) return undefined;
      return event.shiftKey ? (client) => client.stepOut() : (client) => client.stepIn();
    default:
      return undefined;
  }
}

/** Whether connecting makes sense in this state. */
function canStart(status: DebugStatus): boolean {
  return status === 'idle' || status === 'terminated' || status === 'error';
}

/* ------------------------------- primitives -------------------------------- */

function DebugButton(props: {
  title: string;
  onClick(): void;
  disabled?: boolean;
  color?: string;
  children: ReactNode;
}) {
  return (
    <Tooltip title={props.title}>
      <span>
        <IconButton
          size="small"
          onClick={props.onClick}
          disabled={props.disabled}
          sx={{ color: props.color, p: 0.5 }}
        >
          {props.children}
        </IconButton>
      </span>
    </Tooltip>
  );
}

function Section(props: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
  sx?: SxProps<Theme>;
  scroll?: boolean;
}) {
  return (
    <Box
      sx={{
        minWidth: 0,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        borderRight: `1px solid ${colors.borderSubtle}`,
        ...props.sx,
      }}
    >
      <Box
        sx={{
          flex: '0 0 auto',
          px: 1,
          py: 0.25,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: `1px solid ${colors.borderSubtle}`,
          backgroundColor: colors.panelAlt,
        }}
      >
        <Typography
          variant="overline"
          sx={{ fontSize: 10, lineHeight: 1.8, letterSpacing: 0.8, color: colors.textMuted }}
        >
          {props.title}
        </Typography>
        {props.action}
      </Box>
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflow: props.scroll === false ? 'hidden' : 'auto',
          display: props.scroll === false ? 'flex' : 'block',
          flexDirection: 'column',
        }}
      >
        {props.children}
      </Box>
    </Box>
  );
}

function EmptyHint({ text }: { text: string }) {
  return (
    <Typography variant="caption" sx={{ color: colors.textMuted, px: 1, py: 0.75, display: 'block' }}>
      {text}
    </Typography>
  );
}

/* ------------------------------ variable tree ------------------------------ */

function VariableRow(props: {
  variable: DebugVariable;
  depth: number;
  expanded: boolean;
  loading: boolean;
  onToggle(reference: number): void;
}) {
  const { variable } = props;
  const canExpand = variable.variablesReference > 0;
  return (
    <Box
      onClick={canExpand ? () => props.onToggle(variable.variablesReference) : undefined}
      sx={{
        display: 'flex',
        alignItems: 'center',
        minHeight: 22,
        pl: 0.5 + props.depth * 1.25,
        pr: 0.5,
        cursor: canExpand ? 'pointer' : 'default',
        '&:hover': { backgroundColor: colors.hover },
      }}
    >
      <Box sx={{ width: 16, display: 'flex', justifyContent: 'center', color: colors.textMuted }}>
        {canExpand ? (
          props.loading ? (
            <CircularProgress size={9} />
          ) : props.expanded ? (
            <ExpandMore sx={{ fontSize: 14 }} />
          ) : (
            <ChevronRight sx={{ fontSize: 14 }} />
          )
        ) : null}
      </Box>
      <Typography
        component="span"
        sx={{ fontSize: 11.5, color: colors.sky, mr: 0.75, whiteSpace: 'nowrap' }}
      >
        {variable.name}
      </Typography>
      <Typography
        component="span"
        title={variable.value}
        sx={{
          fontSize: 11.5,
          color: colors.textSecondary,
          flex: 1,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {variable.value}
      </Typography>
      {variable.type && (
        <Typography component="span" sx={{ fontSize: 9.5, color: colors.textMuted, ml: 0.5 }}>
          {variable.type}
        </Typography>
      )}
    </Box>
  );
}

function VariablesTree(props: {
  variables: DebugVariable[];
  client: DebugClient | null;
  onError(message: string): void;
}) {
  const { variables, client, onError } = props;
  const [expanded, setExpanded] = useState<ReadonlySet<number>>(new Set());
  const [children, setChildren] = useState<ReadonlyMap<number, DebugVariable[]>>(new Map());
  const [loading, setLoading] = useState<ReadonlySet<number>>(new Set());
  /** Bumped whenever the variable list is replaced by a new stop. */
  const version = useRef(0);

  useEffect(() => {
    version.current += 1;
    setExpanded(new Set());
    setChildren(new Map());
    setLoading(new Set());
  }, [variables]);

  const toggle = useCallback(
    async (reference: number) => {
      if (expanded.has(reference)) {
        setExpanded((current) => without(current, reference));
        return;
      }
      setExpanded((current) => new Set(current).add(reference));
      if (children.has(reference) || !client || !supportsVariableExpansion(client)) return;
      const at = version.current;
      setLoading((current) => new Set(current).add(reference));
      try {
        const loaded = await client.expandVariable(reference);
        if (version.current === at) {
          setChildren((current) => new Map(current).set(reference, loaded));
        }
      } catch (error) {
        if (version.current === at) onError(errorMessage(error));
      } finally {
        if (version.current === at) setLoading((current) => without(current, reference));
      }
    },
    [children, client, expanded, onError],
  );

  if (variables.length === 0) return <EmptyHint text="No variables" />;

  const rows: ReactNode[] = [];
  const walk = (list: readonly DebugVariable[], depth: number): void => {
    list.forEach((variable, index) => {
      rows.push(
        <VariableRow
          key={`${depth}-${index}-${variable.name}`}
          variable={variable}
          depth={depth}
          expanded={expanded.has(variable.variablesReference)}
          loading={loading.has(variable.variablesReference)}
          onToggle={(reference) => void toggle(reference)}
        />,
      );
      if (variable.variablesReference > 0 && expanded.has(variable.variablesReference)) {
        walk(children.get(variable.variablesReference) ?? [], depth + 1);
      }
    });
  };
  walk(variables, 0);
  return <Box sx={{ py: 0.25 }}>{rows}</Box>;
}

function without(current: ReadonlySet<number>, value: number): ReadonlySet<number> {
  const next = new Set(current);
  next.delete(value);
  return next;
}

/* --------------------------------- panels ---------------------------------- */

function VariablesPanel(props: {
  variables: DebugVariable[];
  client: DebugClient | null;
  loading: boolean;
  onError(message: string): void;
}) {
  return (
    <Section
      title="Variables"
      action={props.loading ? <CircularProgress size={10} /> : undefined}
    >
      <VariablesTree variables={props.variables} client={props.client} onError={props.onError} />
    </Section>
  );
}

function StackPanel(props: {
  frames: DebugStackFrame[];
  activeFrameId?: number;
  file: string;
  onSelect(frameId: number): Promise<void>;
}) {
  return (
    <Section title="Call Stack">
      {props.frames.length === 0 ? (
        <EmptyHint text="No frames" />
      ) : (
        <List dense disablePadding>
          {props.frames.map((frame) => (
            <ListItemButton
              key={frame.id}
              selected={frame.id === props.activeFrameId}
              onClick={() => void props.onSelect(frame.id)}
              sx={{ py: 0.15, minHeight: 26 }}
            >
              <ListItemText
                primary={frame.name}
                secondary={`${frame.file ?? props.file}:${frame.line}`}
                primaryTypographyProps={{ fontSize: 12, noWrap: true }}
                secondaryTypographyProps={{ fontSize: 10, noWrap: true }}
              />
            </ListItemButton>
          ))}
        </List>
      )}
    </Section>
  );
}

function BreakpointRow(props: {
  line: number;
  verified: boolean;
  message?: string;
  onRemove(): void;
}) {
  const dot = (
    <Box
      sx={{
        width: 8,
        height: 8,
        borderRadius: '50%',
        // A rejected breakpoint is hollow, never the solid dot of an armed one.
        backgroundColor: props.verified ? colors.hard : 'transparent',
        boxShadow: props.verified ? 'none' : `inset 0 0 0 1px ${colors.hard}`,
        flex: '0 0 auto',
      }}
    />
  );
  return (
    <Box sx={panelRowSx}>
      {props.message ? <Tooltip title={props.message}>{dot}</Tooltip> : dot}
      <Typography sx={{ fontSize: 12, flex: 1 }}>Line {props.line}</Typography>
      <IconButton size="small" onClick={props.onRemove} sx={{ p: 0.25 }}>
        <Delete sx={{ fontSize: 13 }} />
      </IconButton>
    </Box>
  );
}

function BreakpointsPanel(props: {
  list: BreakpointList;
  results: DebugBreakpointState[];
}) {
  const { list } = props;
  const resultByLine = new Map(props.results.map((result) => [result.line, result]));
  return (
    <Section title="Breakpoints">
      <InlineInput
        value={list.lineInput}
        onChange={list.setLineInput}
        onSubmit={list.add}
        placeholder="Add line…"
        inputMode="numeric"
      />
      {list.breakpoints.length === 0 && <EmptyHint text="No breakpoints" />}
      {list.breakpoints.map((breakpoint) => {
        const result = resultByLine.get(breakpoint.line);
        return (
          <BreakpointRow
            key={breakpoint.line}
            line={breakpoint.line}
            verified={result?.verified ?? true}
            message={result?.verified === false ? result.message : undefined}
            onRemove={() => list.remove(breakpoint.line)}
          />
        );
      })}
    </Section>
  );
}

function WatchRow(props: { expression: string; value?: string; onRemove(): void }) {
  return (
    <Box sx={panelRowSx}>
      <Typography
        sx={{ fontSize: 11.5, color: colors.accent, fontFamily: MONO_FONT, flex: '0 1 auto' }}
      >
        {props.expression}
      </Typography>
      <Typography
        title={props.value}
        sx={{
          fontSize: 11.5,
          color: colors.textSecondary,
          flex: 1,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {props.value ?? '…'}
      </Typography>
      <IconButton size="small" onClick={props.onRemove} sx={{ p: 0.25 }}>
        <Delete sx={{ fontSize: 13 }} />
      </IconButton>
    </Box>
  );
}

function WatchPanel({ list }: { list: WatchList }) {
  return (
    <Section title="Watch" sx={{ borderRight: 'none' }}>
      <InlineInput
        value={list.input}
        onChange={list.setInput}
        onSubmit={list.add}
        placeholder="Add expression…"
      />
      {list.watches.length === 0 && <EmptyHint text="No watch expressions" />}
      {list.watches.map((expression) => (
        <WatchRow
          key={expression}
          expression={expression}
          value={list.values[expression]}
          onRemove={() => list.remove(expression)}
        />
      ))}
    </Section>
  );
}

function InlineInput(props: {
  value: string;
  onChange(value: string): void;
  onSubmit(): void;
  placeholder: string;
  inputMode?: 'numeric';
}) {
  return (
    <Box sx={inlineInputSx}>
      <InputBase
        value={props.value}
        onChange={(event) => props.onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== 'Enter') return;
          event.preventDefault();
          props.onSubmit();
        }}
        placeholder={props.placeholder}
        inputProps={props.inputMode ? { inputMode: props.inputMode } : undefined}
        sx={{ flex: 1, fontSize: 11.5 }}
      />
      <IconButton size="small" onClick={props.onSubmit} sx={{ p: 0.25 }}>
        <Add sx={{ fontSize: 14 }} />
      </IconButton>
    </Box>
  );
}

function consoleLineColor(line: string): string {
  if (line.startsWith('<')) return colors.hard;
  if (line.startsWith('>')) return colors.accent;
  return colors.textSecondary;
}

function ConsoleOutput({ lines }: { lines: string[] }) {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const element = ref.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [lines.length]);
  return (
    <Box
      ref={ref}
      sx={{
        flex: 1,
        minHeight: 0,
        overflow: 'auto',
        px: 1,
        py: 0.5,
        fontFamily: MONO_FONT,
        fontSize: 11.5,
        lineHeight: 1.5,
      }}
    >
      {lines.length === 0 && (
        <Typography variant="caption" sx={{ color: colors.textMuted }}>
          Console output appears here.
        </Typography>
      )}
      {lines.map((line, index) => (
        <Box
          key={index}
          sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', color: consoleLineColor(line) }}
        >
          {line}
        </Box>
      ))}
    </Box>
  );
}

function ConsolePrompt(props: {
  value: string;
  onChange(value: string): void;
  onSubmit(): Promise<void>;
}) {
  return (
    <Box sx={promptSx}>
      <Typography sx={{ color: colors.accent, fontFamily: MONO_FONT, fontSize: 12, mr: 0.5 }}>
        &gt;
      </Typography>
      <InputBase
        value={props.value}
        onChange={(event) => props.onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== 'Enter') return;
          event.preventDefault();
          void props.onSubmit();
        }}
        placeholder="Evaluate expression"
        sx={{ flex: 1, fontSize: 12, fontFamily: MONO_FONT }}
      />
    </Box>
  );
}

function ConsolePanel({
  state,
  lines,
}: {
  state: ConsoleState;
  lines: string[];
}) {
  return (
    <Section title="Debug Console" scroll={false} sx={consoleSectionSx}>
      <ConsoleOutput lines={lines} />
      <ConsolePrompt value={state.input} onChange={state.setInput} onSubmit={state.submit} />
    </Section>
  );
}

/* --------------------------------- toolbar --------------------------------- */

function StatusChip({ status }: { status: DebugStatus }) {
  return (
    <Chip
      size="small"
      label={status}
      color={STATUS_COLOR[status]}
      variant={status === 'paused' ? 'filled' : 'outlined'}
      sx={{ ml: 0.75, height: 22, fontSize: 10.5, textTransform: 'capitalize' }}
    />
  );
}

function TransportButtons(props: {
  status: DebugStatus;
  onContinue(): void;
  onStepOver(): void;
  onStepIn(): void;
  onStepOut(): void;
  onPause(): void;
  onRestart(): void;
  onStop(): void;
}) {
  const paused = props.status === 'paused';
  const running = props.status === 'running';
  const idle = props.status === 'idle' || props.status === 'connecting';
  return (
    <>
      <DebugButton
        title="Continue (F5)"
        onClick={props.onContinue}
        disabled={!paused}
        color={colors.green}
      >
        <PlayArrow fontSize="small" />
      </DebugButton>
      <DebugButton title="Step Over (F10)" onClick={props.onStepOver} disabled={!paused}>
        <SkipNext fontSize="small" />
      </DebugButton>
      <DebugButton title="Step In (F11)" onClick={props.onStepIn} disabled={!paused}>
        <ArrowDownward fontSize="small" />
      </DebugButton>
      <DebugButton title="Step Out (Shift+F11)" onClick={props.onStepOut} disabled={!paused}>
        <ArrowUpward fontSize="small" />
      </DebugButton>
      <DebugButton title="Pause" onClick={props.onPause} disabled={!running}>
        <Pause fontSize="small" />
      </DebugButton>
      <DebugButton title="Restart" onClick={props.onRestart} disabled={idle}>
        <Replay fontSize="small" />
      </DebugButton>
      <DebugButton
        title="Stop"
        onClick={props.onStop}
        disabled={!paused && !running && props.status !== 'connecting'}
        color={colors.hard}
      >
        <Stop fontSize="small" />
      </DebugButton>
    </>
  );
}

function DebugToolbar(props: {
  status: DebugStatus;
  /** The debug client exists; before that a command would be dropped. */
  ready: boolean;
  onConnect(): void;
  onContinue(): void;
  onStepOver(): void;
  onStepIn(): void;
  onStepOut(): void;
  onPause(): void;
  onRestart(): void;
  onStop(): void;
  onClose(): void;
}) {
  const connected =
    props.status === 'paused' || props.status === 'running' || props.status === 'connecting';
  return (
    <Box sx={toolbarSx}>
      <TransportButtons
        status={props.status}
        onContinue={props.onContinue}
        onStepOver={props.onStepOver}
        onStepIn={props.onStepIn}
        onStepOut={props.onStepOut}
        onPause={props.onPause}
        onRestart={props.onRestart}
        onStop={props.onStop}
      />
      {!connected && (
        <Button
          size="small"
          variant="outlined"
          color="success"
          startIcon={<PowerSettingsNew sx={{ fontSize: 14 }} />}
          onClick={props.onConnect}
          disabled={!props.ready}
          sx={{ ml: 0.5, height: 24, fontSize: 11.5 }}
        >
          Connect
        </Button>
      )}
      <StatusChip status={props.status} />
      <Box sx={{ flex: 1 }} />
      <IconButton size="small" onClick={props.onClose} sx={{ p: 0.5 }}>
        <Close fontSize="small" />
      </IconButton>
    </Box>
  );
}

/* --------------------------------- layout ---------------------------------- */

function ErrorAlert({ message, onClose }: { message: string; onClose(): void }) {
  return (
    <Alert
      severity="error"
      onClose={onClose}
      sx={{
        borderRadius: 0,
        py: 0,
        px: 1.5,
        alignItems: 'center',
        '& .MuiAlert-message': { fontSize: 12 },
      }}
    >
      {message}
    </Alert>
  );
}

function DebugBody(props: {
  client: DebugClient | null;
  state: DebugSessionState;
  file: string;
  variables: DebugVariable[];
  selection: FrameSelection;
  breakpoints: BreakpointList;
  watches: WatchList;
  consoleState: ConsoleState;
  onError(message: string): void;
}) {
  const lines = [...props.state.console, ...props.consoleState.lines];
  return (
    <Box sx={debugGridSx}>
      <VariablesPanel
        variables={props.variables}
        client={props.client}
        loading={props.selection.loading}
        onError={props.onError}
      />
      <StackPanel
        frames={props.state.frames}
        activeFrameId={props.selection.activeFrameId}
        file={props.file}
        onSelect={props.selection.select}
      />
      <BreakpointsPanel list={props.breakpoints} results={props.state.breakpoints} />
      <WatchPanel list={props.watches} />
      <ConsolePanel state={props.consoleState} lines={lines} />
    </Box>
  );
}

/* ---------------------------------- dock ----------------------------------- */

function DebugDock({ open, problem, language, onClose }: DebugDockProps) {
  // The debug program is the editor buffer. Subscribe only while the dock is
  // open: a closed dock has no session, and typing must not re-render it or
  // rebuild the driver preview it derives from the buffer.
  const code = useProblemCode(problem, language, open);
  const session = useDebugSession({ open, problem, language, code });
  const breakpoints = useBreakpoints(
    session.client,
    session.file,
    language,
    session.state.status,
    session.lineOffset,
    session.reportError,
  );
  const watches = useWatches(session.client, session.state.status, session.state.frames);
  const consoleState = useConsole(session.client);
  const selection = useActiveFrame(session.client, session.state.frames, session.reportError);
  const [errorDismissed, setErrorDismissed] = useState(false);
  useDebugShortcuts(open, session.state.status, session.run);
  useEffect(() => setErrorDismissed(false), [session.error]);

  useDebugMarkers(language, session.state);

  if (!open) return null;

  const topFrameId = session.state.frames[0]?.id;
  const variables =
    selection.activeFrameId === topFrameId ? session.state.variables : selection.variables;
  const dismissError = () => {
    setErrorDismissed(true);
    session.clearError();
  };

  return (
    <Box sx={dockSx}>
      <DebugToolbar
        status={session.state.status}
        ready={session.client !== null}
        onConnect={() => void session.run((client) => client.connect())}
        onContinue={() => void session.run((client) => client.continue())}
        onStepOver={() => void session.run((client) => client.stepOver())}
        onStepIn={() => void session.run((client) => client.stepIn())}
        onStepOut={() => void session.run((client) => client.stepOut())}
        onPause={() => void session.run((client) => client.pause())}
        onRestart={() => {
          consoleState.reset();
          void session.restart();
        }}
        onStop={() => void session.run((client) => client.disconnect())}
        onClose={onClose}
      />
      {session.error && !errorDismissed && (
        <ErrorAlert message={session.error} onClose={dismissError} />
      )}
      <DebugBody
        client={session.client}
        state={session.state}
        file={session.file}
        variables={variables}
        selection={selection}
        breakpoints={breakpoints}
        watches={watches}
        consoleState={consoleState}
        onError={session.reportError}
      />
    </Box>
  );
}

export default memo(DebugDock);
