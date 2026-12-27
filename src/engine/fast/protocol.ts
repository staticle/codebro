/** Message protocol shared by the fast engine's main thread and its workers. */

import type { ParamSpec, ValueType } from '../driver';

export type LogMethod = 'log' | 'warn' | 'error' | 'info';

export interface HarnessCase {
  caseId: string;
  /** Positional arguments, already parsed from the TestCase's raw arg strings. */
  args: unknown[];
}

export interface CaseOutcome {
  caseId: string;
  /** Whether the user code ran to completion for this case. */
  ok: boolean;
  /** Serialized return value (JSON text when possible). */
  actual?: string;
  /** Error message when ok is false. */
  error?: string;
  stdout: string;
  stderr?: string;
  durationMs?: number;
}

export interface MainToWorker {
  type: 'run';
  runId: number;
  language: 'javascript' | 'typescript' | 'python' | 'ruby' | 'php' | 'dart' | 'swift' | 'scala' | 'c' | 'cpp' | 'kotlin' | 'rust' | 'go' | 'elixir' | 'java' | 'csharp' | 'erlang' | 'racket';
  /** User source. TypeScript has already been transpiled by the main thread. */
  code: string;
  functionName: string;
  cases: HarnessCase[];
  /** The problem's parameter types; node-shaped languages convert args with them. */
  params?: ParamSpec[];
  /** The return type; node-shaped languages encode results with it. */
  returns?: ValueType;
}

export type WorkerToMain =
  | { type: 'executing' }
  | { type: 'caseStart'; caseId: string }
  | { type: 'log'; method: LogMethod; text: string; caseId?: string }
  | { type: 'case'; outcome: CaseOutcome }
  | { type: 'compileError'; message: string }
  | { type: 'done'; runId: number };

/** Minimal typed view of a dedicated worker's global scope. */
export interface WorkerScope {
  postMessage(message: WorkerToMain): void;
  onmessage: ((event: MessageEvent<MainToWorker>) => void) | null;
}
