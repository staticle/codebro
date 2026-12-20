/**
 * The TypeScript/JavaScript language server, running in a Web Worker with no
 * unkernel guest: the TypeScript compiler's language service over an in-memory
 * file system.
 *
 * The worker speaks the same JSON-RPC messages and Content-Length framing as
 * the in-guest servers, so the page reuses JsonRpcTransport and LspClient
 * unchanged. What changes is the cost: this runs at native browser speed and
 * needs no VM boot, guest RAM or distro image. The in-guest tsgo server stays
 * as the fallback for a browser where the worker cannot start.
 *
 * The compiler and every lib.*.d.ts are bundled at build time, so the server
 * works offline and needs no fetch step; the worker chunk loads only when the
 * editor opens a TypeScript or JavaScript buffer.
 */
import * as ts from 'typescript';
import {
  CompletionItemKind,
  DiagnosticSeverity,
  type CompletionItem,
  type CompletionList,
  type Diagnostic,
  type Hover,
  type Location,
  type Position,
  type PublishDiagnosticsParams,
  type Range,
} from './protocol';
import {
  applyDocumentChange,
  handleDocumentNotification,
  handleWorkerRequest,
  workerTransport,
} from './worker-server';

/**
 * The compiler's lib files, bundled as raw text (lib.es5.d.ts, ...). Only the
 * `lib.es2022.full` reference closure is included (63 files, ~2.3 MiB): the
 * full set adds ~0.7 MiB the language service never reads. The worker e2e and
 * the first-diagnostic path fail loudly if a TypeScript upgrade changes that
 * closure, which is the signal to regenerate the exclusion list.
 */
const libModules = import.meta.glob(
  [
    '../../../node_modules/typescript/lib/lib.*.d.ts',
    '!../../../node_modules/typescript/lib/lib.es20{16,17,18,19,20,21}.full.d.ts',
    '!../../../node_modules/typescript/lib/lib.es20{23,24}.*.d.ts',
    '!../../../node_modules/typescript/lib/lib.es20{23,24}.d.ts',
    '!../../../node_modules/typescript/lib/lib.esnext.*.d.ts',
    '!../../../node_modules/typescript/lib/lib.esnext.d.ts',
    '!../../../node_modules/typescript/lib/lib.es6.d.ts',
    '!../../../node_modules/typescript/lib/lib.webworker.d.ts',
    '!../../../node_modules/typescript/lib/lib.webworker.asynciterable.d.ts',
    '!../../../node_modules/typescript/lib/lib.webworker.iterable.d.ts',
  ],
  { query: '?raw', import: 'default', eager: true },
) as Record<string, string>;

/**
 * The base options for both languages. `types: []` keeps the service from
 * looking for @types packages the browser cannot see. `skipLibCheck` skips
 * type checking the bundled lib files, which are trusted: it cuts the cold
 * semantic pass roughly in half.
 */
const BASE_OPTIONS: ts.CompilerOptions = {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  allowJs: true,
  checkJs: true,
  noEmit: true,
  types: [],
  skipLibCheck: true,
};

/**
 * TypeScript is checked strictly. JavaScript keeps checkJs's semantic checks
 * but not strict's TypeScript-only ones: in a plain JS buffer, implicit-any
 * and strict-null errors are noise, since JS has no annotations to fix them
 * with. TypeScript's suggestion diagnostics (JSDoc migrations, refactor hints)
 * are TypeScript advice too, so JS does not receive them.
 *
 * The two objects are stable: the service compares compiler options between
 * calls, and a fresh object on every call would look like a config change.
 */
const TYPESCRIPT_OPTIONS: ts.CompilerOptions = { ...BASE_OPTIONS, strict: true };
const JAVASCRIPT_OPTIONS: ts.CompilerOptions = { ...BASE_OPTIONS, strict: false };

function compilerOptionsFor(languageId: string): ts.CompilerOptions {
  return languageId === 'javascript' ? JAVASCRIPT_OPTIONS : TYPESCRIPT_OPTIONS;
}

