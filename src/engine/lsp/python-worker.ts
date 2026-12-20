/**
 * The Python language server that runs in a Web Worker with no unkernel guest.
 *
 * It is a fast, deliberately conservative analyzer built on the editor's own
 * Lezer parser: syntax errors, undefined names, and completion/hover/definition
 * for names defined in the buffer. The full pylsp server still runs in the
 * guest for the features this cannot provide; `python.ts` starts it lazily and
 * lets its diagnostics replace these once it is ready.
 *
 * The worker speaks the same JSON-RPC framing as every other server, so it
 * reuses JsonRpcTransport and LspClient unchanged.
 */
import { pythonLanguage } from '@codemirror/lang-python';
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
  readEditableRange,
  workerTransport,
} from './worker-server';

const parser = pythonLanguage.parser;

const transport = workerTransport('python-worker');

/** The subset of a Lezer node the analyzer needs, without a type dependency. */
interface Node {
  readonly type: { readonly name: string; readonly isError: boolean };
  readonly from: number;
  readonly to: number;
  readonly parent: Node | null;
  readonly prevSibling: Node | null;
  readonly nextSibling: Node | null;
  readonly firstChild: Node | null;
  getChild(type: string): Node | null;
  getChildren(type: string): readonly Node[];
}

type DefinitionKind = 'function' | 'class' | 'module' | 'variable';

interface Span {
  from: number;
  to: number;
}

interface Definition extends Span {
  kind: DefinitionKind;
}

interface Analysis {
  tree: ReturnType<typeof parser.parse>;
  syntax: Diagnostic[];
  undefined: Diagnostic[];
  definitions: Map<string, Definition>;
  /** Defined names plus builtins and keywords, for completion. */
  names: CompletionItem[];
}

interface OpenDocument {
  uri: string;
  text: string;
  version: number;
  /** The learner's writable span, used to attribute star imports. */
  editable?: { from: number; to: number };
}

/**
 * Python 3 builtins. A name in this set is never reported as undefined; the
 * list intentionally covers the common exceptions and dunders so a practice
 * buffer does not light up with false positives.
 */
const BUILTINS = new Set<string>([
  'abs', 'aiter', 'all', 'anext', 'any', 'ascii', 'bin', 'bool', 'breakpoint',
  'bytearray', 'bytes', 'callable', 'chr', 'classmethod', 'compile', 'complex',
  'delattr', 'dict', 'dir', 'divmod', 'enumerate', 'eval', 'exec', 'filter',
  'float', 'format', 'frozenset', 'getattr', 'globals', 'hasattr', 'hash',
  'help', 'hex', 'id', 'input', 'int', 'isinstance', 'issubclass', 'iter',
  'len', 'list', 'locals', 'map', 'max', 'memoryview', 'min', 'next', 'object',
  'oct', 'open', 'ord', 'pow', 'print', 'property', 'range', 'repr',
  'reversed', 'round', 'set', 'setattr', 'slice', 'sorted', 'staticmethod',
  'str', 'sum', 'super', 'tuple', 'type', 'vars', 'zip', '__import__',
  'True', 'False', 'None', 'NotImplemented', 'Ellipsis', '__debug__',
  '__name__', '__doc__', '__package__', '__loader__', '__spec__',
  '__builtins__', '__file__', '__dict__',
  'BaseException', 'BaseExceptionGroup', 'Exception', 'ExceptionGroup',
  'GeneratorExit', 'KeyboardInterrupt', 'SystemExit', 'ArithmeticError',
  'AssertionError', 'AttributeError', 'BufferError', 'EOFError', 'ImportError',
  'ModuleNotFoundError', 'LookupError', 'IndexError', 'KeyError',
  'MemoryError', 'NameError', 'UnboundLocalError', 'OSError',
  'BlockingIOError', 'ChildProcessError', 'ConnectionError', 'BrokenPipeError',
  'ConnectionAbortedError', 'ConnectionRefusedError', 'ConnectionResetError',
  'FileExistsError', 'FileNotFoundError', 'InterruptedError',
  'IsADirectoryError', 'NotADirectoryError', 'PermissionError',
  'ProcessLookupError', 'TimeoutError', 'ReferenceError', 'RuntimeError',
  'NotImplementedError', 'RecursionError', 'StopAsyncIteration',
  'StopIteration', 'SyntaxError', 'IndentationError', 'TabError', 'SystemError',
  'TypeError', 'ValueError', 'UnicodeError', 'UnicodeDecodeError',
  'UnicodeEncodeError', 'UnicodeTranslateError', 'Warning', 'BytesWarning',
  'DeprecationWarning', 'EncodingWarning', 'FutureWarning', 'ImportWarning',
  'PendingDeprecationWarning', 'ResourceWarning', 'RuntimeWarning',
  'SyntaxWarning', 'UnicodeWarning', 'UserWarning', 'EnvironmentError',
  'IOError',
]);

