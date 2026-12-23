/**
 * Typed subset of the Debug Adapter Protocol (DAP) as spoken through the
 * debugium bridge. The bridge wraps every DAP message in a session envelope
 * and broadcasts responses to all attached clients, so consumers must match
 * responses by `command` + `request_seq` rather than assuming exclusivity.
 */

interface DapSource {
  name?: string;
  path?: string;
  sourceReference?: number;
}

export interface DapStackFrame {
  id: number;
  name: string;
  source?: DapSource;
  line: number;
  column: number;
  endLine?: number;
  endColumn?: number;
}

export interface DapScope {
  name: string;
  presentationHint?: string;
  variablesReference: number;
  expensive: boolean;
  namedVariables?: number;
  indexedVariables?: number;
}

export interface DapVariable {
  name: string;
  value: string;
  type?: string;
  variablesReference: number;
  evaluateName?: string;
}

export interface DapThread {
  id: number;
  name: string;
}

export interface DapBreakpoint {
  id?: number;
  verified: boolean;
  message?: string;
  source?: DapSource;
  line?: number;
}

export interface DapRequest {
  seq: number;
  type: 'request';
  command: string;
  arguments?: Record<string, unknown>;
}

export interface DapResponse {
  seq: number;
  type: 'response';
  request_seq: number;
  success: boolean;
  command: string;
  message?: string;
  body?: unknown;
}

export interface DapEvent {
  /** Synthetic bridge events may omit the DAP sequence number. */
  seq?: number;
  type: 'event';
  event: string;
  body?: unknown;
}

export type DapMessage = DapResponse | DapEvent;

/** Frame sent by the bridge: `{ session_id, msg }`. */
export interface BridgeServerFrame {
  session_id?: string;
  msg?: DapMessage;
}

/** Frame accepted by the bridge: `{ session_id, command, arguments }`. */
export interface BridgeClientFrame {
  session_id: string;
  command: string;
  arguments?: Record<string, unknown>;
  /** Echoed as `request_seq` by adapters that honour client sequence ids. */
  seq?: number;
}

export interface DapCapabilities {
  supportsConfigurationDoneRequest?: boolean;
  supportsSetVariable?: boolean;
  supportsEvaluateForHovers?: boolean;
  supportsTerminateRequest?: boolean;
  exceptionBreakpointFilters?: { filter: string; label: string; default?: boolean }[];
}

export interface DapStackTraceBody {
  stackFrames: DapStackFrame[];
  totalFrames?: number;
}

export interface DapScopesBody {
  scopes: DapScope[];
}

export interface DapVariablesBody {
  variables: DapVariable[];
}

export interface DapEvaluateBody {
  result: string;
  type?: string;
  variablesReference: number;
}

export interface DapThreadsBody {
  threads: DapThread[];
}

export interface DapSetBreakpointsBody {
  breakpoints: DapBreakpoint[];
}

export interface DapStoppedEventBody {
  reason: string;
  description?: string;
  threadId?: number;
  allThreadsStopped?: boolean;
  preserveFocusHint?: boolean;
  text?: string;
  /** Breakpoints this stop hit; absent for stops the adapter raises itself. */
  hitBreakpointIds?: number[];
}

export interface DapOutputEventBody {
  category?: string;
  output: string;
  variablesReference?: number;
  source?: DapSource;
  line?: number;
}

export function isDapResponse(message: DapMessage): message is DapResponse {
  return message.type === 'response';
}

export function isDapEvent(message: DapMessage): message is DapEvent {
  return message.type === 'event';
}
