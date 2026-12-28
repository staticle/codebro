/**
 * The BEAM language server: Elixir and Erlang analysis in a Web Worker. It is
 * a partial LSP on the shipped AtomVM bundle.
 *
 * Advertised (and all that is proved):
 * - diagnostics: syntax for both languages; Elixir compile errors for
 *   expression buffers; Erlang `erl_lint` errors/warnings plus compiler
 *   diagnostics for a lint-clean module.
 * - completion: loaded modules, and their functions after `Module.`/`mod:`.
 *
 * Not advertised: hover and definition. The bundle has no beam files
 * (`:code.which(Enum)` is `[]`) and `Code.fetch_docs/1` aborts AtomVM, so
 * there is no documentation or cross-module source to point at.
 *
 * Known AtomVM hangs, which shape the analyzer:
 *
 * | operation                                             | result        |
 * | ----------------------------------------------------- | ------------- |
 * | `Code.eval_string`/`compile_string` of a module that emits any warning | hangs forever |
 * | `Code.compile_string` of a module with a syntax error   | hangs         |
 * | `Code.with_diagnostics/1` (even on `1 + 1`)             | hangs         |
 * | `Code.fetch_docs/1`                                    | aborts the VM |
 *
 * A hang cannot be interrupted from inside the VM: a spawned compile with a
 * 5 s `receive after` watchdog was still stuck after 30 s because the wasm
 * never yields. That is why AtomVM runs in a nested worker (`beam/client.ts`)
 * that this worker can terminate, and why Elixir module buffers are parsed
 * but never compiled: a warning would wedge the VM instead of producing a
 * diagnostic.
 */
import {
  CompletionItemKind,
  DiagnosticSeverity,
  type CompletionItem,
  type Diagnostic,
  type Position,
  type PublishDiagnosticsParams,
} from './protocol';
import { errorMessage } from '../util';
import {
  applyDocumentChange,
  handleDocumentNotification,
  handleWorkerRequest,
  logMessage,
  publishEmptyDiagnostics,
  readEditableRange,
  readOpenDocument,
  workerTransport,
} from './worker-server';
import { offsetAt } from './text';
import { BeamRuntime, type BeamDiagnostic } from './beam/client';

/** LSP MessageType: 1 error. */
const ERROR = 1;

interface OpenDocument {
  uri: string;
  languageId: string;
  text: string;
  version: number;
  /** The learner's writable span, when the editor sent it. */
  editable?: { from: number; to: number };
}

const transport = workerTransport('beam-worker');
const runtime = new BeamRuntime();

let document: OpenDocument | null = null;
/** One analysis at a time; edits that land meanwhile coalesce into one rerun. */
let running = false;
let dirty = false;

/** A line the editor's LSP panel shows. */
function log(type: number, message: string): void {
  logMessage(transport, type, message);
}

function languageOf(target: OpenDocument): 'elixir' | 'erlang' {
  return target.languageId === 'erlang' ? 'erlang' : 'elixir';
}

/* ------------------------------ diagnostics ----------------------------- */

/** BEAM diagnostics are already 0-based lines with column start/end. */
function toLspDiagnostic(found: BeamDiagnostic): Diagnostic {
  const line = Math.max(found.line, 0);
  const start = Math.max(found.character, 0);
  const end = Math.max(found.endCharacter, start + 1);
  return {
    range: { start: { line, character: start }, end: { line, character: end } },
    severity:
      found.severity === DiagnosticSeverity.Warning
        ? DiagnosticSeverity.Warning
        : DiagnosticSeverity.Error,
    source: found.source || 'beam',
    message: found.message,
  };
}

function publish(target: OpenDocument, diagnostics: Diagnostic[]): void {
  const params: PublishDiagnosticsParams = {
    uri: target.uri,
    version: target.version,
    diagnostics,
  };
  transport.notify('textDocument/publishDiagnostics', params);
}

/** The lines before `offset`: where a text slice starts in the full document. */
function lineCountBefore(text: string, offset: number): number {
  let lines = 0;
  for (let index = 0; index < offset; index += 1) {
    if (text[index] === '\n') lines += 1;
  }
  return lines;
}

function shiftDiagnosticLines(diagnostics: Diagnostic[], offset: number): Diagnostic[] {
  if (!offset) return diagnostics;
  return diagnostics.map((diagnostic) => ({
    ...diagnostic,
    range: {
      start: { ...diagnostic.range.start, line: diagnostic.range.start.line + offset },
      end: { ...diagnostic.range.end, line: diagnostic.range.end.line + offset },
    },
  }));
}