/** True for the JS buffer: checkJs without strict, and no TS suggestions. */
function isJavaScript(): boolean {
  return document?.languageId === 'javascript';
}

interface OpenDocument {
  uri: string;
  path: string;
  languageId: string;
  text: string;
  version: number;
}

const libFiles = new Map<string, string>();
for (const [path, text] of Object.entries(libModules)) {
  libFiles.set(`/lib/${path.slice(path.lastIndexOf('/') + 1)}`, text);
}

/**
 * Lib source files are version-stable and shared across services. The registry
 * keeps their parsed ASTs, so a new service (a language switch) does not
 * re-parse the whole standard library.
 */
const registry = ts.createDocumentRegistry();

let document: OpenDocument | null = null;
let service: ts.LanguageService | null = null;
let publishTimer: ReturnType<typeof setTimeout> | null = null;

const transport = workerTransport('ts-worker');

/* ------------------------------ documents ------------------------------- */

function uriToPath(uri: string): string {
  try {
    return decodeURIComponent(new URL(uri).pathname);
  } catch {
    return '/work/solution.ts';
  }
}

function pathToUri(path: string): string {
  return `file://${path.split('/').map(encodeURIComponent).join('/')}`;
}

/** The language service host: the open buffer plus the bundled lib files. */
function createService(): ts.LanguageService {
  const host: ts.LanguageServiceHost = {
    getScriptFileNames: () => (document ? [document.path] : []),
    // Lib versions must not follow the buffer's version, or every keystroke
    // would look like a change to all 63 lib files.
    getScriptVersion: (name) =>
      document && name === document.path ? String(document.version) : '0',
    getScriptSnapshot: (name) => {
      const text = textOf(name);
      return text === undefined ? undefined : ts.ScriptSnapshot.fromString(text);
    },
    getCurrentDirectory: () => '/work',
    getCompilationSettings: () => compilerOptionsFor(document?.languageId ?? 'typescript'),
    getDefaultLibFileName: (options) => `/lib/${ts.getDefaultLibFileName(options)}`,
    fileExists: (name) => textOf(name) !== undefined,
    readFile: (name) => textOf(name),
    readDirectory: () => [],
    directoryExists: (dir) => dir === '/' || dir === '/work' || dir === '/lib',
    getDirectories: () => [],
  };
  return ts.createLanguageService(host, registry);
}

function textOf(path: string): string | undefined {
  if (document && path === document.path) return document.text;
  return libFiles.get(path);
}

function openDocument(params: unknown): void {
  const textDocument = (params as { textDocument?: Record<string, unknown> } | undefined)
    ?.textDocument;
  if (!textDocument || typeof textDocument.uri !== 'string') return;
  document = {
    uri: textDocument.uri,
    path: uriToPath(textDocument.uri),
    languageId: typeof textDocument.languageId === 'string' ? textDocument.languageId : 'typescript',
    text: typeof textDocument.text === 'string' ? textDocument.text : '',
    version: typeof textDocument.version === 'number' ? textDocument.version : 1,
  };
  service = createService();
  publish();
}

function changeDocument(params: unknown): void {
  if (applyDocumentChange(document, params)) schedulePublish();
}

/* ------------------------------ diagnostics ----------------------------- */

function severityOf(category: ts.DiagnosticCategory): DiagnosticSeverity {
  switch (category) {
    case ts.DiagnosticCategory.Error:
      return DiagnosticSeverity.Error;
    case ts.DiagnosticCategory.Warning:
      return DiagnosticSeverity.Warning;
    case ts.DiagnosticCategory.Suggestion:
      return DiagnosticSeverity.Hint;
    default:
      return DiagnosticSeverity.Information;
  }
}

