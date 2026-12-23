/**
 * The PHP language server that runs in a Web Worker with no unkernel guest.
 *
 * It parses the buffer with nikic/php-parser inside the already-vendored
 * php-wasm runtime (the same build the fast PHP runner uses), so the editor
 * gets real PHP syntax diagnostics with messages and positions, plus AST-based
 * completion, hover and definition for names in the buffer. It speaks the
 * standard worker-server protocol, so the page reuses JsonRpcTransport and
 * LspClient unchanged.
 *
 * The full phpactor server still runs in the guest for what this cannot do
 * (builtin and project-wide symbol resolution); `start.ts` keeps it as the
 * fallback for when the worker cannot start.
 *
 * php-wasm runs one program at a time, so every analysis goes through one
 * promise chain (`enqueue`): diagnostics are debounced and coalesced (only the
 * newest version is published), and feature requests queue behind them in the
 * order the editor sent them.
 */
import { runtimeLoadError } from '../fast/assets';
import {
  loadPhpRuntime,
  outputText,
  PHP_WASM_MODULE,
  type PhpRuntime,
} from '../fast/php-runtime';
import {
  analyzerProgram,
  parseAnalyzerOutput,
  prepareSource,
  type PhpAnalyzerResult,
  type PhpTask,
} from './php/analyzer';
import {
  byteOffsetAt,
  documentPositions,
  toCompletionItems,
  toDefinition,
  toDiagnostics,
  toHover,
  type DocumentPositions,
} from './php/features';
import { PARSER_FILES, PARSER_ROOT, parserDirectories } from './php/parser-source';
import {
  DiagnosticSeverity,
  type CompletionItem,
  type Diagnostic,
  type Hover,
  type Location,
  type Position,
  type PublishDiagnosticsParams,
} from './protocol';
import {
  applyDocumentChange,
  handleDocumentNotification,
  handleWorkerRequest,
  workerTransport,
} from './worker-server';

/** A keystroke should not pay for a parse; the last edit wins. */
const DEBOUNCE_MS = 150;

interface OpenDocument {
  uri: string;
  text: string;
  version: number;
}

/** php-wasm's filesystem surface; `PhpRuntime` only types what the runner needs. */
interface PhpFilesystem {
  mkdir(path: string): Promise<unknown>;
  writeFile(path: string, data: string | Uint8Array): Promise<unknown>;
}

type AnalyzerRuntime = PhpRuntime & PhpFilesystem;

const transport = workerTransport('php-worker');

let document: OpenDocument | null = null;
let publishTimer: ReturnType<typeof setTimeout> | null = null;
/** The runtime with the parser tree written into it; loaded once per worker. */
let parserReady: Promise<AnalyzerRuntime> | null = null;
/** One php-wasm program at a time: the runtime is a single PHP process. */
let chain: Promise<unknown> = Promise.resolve();

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * Serializes analyses on the shared runtime. The chain swallows rejections so
 * one failed run does not poison every later one.
 */
function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = chain.then(task, task);
  chain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

/* -------------------------------- runtime -------------------------------- */

/** Loads php-wasm and writes the vendored parser classes into it, once. */
function analyzerRuntime(): Promise<AnalyzerRuntime> {
  if (!parserReady) {
    const load = (async (): Promise<AnalyzerRuntime> => {
      let runtime: PhpRuntime;
      try {
        runtime = await loadPhpRuntime();
      } catch (error) {
        throw new Error(runtimeLoadError('PHP (php-wasm)', PHP_WASM_MODULE, error));
      }
      const filesystem = runtime as AnalyzerRuntime;
      // The parser tree is small and fixed: write it once, then every run
      // autoloads classes from MEMFS.
      for (const directory of parserDirectories()) {
        await filesystem.mkdir(directory).catch(() => undefined);
      }
      await Promise.all(
        PARSER_FILES.map(([path, source]) => filesystem.writeFile(`${PARSER_ROOT}/${path}`, source)),
      );
      return filesystem;
    })();
    parserReady = load;
    load.catch(() => {
      if (parserReady === load) parserReady = null;
    });
  }
  return parserReady;
}

/** Runs one analyzer program and returns its JSON answer. */
async function runAnalyzer(
  source: string,
  task: PhpTask,
  position = -1,
): Promise<PhpAnalyzerResult | null> {
  const runtime = await analyzerRuntime();
  let output = '';
  let stderr = '';
  runtime.onoutput = (event) => {
    output += outputText(event);
  };
  runtime.onerror = (event) => {
    stderr += outputText(event);
  };
  try {
    await runtime.run(analyzerProgram(source, task, position));
  } finally {
    runtime.onoutput = null;
    runtime.onerror = null;
  }
  if (stderr.trim()) console.warn(`[php-worker] ${stderr.trim()}`);
  return parseAnalyzerOutput(output);
}

/* ------------------------------ diagnostics ----------------------------- */

/** A publish for the analyzed document, empty list included (a valid file clears). */
function publish(target: OpenDocument, diagnostics: Diagnostic[]): void {
  const params: PublishDiagnosticsParams = {
    uri: target.uri,
    version: target.version,
    diagnostics,
  };
  transport.notify('textDocument/publishDiagnostics', params);
}

