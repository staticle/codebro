/**
 * The Rust language server, running in a Web Worker with no unkernel guest.
 *
 * It is a rust-analyzer subset built from the published `ra_ap_*` crates and
 * compiled to wasm32-wasip1 (`rust/server`), driven through the reactor host in
 * `rust/host.ts`. The worker speaks the same JSON-RPC framing as every other
 * server, so it plugs into the shared `workerTransport` /
 * `handleDocumentNotification` / `handleWorkerRequest` plumbing unchanged.
 *
 * The analysis covers one in-memory buffer: no cargo, no sysroot, no process
 * spawning. That matches the in-guest rust-analyzer's effective surface, since
 * the guest image has no Rust standard-library sources either. The in-guest
 * server stays the fallback when the worker cannot start.
 */
import {
  DiagnosticSeverity,
  type CompletionList,
  type Diagnostic,
  type Hover,
  type Location,
  type Position,
  type PublishDiagnosticsParams,
  type Range,
} from './protocol';
import { RustAnalyzer, type RustDiagnostic } from './rust/host';
import {
  applyDocumentChange,
  handleDocumentNotification,
  handleWorkerRequest,
  workerTransport,
} from './worker-server';

/** Typing settles for this long before the analysis reruns. */
const DEBOUNCE_MS = 150;

const transport = workerTransport('rust-worker');

interface OpenDocument {
  uri: string;
  text: string;
  version: number;
}

let document: OpenDocument | null = null;
let analyzerPromise: Promise<RustAnalyzer> | null = null;
let analyzer: RustAnalyzer | null = null;
let publishTimer: ReturnType<typeof setTimeout> | null = null;

function analyzerFor(): Promise<RustAnalyzer> {
  if (!analyzerPromise) {
    const load = RustAnalyzer.load();
    analyzerPromise = load;
    // A failed load must be retried by the next document, not cached forever.
    load.catch(() => {
      if (analyzerPromise === load) analyzerPromise = null;
    });
  }
  return analyzerPromise;
}

function log(message: string): void {
  console.warn(`[rust-worker] ${message}`);
}

/* ------------------------------ diagnostics ----------------------------- */

function toDiagnostic(diagnostic: RustDiagnostic): Diagnostic {
  return {
    range: diagnostic.range,
    severity: diagnostic.severity as DiagnosticSeverity | undefined,
    source: diagnostic.source,
    message: diagnostic.message,
  };
}

function publish(): void {
  if (!document || !analyzer) return;
  if (publishTimer !== null) {
    clearTimeout(publishTimer);
    publishTimer = null;
  }
  let diagnostics: RustDiagnostic[];
  try {
    diagnostics = analyzer.update(document.text);
  } catch (error) {
    log(`the Rust analyzer failed: ${error instanceof Error ? error.message : String(error)}`);
    return;
  }
  const params: PublishDiagnosticsParams = {
    uri: document.uri,
    version: document.version,
    diagnostics: diagnostics.map(toDiagnostic),
  };
  transport.notify('textDocument/publishDiagnostics', params);
}

/** Re-runs the analysis once the analyzer is loaded and typing settles. */
function schedule(delayMs: number): void {
  if (publishTimer !== null) clearTimeout(publishTimer);
  publishTimer = setTimeout(() => {
    publishTimer = null;
    void analyzerFor()
      .then((loaded) => {
        analyzer = loaded;
        publish();
      })
      .catch((error: unknown) => {
        log(`the Rust analyzer could not load: ${error instanceof Error ? error.message : String(error)}`);
      });
  }, delayMs);
}

/**
 * Runs a pending debounced analysis before answering a feature request, so
 * completion/hover/definition see the text the editor just sent (the LSP
 * client flushes its own change delay before requesting, this is the worker's).
 */
function flushPending(loaded: RustAnalyzer): void {
  analyzer = loaded;
  if (publishTimer !== null) publish();
}

/* ------------------------------ documents ------------------------------- */

function openDocument(params: unknown): void {
  const textDocument = (params as { textDocument?: Record<string, unknown> } | undefined)
    ?.textDocument;
  if (!textDocument || typeof textDocument.uri !== 'string') return;
  document = {
    uri: textDocument.uri,
    text: typeof textDocument.text === 'string' ? textDocument.text : '',
    version: typeof textDocument.version === 'number' ? textDocument.version : 1,
  };
  // Opening is not a keystroke: analyze at once.
  schedule(0);
}

function changeDocument(params: unknown): void {
  if (!applyDocumentChange(document, params)) return;
  schedule(DEBOUNCE_MS);
}

function closeDocument(): void {
  document = null;
  if (publishTimer !== null) {
    clearTimeout(publishTimer);
    publishTimer = null;
  }
  analyzer?.close();
}

/* --------------------------- language features --------------------------- */

function positionOf(params: unknown): Position {
  return (params as { position?: Position } | undefined)?.position ?? {
    line: 0,
    character: 0,
  };
}

async function completion(params: unknown): Promise<CompletionList | null> {
  if (!document) return null;
  const loaded = await analyzerFor();
  flushPending(loaded);
  if (!document) return null;
  const position = positionOf(params);
  return {
    isIncomplete: false,
    items: loaded.completion(position.line, position.character),
  };
}

async function hover(params: unknown): Promise<Hover | null> {
  if (!document) return null;
  const loaded = await analyzerFor();
  flushPending(loaded);
  if (!document) return null;
  const position = positionOf(params);
  return loaded.hover(position.line, position.character) as Hover | null;
}

async function definition(params: unknown): Promise<Location[]> {
  if (!document) return [];
  const loaded = await analyzerFor();
  flushPending(loaded);
  if (!document) return [];
  const uri = document.uri;
  const position = positionOf(params);
  const ranges = loaded.definition(position.line, position.character) as Range[];
  return ranges.map((range) => ({ uri, range }));
}

/* -------------------------------- protocol ------------------------------ */

transport.setHandlers({
  onRequest: (method, params) =>
    handleWorkerRequest(method, params, {
      initialize: () => ({
        capabilities: {
          positionEncoding: 'utf-16',
          textDocumentSync: { openClose: true, change: 1 },
          completionProvider: { resolveProvider: false, triggerCharacters: ['.', ':'] },
          hoverProvider: true,
          definitionProvider: true,
        },
        serverInfo: { name: 'Rust (worker)', version: '0.1.0' },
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