function rangeOf(script: ts.SourceFile | undefined, span: ts.TextSpan | undefined): Range {
  const start = span?.start ?? 0;
  const length = span?.length ?? 0;
  const from = script ? ts.getLineAndCharacterOfPosition(script, start) : { line: 0, character: 0 };
  const to = script
    ? ts.getLineAndCharacterOfPosition(script, start + length)
    : { line: 0, character: 0 };
  return {
    start: { line: from.line, character: from.character },
    end: { line: to.line, character: to.character },
  };
}

function collectDiagnostics(): Diagnostic[] {
  if (!service || !document) return [];
  const script = service.getProgram()?.getSourceFile(document.path);
  const found = [
    ...service.getSyntacticDiagnostics(document.path),
    ...service.getSemanticDiagnostics(document.path),
    ...(isJavaScript() ? [] : service.getSuggestionDiagnostics(document.path)),
  ];
  return found.map((diagnostic) => ({
    range: rangeOf(script, { start: diagnostic.start ?? 0, length: diagnostic.length ?? 0 }),
    severity: severityOf(diagnostic.category),
    code: diagnostic.code,
    source: 'typescript',
    message: ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'),
  }));
}

function publish(): void {
  if (!document) return;
  if (publishTimer !== null) {
    clearTimeout(publishTimer);
    publishTimer = null;
  }
  const params: PublishDiagnosticsParams = {
    uri: document.uri,
    version: document.version,
    diagnostics: collectDiagnostics(),
  };
  transport.notify('textDocument/publishDiagnostics', params);
}

/** A keystroke should not pay for a full program rebuild; the last one wins. */
function schedulePublish(): void {
  if (publishTimer !== null) clearTimeout(publishTimer);
  publishTimer = setTimeout(publish, 150);
}

/* ------------------------------ language features ----------------------- */

function offsetAt(position: Position): number {
  if (!document) return 0;
  const lines = document.text.split('\n');
  const line = Math.min(Math.max(position.line, 0), Math.max(lines.length - 1, 0));
  let offset = 0;
  for (let index = 0; index < line; index += 1) offset += lines[index].length + 1;
  return Math.min(document.text.length, offset + Math.max(position.character, 0));
}

/** The editor's completion icons, keyed by the compiler's element kinds. */
const COMPLETION_KINDS: Partial<Record<ts.ScriptElementKind, CompletionItemKind>> = {
  [ts.ScriptElementKind.memberFunctionElement]: CompletionItemKind.Method,
  [ts.ScriptElementKind.memberGetAccessorElement]: CompletionItemKind.Method,
  [ts.ScriptElementKind.memberSetAccessorElement]: CompletionItemKind.Method,
  [ts.ScriptElementKind.constructorImplementationElement]: CompletionItemKind.Method,
  [ts.ScriptElementKind.functionElement]: CompletionItemKind.Function,
  [ts.ScriptElementKind.callSignatureElement]: CompletionItemKind.Function,
  [ts.ScriptElementKind.memberVariableElement]: CompletionItemKind.Property,
  [ts.ScriptElementKind.memberAccessorVariableElement]: CompletionItemKind.Field,
  [ts.ScriptElementKind.variableElement]: CompletionItemKind.Variable,
  [ts.ScriptElementKind.localVariableElement]: CompletionItemKind.Variable,
  [ts.ScriptElementKind.parameterElement]: CompletionItemKind.Variable,
  [ts.ScriptElementKind.letElement]: CompletionItemKind.Variable,
  [ts.ScriptElementKind.constElement]: CompletionItemKind.Variable,
  [ts.ScriptElementKind.classElement]: CompletionItemKind.Class,
  [ts.ScriptElementKind.interfaceElement]: CompletionItemKind.Class,
  [ts.ScriptElementKind.enumElement]: CompletionItemKind.Class,
  [ts.ScriptElementKind.typeElement]: CompletionItemKind.Class,
  [ts.ScriptElementKind.moduleElement]: CompletionItemKind.Module,
  [ts.ScriptElementKind.externalModuleName]: CompletionItemKind.Module,
  [ts.ScriptElementKind.keyword]: CompletionItemKind.Keyword,
  [ts.ScriptElementKind.primitiveType]: CompletionItemKind.Keyword,
};

