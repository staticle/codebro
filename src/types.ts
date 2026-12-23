/** Shared contracts for every track. Do not edit without coordinating. */

export type LanguageId =
  | 'c'
  | 'cpp'
  | 'java'
  | 'kotlin'
  | 'python3'
  | 'python'
  | 'javascript'
  | 'typescript'
  | 'csharp'
  | 'go'
  | 'rust'
  | 'ruby'
  | 'php'
  | 'dart'
  | 'scala'
  | 'elixir'
  | 'erlang'
  | 'racket'
  | 'swift';

export interface LanguageDef {
  id: LanguageId;
  label: string;
  /** File extension used when the code is materialized in a worker or debugger. */
  ext: string;
}

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface TestCase {
  id: string;
  /** Raw source arguments as shown in the UI, keyed by parameter name. */
  args: Record<string, string>;
  /** Raw stdin for this case; when set it takes precedence over args. */
  stdin?: string;
  /** Expected JSON-ish output, compared after normalization. */
  expected: string;
}

interface Example {
  input: string;
  output: string;
  explanation?: string;
}

/** Per-language assets an ingested problem can carry besides its starter. */
interface LanguageProblemAssets {
  /** Language-specific statement markdown; overrides `Problem.description`. */
  markdown?: string;
  /** Reference solution in this language. */
  solution?: string;
  /** Problem-specific driver/harness code for this language. */
  driver?: string;
  /** Any other per-language parameters, preserved verbatim. */
  extra?: Record<string, unknown>;
}

export interface Problem {
  id: number;
  slug: string;
  title: string;
  /** The source set's own id (`LCP 01`, `面试题 03`), shown instead of `id`. */
  displayId?: string;
  /** The doocs set the problem came from. */
  group?: ProblemGroup;
  /** Companies that ask this problem, most frequent first. */
  companies?: string[];
  difficulty: Difficulty;
  description: string;
  examples: Example[];
  functionName: string;
  params: { name: string; type: string }[];
  /** Return type text (`int[]`, `ListNode`, ...); inferred when absent. */
  returns?: string;
  /** Inline cases; empty while a problem's cases live only in `caseFiles`. */
  testCases: TestCase[];
  /** Case pages, loaded in the background after the problem renders. */
  caseFiles?: string[];
  starter?: Partial<Record<LanguageId, string>>;
  /** Per-language markdown, solutions, driver code and extras. */
  languages?: Partial<Record<LanguageId, LanguageProblemAssets>>;
  /** Problem parameters not modeled above, preserved verbatim. */
  extra?: Record<string, unknown>;
  solved?: boolean;
}

/** The doocs problem set a problem belongs to. */
export type ProblemGroup = 'leetcode' | 'lcof' | 'lcof2' | 'lcci' | 'lcp' | 'lcs';

/** The index entry for a problem: everything the list and templates need up front. */
export interface ProblemSummary {
  id: number;
  slug: string;
  title: string;
  displayId?: string;
  group?: ProblemGroup;
  /** Companies that ask this problem, most frequent first. */
  companies?: string[];
  /** Topic tags from the source metadata (`Array`, `Dynamic Programming`, ...). */
  tags?: string[];
  /** The source's topic category (`Algorithms`, `JavaScript`, ...). */
  category?: string;
  /** Paid-only problems show a lock in the list. */
  premium?: boolean;
  difficulty: Difficulty;
  functionName: string;
  params: { name: string; type: string }[];
  returns?: string;
}

export type CaseStatus = 'pass' | 'fail' | 'error' | 'timeout';

export interface CaseResult {
  caseId: string;
  status: CaseStatus;
  input: string;
  expected?: string;
  actual?: string;
  stdout: string;
  stderr?: string;
  durationMs?: number;
}

export interface RunResult {
  status: CaseStatus;
  cases: CaseResult[];
  compileError?: string;
  durationMs: number;
}

export interface ConsoleLine {
  id: number;
  method: 'log' | 'warn' | 'error' | 'info' | 'result' | 'debug';
  text: string;
  at: number;
}

export interface EngineRunRequest {
  language: LanguageId;
  code: string;
  problem: Problem;
  cases: TestCase[];
}

export interface CodeEngine {
  readonly id: 'fast' | 'vm';
  run(req: EngineRunRequest, onLog?: (line: string) => void): Promise<RunResult>;
  /** Optional readiness probe used to disable the debug button in the UI. */
  isAvailable?(): Promise<boolean>;
}

/* ------------------------------- Debugging -------------------------------- */

export interface Breakpoint {
  file: string;
  line: number;
  condition?: string;
  logMessage?: string;
}

export interface DebugVariable {
  name: string;
  value: string;
  type?: string;
  variablesReference: number;
}

export interface DebugStackFrame {
  id: number;
  name: string;
  file?: string;
  line: number;
  column: number;
}

export type DebugStatus = 'idle' | 'connecting' | 'running' | 'paused' | 'terminated' | 'error';

/** What the adapter answered for one requested breakpoint. */
export interface DebugBreakpointState {
  line: number;
  verified: boolean;
  /** Why the adapter rejected it, e.g. the line has no executable code. */
  message?: string;
}

export interface DebugSessionState {
  status: DebugStatus;
  threadId?: number;
  frames: DebugStackFrame[];
  variables: DebugVariable[];
  console: string[];
  /** The adapter's verdicts for the last requested breakpoints. */
  breakpoints: DebugBreakpointState[];
  error?: string;
}

export interface WebSocketLike {
  send(data: string): void;
  close(): void;
  onmessage: ((ev: { data: string }) => void) | null;
  onopen: (() => void) | null;
  onerror: ((ev: unknown) => void) | null;
}

export interface DebugClientConfig {
  /** Same-origin base for the debugium bridge, e.g. "/debug". */
  baseUrl: string;
  sessionId?: string;
  language: LanguageId;
  /** Fetch-like transport for the bridge; defaults to window.fetch. */
  fetchImpl?: typeof fetch;
  /** WebSocket factory for the bridge; defaults to window.WebSocket. */
  wsFactory?: (url: string) => WebSocketLike;
}

export interface DebugClient {
  /**
   * Starts loading the backend's runtime before `connect`, so the work
   * overlaps with the user reading the dock. Best effort: transports without
   * a separable startup do nothing.
   */
  prewarm(): void;
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  setBreakpoints(file: string, breakpoints: Breakpoint[]): Promise<void>;
  continue(): Promise<void>;
  pause(): Promise<void>;
  stepOver(): Promise<void>;
  stepIn(): Promise<void>;
  stepOut(): Promise<void>;
  runToCursor(file: string, line: number): Promise<void>;
  evaluate(expression: string): Promise<string>;
  variables(frameId: number): Promise<DebugVariable[]>;
  subscribe(listener: (state: DebugSessionState) => void): () => void;
  state(): DebugSessionState;
}