const KEYWORDS = [
  'False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break',
  'case', 'class', 'continue', 'def', 'del', 'elif', 'else', 'except',
  'finally', 'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda',
  'match', 'nonlocal', 'not', 'or', 'pass', 'raise', 'return', 'try', 'while',
  'with', 'yield',
];

const ASSIGNMENTS = new Set([
  'AssignStatement',
  'UpdateStatement',
  'AugAssignStatement',
  'NamedExpression',
]);

function nearest(node: Node | null, names: Set<string>): Node | null {
  for (let current = node; current; current = current.parent) {
    if (names.has(current.type.name)) return current;
  }
  return null;
}

/**
 * Whether `node` is the target of a `for` or `as` clause, including a tuple
 * target (`for a, b in ...`): walk up until a node whose previous sibling is
 * the keyword.
 */
function afterToken(node: Node, token: string): boolean {
  for (let current: Node | null = node; current; current = current.parent) {
    if (current.prevSibling?.type.name === token) return true;
  }
  return false;
}

/** Whether `parent` has a `for ... in` clause whose target contains `node`. */
function containsForTarget(parent: Node, node: Node): boolean {
  let inTarget = false;
  for (let child = parent.firstChild; child; child = child.nextSibling) {
    if (child.type.name === 'for') inTarget = true;
    else if (child.type.name === 'in') inTarget = false;
    else if (inTarget && child.from <= node.from && node.to <= child.to) return true;
  }
  return false;
}

function isForBoundary(node: Node): boolean {
  return (
    node.type.name === 'ForStatement' ||
    node.type.name === 'GeneratorExpression' ||
    node.type.name.includes('Comprehension')
  );
}

/** Whether `node` sits between a `for` and its `in`, at any pattern depth. */
function isForTarget(node: Node): boolean {
  let current: Node | null = node;
  while (current?.parent) {
    const parent: Node = current.parent;
    if (containsForTarget(parent, node)) return true;
    if (isForBoundary(parent)) return false;
    current = parent;
  }
  return false;
}

/**
 * Whether an import name binds something. A plain import binds each module's
 * first component (`import os, sys.path` binds `os` and `sys`); a dotted
 * component after `.` binds nothing; an `as` alias binds the alias; `from`
 * imports bind each name after `import` unless it is followed by `as`. Module
 * names themselves are neither definitions nor uses. Null for other nodes.
 */
function classifyImport(node: Node): DefinitionKind | 'ignored' | null {
  const parent = node.parent;
  if (!parent || parent.type.name !== 'ImportStatement') return null;
  if (node.prevSibling?.type.name === 'as') return 'module';
  if (node.prevSibling?.type.name === '.') return 'ignored';
  const importToken = parent.getChild('import');
  if (parent.getChild('from') && (!importToken || node.from < importToken.to)) {
    return 'ignored';
  }
  return node.nextSibling?.type.name === 'as' ? 'ignored' : 'module';
}

/** Whether `node` is a keyword argument name (`f(sep=",")`). */
function isKeywordArgument(node: Node, parent: Node): boolean {
  return parent.type.name === 'ArgList' && node.nextSibling?.type.name === 'AssignOp';
}

/** Whether `node` is on the left of an assignment, including a chained one. */
function isAssignmentTarget(node: Node): boolean {
  const assignment = nearest(node.parent, ASSIGNMENTS);
  if (!assignment) return false;
  // A chained assignment (`a = b = 1`) has several operators; every name
  // before the last one is a target. An annotation-only statement (`x: int`)
  // has no operator, so its type annotation is the boundary instead.
  const assigns = assignment.getChildren('AssignOp');
  const updates = assignment.getChildren('UpdateOp');
  const boundary =
    assigns.length > 0
      ? assigns[assigns.length - 1]
      : (updates[0] ?? assignment.getChild('TypeDef'));
  return boundary != null && node.to <= boundary.from;
}

/** Whether `node` is a capture pattern in a `match` clause. */
function isMatchCapture(node: Node): boolean {
  const clause = nearest(node.parent, new Set(['MatchClause']));
  const body = clause?.getChild('Body') ?? null;
  return body !== null && node.to <= body.from;
}

