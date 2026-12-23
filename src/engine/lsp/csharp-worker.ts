/**
 * The C# language server, running in a Web Worker with no unkernel guest:
 * the Roslyn compiler API from the .NET wasm runtime the C# runner already
 * uses, behind the fixed analyzer wrapper in `./csharp/`.
 *
 * The worker speaks the same JSON-RPC framing as every other server, so the
 * page reuses JsonRpcTransport and LspClient unchanged. The heavy .NET runtime
 * boots lazily on the first analyzer call (initialize answers immediately) and
 * then stays warm for the worker's lifetime.
 *
 * Analyzer calls are single-flight: the wasm runtime runs one request at a
 * time, so requests queue, and diagnostics for a superseded document version
 * are dropped instead of published. Keystrokes debounce before they enqueue a
 * compile; feature requests flush through the same queue.
 */
import type {
  CompletionItem,
  CompletionItemKind,
  CompletionList,
  Diagnostic,
  DiagnosticSeverity,
  Hover,
  Location,
  Position,
  PublishDiagnosticsParams,
} from './protocol';
import {
  applyDocumentChange,
  handleDocumentNotification,
  handleWorkerRequest,
  workerTransport,
} from './worker-server';
import {
  runAnalyzer,
  type AnalyzerCompletionItem,
  type AnalyzerDiagnostic,
  type AnalyzerKind,
  type AnalyzerReply,
} from './csharp/analyzer';

interface OpenDocument {
  uri: string;
  text: string;
  version: number;
}

/** A keystroke should not pay for a Roslyn compile; the last one wins. */
const DIAGNOSTICS_DELAY_MS = 500;

let document: OpenDocument | null = null;
let publishTimer: ReturnType<typeof setTimeout> | null = null;
/** One analyzer call at a time: the .NET runtime answers one request. */
let queue: Promise<unknown> = Promise.resolve();

const transport = workerTransport('csharp-worker');

/** Runs `task` after every previously queued analyzer call settles. */
function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task);
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function positionOf(params: unknown): Position {
  const position = (params as { position?: Position } | undefined)?.position;
  return {
    line: typeof position?.line === 'number' ? position.line : 0,
    character: typeof position?.character === 'number' ? position.character : 0,
  };
}

/** Runs one feature request against the current document text. */
function analyze(kind: AnalyzerKind, position?: Position): Promise<AnalyzerReply | null> {
  return enqueue(async () => {
    const doc = document;
    if (!doc) return null;
    return runAnalyzer({
      kind,
      code: doc.text,
      uri: doc.uri,
      ...(position ? { position } : {}),
    });
  });
}

/* ------------------------------ diagnostics ----------------------------- */

function toDiagnostic(diagnostic: AnalyzerDiagnostic): Diagnostic {
  return {
    range: {
      start: { line: diagnostic.line, character: diagnostic.character },
      end: { line: diagnostic.endLine, character: diagnostic.endCharacter },
    },
    severity: diagnostic.severity as DiagnosticSeverity,
    code: diagnostic.code,
    source: 'roslyn',
    message: diagnostic.message,
  };
}

function scheduleDiagnostics(delay: number): void {
  if (publishTimer !== null) clearTimeout(publishTimer);
  publishTimer = setTimeout(() => {
    publishTimer = null;
    void publishDiagnostics();
  }, delay);
}

/**
 * Compiles the open document and publishes. A compile that finishes after the
 * document changed is dropped: the newer change already scheduled its own.
 */
async function publishDiagnostics(): Promise<void> {
  const doc = document;
  if (!doc) return;
  const version = doc.version;
  try {
    const reply = await enqueue(async () => {
      const current = document;
      if (!current || current.version !== version) return null;
      const result = await runAnalyzer({
        kind: 'diagnostics',
        code: current.text,
        uri: current.uri,
      });
      return document && document.version === version ? result : null;
    });
    if (!reply || reply.kind !== 'diagnostics' || !document) return;
    const params: PublishDiagnosticsParams = {
      uri: document.uri,
      version: document.version,
      diagnostics: reply.diagnostics.map(toDiagnostic),
    };
    transport.notify('textDocument/publishDiagnostics', params);
  } catch (error) {
    // Keep the last diagnostics, but say why they stopped updating.
    transport.notify('window/logMessage', {
      type: 1,
      message: `C# analyzer: ${error instanceof Error ? error.message : String(error)}`,
    });
  }
}