function completionKind(kind: ts.ScriptElementKind): CompletionItemKind | undefined {
  return COMPLETION_KINDS[kind];
}

function completion(params: unknown): CompletionList | null {
  if (!service || !document) return null;
  const position = (params as { position?: Position } | undefined)?.position ?? {
    line: 0,
    character: 0,
  };
  const offset = offsetAt(position);
  const completions = service.getCompletionsAtPosition(document.path, offset, {});
  if (!completions) return null;
  return {
    isIncomplete: false,
    items: completions.entries.map((entry) => ({
      label: entry.name,
      kind: completionKind(entry.kind),
      sortText: entry.sortText,
      filterText: entry.name,
      detail: entry.source,
      // The resolve request only carries the item, not the position it came from.
      data: { name: entry.name, source: entry.source, offset },
    })),
  };
}

function resolveCompletion(item: CompletionItem): CompletionItem {
  const data = (item as { data?: { name?: string; source?: string; offset?: number } }).data;
  if (!service || !document || !data?.name || typeof data.offset !== 'number') return item;
  const details = service.getCompletionEntryDetails(
    document.path,
    data.offset,
    data.name,
    {},
    data.source,
    {},
    undefined,
  );
  if (!details) return item;
  const detail = details.displayParts ? ts.displayPartsToString(details.displayParts) : '';
  const documentation = details.documentation
    ? ts.displayPartsToString(details.documentation)
    : '';
  return {
    ...item,
    detail: detail || item.detail,
    documentation: documentation
      ? { kind: 'markdown', value: documentation }
      : item.documentation,
  };
}

function hover(params: unknown): Hover | null {
  if (!service || !document) return null;
  const position = (params as { position?: Position } | undefined)?.position ?? {
    line: 0,
    character: 0,
  };
  const info = service.getQuickInfoAtPosition(document.path, offsetAt(position));
  if (!info) return null;
  const script = service.getProgram()?.getSourceFile(document.path);
  const signature = ts.displayPartsToString(info.displayParts);
  const documentation = ts.displayPartsToString(info.documentation);
  const fence = document.languageId === 'javascript' ? 'javascript' : 'typescript';
  const value = `\`\`\`${fence}\n${signature}\n\`\`\`${documentation ? `\n\n${documentation}` : ''}`;
  return { contents: { kind: 'markdown', value }, range: rangeOf(script, info.textSpan) };
}

function definition(params: unknown): Location[] {
  if (!service || !document) return [];
  const position = (params as { position?: Position } | undefined)?.position ?? {
    line: 0,
    character: 0,
  };
  const found = service.getDefinitionAtPosition(document.path, offsetAt(position)) ?? [];
  const program = service.getProgram();
  return found.map((entry) => ({
    uri: pathToUri(entry.fileName),
    range: rangeOf(program?.getSourceFile(entry.fileName), entry.textSpan),
  }));
}

/* -------------------------------- protocol ------------------------------ */

transport.setHandlers({
  onRequest: (method, params) =>
    handleWorkerRequest(method, params, {
      initialize: () => ({
        capabilities: {
          positionEncoding: 'utf-16',
          textDocumentSync: { openClose: true, change: 1 },
          completionProvider: { resolveProvider: true, triggerCharacters: ['.'] },
          hoverProvider: true,
          definitionProvider: true,
        },
        serverInfo: { name: 'TypeScript (worker)', version: '0.1.0' },
      }),
      completion,
      resolve: (request) => resolveCompletion(request as CompletionItem),
      hover,
      definition,
    }),
  onNotification: (method, params) =>
    handleDocumentNotification(method, params, {
      open: openDocument,
      change: changeDocument,
      close: () => {
        document = null;
        service = null;
      },
    }),
});