/** Classifies a `VariableName` as a definition, a use, or neither. */
function classify(node: Node): DefinitionKind | 'used' | 'ignored' {
  const parent = node.parent;
  if (!parent) return 'used';
  const imported = classifyImport(node);
  if (imported) return imported;
  if (afterToken(node, 'as') || isForTarget(node)) return 'variable';
  const previous = node.prevSibling;
  if (previous?.type.name === 'def') return 'function';
  if (previous?.type.name === 'class') return 'class';
  if (parent.type.name === 'ParamList') return 'variable';
  if (parent.type.name === 'GlobalStatement' || parent.type.name === 'NonlocalStatement') {
    return 'variable';
  }
  if (isKeywordArgument(node, parent)) return 'ignored';
  if (isAssignmentTarget(node) || isMatchCapture(node)) return 'variable';
  return 'used';
}

/* ------------------------------ diagnostics ----------------------------- */

function lineStarts(text: string): number[] {
  const starts = [0];
  for (let index = 0; index < text.length; index += 1) {
    if (text.charCodeAt(index) === 10) starts.push(index + 1);
  }
  return starts;
}

function positionAt(starts: number[], offset: number): Position {
  let low = 0;
  let high = starts.length - 1;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (starts[middle] <= offset) low = middle;
    else high = middle - 1;
  }
  return { line: low, character: offset - starts[low] };
}

function rangeOf(starts: number[], from: number, to: number): Range {
  return { start: positionAt(starts, from), end: positionAt(starts, to) };
}

function syntaxDiagnostics(tree: ReturnType<typeof parser.parse>, text: string): Diagnostic[] {
  const starts = lineStarts(text);
  const diagnostics: Diagnostic[] = [];
  let lastTo = 0;
  tree.iterate({
    enter(ref) {
      const node = ref.node;
      if (!node.type.isError || node.from < lastTo) return;
      const to = Math.min(Math.max(node.to, node.from + 1), text.length);
      const from = Math.min(node.from, Math.max(0, to - 1));
      diagnostics.push({
        range: rangeOf(starts, from, to),
        severity: DiagnosticSeverity.Error,
        source: 'python',
        message: 'Syntax error',
      });
      lastTo = to;
    },
  });
  return diagnostics;
}

function completionKind(kind: DefinitionKind): CompletionItemKind {
  switch (kind) {
    case 'function':
      return CompletionItemKind.Function;
    case 'class':
      return CompletionItemKind.Class;
    case 'module':
      return CompletionItemKind.Module;
    default:
      return CompletionItemKind.Variable;
  }
}

/** Parses the buffer once per version and derives every feature from it. */
function analyze(text: string, editable?: { from: number; to: number }): Analysis {
  const tree = parser.parse(text);
  const starts = lineStarts(text);
  const definitions = new Map<string, Definition>();
  const used = new Map<string, Span>();
  let starImport = false;

  tree.iterate({
    enter(ref) {
      const node = ref.node;
      if (node.type.name === 'ImportStatement' && node.getChild('*')) {
        // The generated preamble star-imports the stdlib for the runtime, so
        // its exports are unknowable. Only a star import the learner wrote
        // (inside the editable span) should silence undefined names.
        if (!editable || (node.from >= editable.from && node.to <= editable.to)) {
          starImport = true;
        }
      }
      if (node.type.name !== 'VariableName') return;
      const name = text.slice(node.from, node.to);
      const kind = classify(node);
      if (kind === 'used') {
        if (!used.has(name)) used.set(name, { from: node.from, to: node.to });
        return;
      }
      if (kind === 'ignored' || definitions.has(name)) return;
      definitions.set(name, { from: node.from, to: node.to, kind });
    },
  });

  const undefinedNames: Diagnostic[] = [];
  if (!starImport) {
    for (const [name, span] of used) {
      if (definitions.has(name) || BUILTINS.has(name)) continue;
      undefinedNames.push({
        range: rangeOf(starts, span.from, span.to),
        severity: DiagnosticSeverity.Error,
        source: 'python',
        message: `undefined name '${name}'`,
      });
    }
  }

  const names: CompletionItem[] = [];
  for (const [name, definition] of definitions) {
    names.push({ label: name, kind: completionKind(definition.kind), detail: 'defined' });
  }
  for (const name of BUILTINS) {
    if (!definitions.has(name)) {
      names.push({ label: name, kind: CompletionItemKind.Function, detail: 'builtin' });
    }
  }
  for (const keyword of KEYWORDS) {
    // True/False/None are builtins and soft keywords can be user definitions;
    // the list shows each name once.
    if (BUILTINS.has(keyword) || definitions.has(keyword)) continue;
    names.push({ label: keyword, kind: CompletionItemKind.Keyword, detail: 'keyword' });
  }
  names.sort((left, right) => left.label.localeCompare(right.label));

  return {
    tree,
    syntax: syntaxDiagnostics(tree, text),
    undefined: undefinedNames,
    definitions,
    names,
  };
}

