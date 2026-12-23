/**
 * Messages between the page and a debug adapter worker.
 *
 * The adapter runs inside a Web Worker next to the wasm runtime it debugs, so
 * this channel carries whole DAP messages as structured JSON instead of the
 * Content-Length framed bytes an out-of-process adapter would write to stdio.
 */
import type { LanguageId } from '../../../types';
import type { DapEvent, DapRequest, DapResponse } from '../protocol';

/** First message: which language to load and the stopped-mode mailbox. */
interface AdapterInit {
  type: 'init';
  language: LanguageId;
  /** Int32 mailbox header, see `control.ts`. */
  control: SharedArrayBuffer;
  /** UTF-8 JSON payload area for requests written while stopped. */
  data: SharedArrayBuffer;
}

/** Main thread -> adapter worker. */
export type AdapterInbound =
  | AdapterInit
  | { type: 'dap'; message: DapRequest }
  | { type: 'prewarm'; code?: string }
  | { type: 'dispose' };

/** Adapter worker -> main thread. */
export type AdapterOutbound =
  | { type: 'dap'; message: DapResponse | DapEvent }
  | { type: 'log'; line: string };