async function analyzeOnce(): Promise<void> {
  const target = document;
  if (!target) return;
  const version = target.version;
  try {
    const language = languageOf(target);
    // The Erlang preview document is not one module: the harness module and
    // the run call surround the user's module, and the linter would reject
    // the concatenation. Analyze the learner's span - it starts at a line
    // boundary - and shift the findings back into editor coordinates. The
    // Elixir scripts compose into one parseable buffer, so it analyzes whole.
    const span = language === 'erlang' ? target.editable : undefined;
    const text = span ? target.text.slice(span.from, span.to) : target.text;
    const lineOffset = span ? lineCountBefore(target.text, span.from) : 0;
    const found = await runtime.analyze(language, text);
    // A newer edit (or a close) owns the editor now; this result is stale.
    if (document !== target || document.version !== version) return;
    publish(target, shiftDiagnosticLines(found.map(toLspDiagnostic), lineOffset));
  } catch (error) {
    if (document !== target || document.version !== version) return;
    log(ERROR, `The BEAM analysis did not finish: ${errorMessage(error)}`);
    // The runtime was recycled; say so instead of silently keeping old marks.
    publish(target, [
      {
        range: { start: { line: 0, character: 0 }, end: { line: 0, character: 1 } },
        severity: DiagnosticSeverity.Warning,
        source: 'beam',
        message: `Analysis did not finish (${errorMessage(error)}); the BEAM runtime was restarted.`,
      },
    ]);
  }
}

/** Drains the latest document, one VM call at a time. */
async function pump(): Promise<void> {
  if (running) return;
  running = true;
  try {
    while (dirty) {
      dirty = false;
      await analyzeOnce();
    }
  } finally {
    running = false;
  }
}

function requestAnalysis(): void {
  dirty = true;
  void pump();
}

/* ------------------------------- documents ------------------------------ */

function openDocument(params: unknown): void {
  const read = readOpenDocument(params);
  if (!read) return;
  const languageId = (params as { textDocument?: { languageId?: unknown } })
    ?.textDocument?.languageId;
  document = {
    ...read,
    languageId: typeof languageId === 'string' ? languageId : 'elixir',
    editable: readEditableRange(params),
  };
  requestAnalysis();
}

function changeDocument(params: unknown): void {
  if (applyDocumentChange(document, params)) requestAnalysis();
}

function closeDocument(): void {
  const uri = document?.uri;
  document = null;
  dirty = false;
  if (uri) publishEmptyDiagnostics(transport, uri);
}

/* --------------------------- language features -------------------------- */

/** The identifier path before the cursor: `Enum.ma`, `lists:`, `Map`. */
function wordBefore(text: string, position: Position): string {
  const before = text.slice(0, offsetAt(text, position));
  const match = /[A-Za-z0-9_.:]+$/.exec(before);
  return match ? match[0].slice(-80) : '';
}

async function completion(params: unknown): Promise<CompletionItem[] | null> {
  if (!document) return null;
  const position = (params as { position?: Position } | undefined)?.position;
  if (!position) return null;
  try {
    const items = await runtime.complete(wordBefore(document.text, position));
    return items.map((item) => ({
      label: item.label,
      kind: item.kind === CompletionItemKind.Module ? CompletionItemKind.Module : CompletionItemKind.Function,
    }));
  } catch (error) {
    log(ERROR, `The BEAM completion did not finish: ${errorMessage(error)}`);
    return [];
  }
}

/* -------------------------------- protocol ------------------------------ */

transport.setHandlers({
  onRequest: (method, params) =>
    handleWorkerRequest(method, params, {
      initialize: () => ({
        capabilities: {
          positionEncoding: 'utf-16',
          // Full document sync; diagnostics are pushed by the server.
          textDocumentSync: { openClose: true, change: 1 },
          completionProvider: {},
        },
        serverInfo: { name: 'BEAM (AtomVM)', version: '0.1.0' },
      }),
      completion,
      // No docs chunk and no beam files: nothing to hover or jump to.
      hover: () => null,
      definition: () => [],
    }),
  onNotification: (method, params) =>
    handleDocumentNotification(method, params, {
      open: openDocument,
      change: changeDocument,
      close: closeDocument,
    }),
});