/* ------------------------------ language features ----------------------- */

let document: OpenDocument | null = null;
let cached: { version: number; analysis: Analysis } | null = null;
let publishTimer: ReturnType<typeof setTimeout> | null = null;

function current(): Analysis | null {
  if (!document) return null;
  if (cached?.version === document.version) return cached.analysis;
  const analysis = analyze(document.text, document.editable);
  cached = { version: document.version, analysis };
  return analysis;
}

function nodeAt(analysis: Analysis, offset: number): Node | null {
  let node: Node | null = analysis.tree.resolve(offset, 1) as unknown as Node | null;
  while (node && node.type.name !== 'VariableName') node = node.parent;
  return node;
}

function lineTextAt(text: string, offset: number): string {
  const start = text.lastIndexOf('\n', offset - 1) + 1;
  const end = text.indexOf('\n', offset);
  return text.slice(start, end === -1 ? text.length : end);
}

/** The document offset of an LSP position, clamped to the buffer. */
function offsetAt(text: string, starts: number[], position: Position): number {
  const line = Math.min(Math.max(position.line, 0), starts.length - 1);
  return Math.min(text.length, starts[line] + Math.max(position.character, 0));
}

function completion(): CompletionList | null {
  const analysis = current();
  if (!analysis || !document) return null;
  return { isIncomplete: false, items: analysis.names };
}

function hover(params: unknown): Hover | null {
  const analysis = current();
  if (!analysis || !document) return null;
  const position = (params as { position?: Position } | undefined)?.position;
  if (!position) return null;
  const starts = lineStarts(document.text);
  const offset = offsetAt(document.text, starts, position);
  const node = nodeAt(analysis, offset);
  if (!node) return null;
  const name = document.text.slice(node.from, node.to);
  const definition = analysis.definitions.get(name);
  const range = rangeOf(starts, node.from, node.to);
  if (!definition) {
    if (!BUILTINS.has(name)) return null;
    return {
      contents: { kind: 'markdown', value: `\`\`\`python\n${name}\n\`\`\`\n\nbuiltin` },
      range,
    };
  }
  const line = lineTextAt(document.text, definition.from).trim();
  return {
    contents: {
      kind: 'markdown',
      value: `\`\`\`python\n${line || name}\n\`\`\`\n\n${definition.kind}`,
    },
    range,
  };
}

function definition(params: unknown): Location[] {
  const analysis = current();
  if (!analysis || !document) return [];
  const position = (params as { position?: Position } | undefined)?.position;
  if (!position) return [];
  const starts = lineStarts(document.text);
  const offset = offsetAt(document.text, starts, position);
  const node = nodeAt(analysis, offset);
  if (!node) return [];
  const name = document.text.slice(node.from, node.to);
  const target = analysis.definitions.get(name);
  if (!target) return [];
  return [
    {
      uri: document.uri,
      range: rangeOf(starts, target.from, target.to),
    },
  ];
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
    editable: readEditableRange(params),
  };
  cached = null;
  publish();
}

function changeDocument(params: unknown): void {
  if (applyDocumentChange(document, params)) schedulePublish();
}

function publish(): void {
  if (!document) return;
  if (publishTimer !== null) {
    clearTimeout(publishTimer);
    publishTimer = null;
  }
  const analysis = current();
  const params: PublishDiagnosticsParams = {
    uri: document.uri,
    version: document.version,
    diagnostics: [...(analysis?.syntax ?? []), ...(analysis?.undefined ?? [])],
  };
  transport.notify('textDocument/publishDiagnostics', params);
}

/** A keystroke should not pay for a full re-analysis; the last one wins. */
function schedulePublish(): void {
  if (publishTimer !== null) clearTimeout(publishTimer);
  publishTimer = setTimeout(publish, 150);
}

/* -------------------------------- protocol ------------------------------ */

transport.setHandlers({
  onRequest: (method, params) =>
    handleWorkerRequest(method, params, {
      initialize: () => ({
        capabilities: {
          positionEncoding: 'utf-16',
          textDocumentSync: { openClose: true, change: 1 },
          completionProvider: { resolveProvider: false },
          hoverProvider: true,
          definitionProvider: true,
        },
        serverInfo: { name: 'Python (worker)', version: '0.1.0' },
      }),
      completion: () => completion(),
      hover,
      definition,
    }),
  onNotification: (method, params) =>
    handleDocumentNotification(method, params, {
      open: openDocument,
      change: changeDocument,
      close: () => {
        document = null;
        cached = null;
      },
    }),
});