/* --------------------------- language features -------------------------- */

function toCompletionItem(item: AnalyzerCompletionItem): CompletionItem {
  return {
    label: item.label,
    ...(item.kind !== undefined ? { kind: item.kind as CompletionItemKind } : {}),
    ...(item.detail ? { detail: item.detail } : {}),
  };
}

function completion(params: unknown): Promise<CompletionList | null> {
  const position = positionOf(params);
  return analyze('completion', position).then((reply) =>
    reply?.kind === 'completion'
      ? { isIncomplete: false, items: reply.items.map(toCompletionItem) }
      : null,
  );
}

function hover(params: unknown): Promise<Hover | null> {
  const position = positionOf(params);
  return analyze('hover', position).then((reply) => {
    if (reply?.kind !== 'hover' || !reply.contents) return null;
    const range =
      reply.startLine !== undefined &&
      reply.startCharacter !== undefined &&
      reply.endLine !== undefined &&
      reply.endCharacter !== undefined
        ? {
            start: { line: reply.startLine, character: reply.startCharacter },
            end: { line: reply.endLine, character: reply.endCharacter },
          }
        : undefined;
    return {
      contents: { kind: 'markdown', value: `\`\`\`csharp\n${reply.contents}\n\`\`\`` },
      ...(range ? { range } : {}),
    };
  });
}

function definition(params: unknown): Promise<Location[]> {
  const position = positionOf(params);
  return analyze('definition', position).then((reply) => {
    if (reply?.kind !== 'definition') return [];
    return reply.locations.map((location) => ({
      uri:
        location.uri.startsWith('file:') || location.uri.startsWith('/')
          ? location.uri
          : (document?.uri ?? location.uri),
      range: {
        start: { line: location.startLine, character: location.startCharacter },
        end: { line: location.endLine, character: location.endCharacter },
      },
    }));
  });
}

/* -------------------------------- documents ----------------------------- */

interface TextDocumentParams {
  uri?: unknown;
  text?: unknown;
  version?: unknown;
}

/** The opened document's uri, text and version, or null for a malformed didOpen. */
function readTextDocument(
  params: unknown,
): { uri: string; text: string; version: number } | null {
  const textDocument = (params as { textDocument?: TextDocumentParams } | undefined)?.textDocument;
  if (!textDocument || typeof textDocument.uri !== 'string') return null;
  return {
    uri: textDocument.uri,
    text: typeof textDocument.text === 'string' ? textDocument.text : '',
    version: typeof textDocument.version === 'number' ? textDocument.version : 1,
  };
}

function openDocument(params: unknown): void {
  const opened = readTextDocument(params);
  if (!opened) return;
  document = opened;
  void publishDiagnostics();
}

function changeDocument(params: unknown): void {
  if (applyDocumentChange(document, params)) scheduleDiagnostics(DIAGNOSTICS_DELAY_MS);
}

function closeDocument(): void {
  document = null;
  if (publishTimer !== null) {
    clearTimeout(publishTimer);
    publishTimer = null;
  }
}

/* -------------------------------- protocol ------------------------------ */

transport.setHandlers({
  onRequest: (method, params) =>
    handleWorkerRequest(method, params, {
      initialize: () => ({
        capabilities: {
          positionEncoding: 'utf-16',
          textDocumentSync: { openClose: true, change: 1 },
          completionProvider: { resolveProvider: false, triggerCharacters: ['.'] },
          hoverProvider: true,
          definitionProvider: true,
        },
        serverInfo: { name: 'C# (Roslyn, worker)', version: '0.1.0' },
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