/** An analyzer failure is shown in the panel instead of leaving it blank. */
function publishFailure(error: unknown): void {
  const target = document;
  if (!target) return;
  const message = `The PHP analyzer could not run: ${errorMessage(error)}`;
  transport.notify('window/logMessage', { type: 1, message });
  publish(target, [
    {
      range: { start: { line: 0, character: 0 }, end: { line: 0, character: 0 } },
      severity: DiagnosticSeverity.Error,
      source: 'php',
      message,
    },
  ]);
}

/** Whether the analyzed document is still the open one, unchanged. */
function isCurrent(target: OpenDocument, version: number): boolean {
  return document === target && target.version === version;
}

/** Parses the current document and publishes its diagnostics. */
async function publishDiagnostics(): Promise<void> {
  const target = document;
  if (!target) return;
  // Captured once: a change mutates the document in place while a run awaits.
  const { text, version } = target;
  let diagnostics: Diagnostic[];
  try {
    const prepared = prepareSource(text);
    const result = await runAnalyzer(prepared.text, 'diagnostics');
    if (!result) throw new Error('no analysis result');
    diagnostics = toDiagnostics(result, documentPositions(text, prepared));
  } catch (error) {
    // A newer buffer already has its own publish queued: this one's failure
    // says nothing about it.
    if (!isCurrent(target, version)) return;
    publishFailure(error);
    return;
  }
  // A newer version arrived while this one parsed: its own publish is queued,
  // so this (older) result is dropped instead of flashing stale squiggles.
  if (!isCurrent(target, version)) return;
  publish(target, diagnostics);
}

/** Schedules one diagnostics publish for the latest edit. */
function schedulePublish(): void {
  if (publishTimer !== null) clearTimeout(publishTimer);
  publishTimer = setTimeout(() => {
    publishTimer = null;
    void enqueue(publishDiagnostics);
  }, DEBOUNCE_MS);
}

/* ------------------------------ language features ----------------------- */

function readPosition(params: unknown): Position | null {
  const position = (params as { position?: Position } | undefined)?.position;
  if (!position || typeof position.line !== 'number' || typeof position.character !== 'number') {
    return null;
  }
  return position;
}

/**
 * Runs `feature` against the current document at `position`, in the same
 * single-flight chain as diagnostics: the buffer it sees is the latest text
 * the editor sent, never a stale one.
 */
function feature<T>(
  position: Position,
  task: PhpTask,
  convert: (result: PhpAnalyzerResult, positions: DocumentPositions, uri: string) => T,
): Promise<T | null> {
  return enqueue(async () => {
    const target = document;
    if (!target) return null;
    const { text, uri } = target;
    const prepared = prepareSource(text);
    const positions = documentPositions(text, prepared);
    const result = await runAnalyzer(
      prepared.text,
      task,
      byteOffsetAt(positions, position),
    );
    return result ? convert(result, positions, uri) : null;
  });
}

function completion(params: unknown): Promise<CompletionItem[] | null> {
  const position = readPosition(params);
  if (!position) return Promise.resolve(null);
  return feature(position, 'completion', (result) => toCompletionItems(result));
}

function hover(params: unknown): Promise<Hover | null> {
  const position = readPosition(params);
  if (!position) return Promise.resolve(null);
  return feature(position, 'hover', toHover);
}

function definition(params: unknown): Promise<Location[] | null> {
  const position = readPosition(params);
  if (!position) return Promise.resolve(null);
  return feature(position, 'definition', (result, positions, uri) =>
    toDefinition(result, positions, uri),
  );
}

/* -------------------------------- documents ----------------------------- */

function openDocument(params: unknown): void {
  const textDocument = (params as { textDocument?: Record<string, unknown> } | undefined)
    ?.textDocument;
  if (!textDocument || typeof textDocument.uri !== 'string') return;
  document = {
    uri: textDocument.uri,
    text: typeof textDocument.text === 'string' ? textDocument.text : '',
    version: typeof textDocument.version === 'number' ? textDocument.version : 1,
  };
  schedulePublish();
}

function changeDocument(params: unknown): void {
  if (applyDocumentChange(document, params)) schedulePublish();
}

function closeDocument(): void {
  const uri = document?.uri;
  document = null;
  if (publishTimer !== null) {
    clearTimeout(publishTimer);
    publishTimer = null;
  }
  // LSP: a closed document's diagnostics are cleared by an empty publish.
  if (uri) transport.notify('textDocument/publishDiagnostics', { uri, diagnostics: [] });
}

/* -------------------------------- protocol ------------------------------ */

transport.setHandlers({
  onRequest: (method, params) =>
    handleWorkerRequest(method, params, {
      initialize: () => ({
        capabilities: {
          positionEncoding: 'utf-16',
          // Full document sync; diagnostics are pushed on open and change.
          textDocumentSync: { openClose: true, change: 1 },
          completionProvider: { triggerCharacters: ['$'] },
          hoverProvider: true,
          definitionProvider: true,
        },
        serverInfo: { name: 'PHP (php-parser)', version: '0.1.0' },
      }),
      completion,
      hover,
      definition,
    }),
  onNotification: (method, params) =>
    handleDocumentNotification(method, params, {
      open: openDocument,
      change: changeDocument,
      close: closeDocument,
    }),
});
