/**
 * The Scala symbol-completion spec for the buffer pass in
 * `src/engine/lsp/symbol-completion.ts`: keywords, declaration rules and a
 * curated scala/scala.collection table.
 *
 * The shipped Scala 3 compiler wasm exports no presentation compiler, so the
 * worker answers completion syntactically: names the buffer declares, these
 * standard-library names and the language keywords. The rules are anchored on
 * the declaring keyword (`def`, `val`, `var`, the type keywords), so they only
 * ever suggest a name the buffer itself declares.
 */
import { CompletionItemKind } from '../protocol';
import type { SymbolSpec } from '../symbol-completion';

const SCALA = 'scala';
const COLLECTION = 'scala.collection';
const MATH = 'scala.math';

export const SCALA_COMPLETION: SymbolSpec = {
  keywords: [
    'abstract', 'case', 'catch', 'class', 'def', 'derived', 'do', 'else',
    'enum', 'erased', 'export', 'extends', 'false', 'final', 'finally',
    'for', 'given', 'if', 'implicit', 'import', 'infix', 'inline', 'match',
    'new', 'null', 'object', 'opaque', 'open', 'override', 'package',
    'postfix', 'prefix', 'private', 'protected', 'return', 'sealed', 'super',
    'this', 'throw', 'trait', 'true', 'try', 'type', 'val', 'var', 'while',
    'with', 'yield',
  ],
  rules: [
    { pattern: /\bdef\s+(\w+)/g, kind: CompletionItemKind.Method },
    { pattern: /\b(?:val|var)\s+(\w+)/g, kind: CompletionItemKind.Variable },
    {
      pattern: /\b(?:class|object|trait|enum|type|given)\s+(\w+)/g,
      kind: CompletionItemKind.Class,
    },
  ],
  stdlib: [
    { label: 'println', kind: CompletionItemKind.Function, detail: SCALA },
    { label: 'print', kind: CompletionItemKind.Function, detail: SCALA },
    { label: 'printf', kind: CompletionItemKind.Function, detail: SCALA },
    { label: 'readLine', kind: CompletionItemKind.Function, detail: SCALA },
    { label: 'List', kind: CompletionItemKind.Class, detail: COLLECTION },
    { label: 'Vector', kind: CompletionItemKind.Class, detail: COLLECTION },
    { label: 'Array', kind: CompletionItemKind.Class, detail: SCALA },
    { label: 'Seq', kind: CompletionItemKind.Class, detail: COLLECTION },
    { label: 'ListBuffer', kind: CompletionItemKind.Class, detail: COLLECTION },
    { label: 'ArrayBuffer', kind: CompletionItemKind.Class, detail: COLLECTION },
    { label: 'Map', kind: CompletionItemKind.Class, detail: COLLECTION },
    { label: 'Set', kind: CompletionItemKind.Class, detail: COLLECTION },
    { label: 'Iterator', kind: CompletionItemKind.Class, detail: COLLECTION },
    { label: 'Option', kind: CompletionItemKind.Class, detail: SCALA },
    { label: 'Some', kind: CompletionItemKind.Class, detail: SCALA },
    { label: 'None', kind: CompletionItemKind.Class, detail: SCALA },
    { label: 'Either', kind: CompletionItemKind.Class, detail: SCALA },
    { label: 'Left', kind: CompletionItemKind.Class, detail: SCALA },
    { label: 'Right', kind: CompletionItemKind.Class, detail: SCALA },
    { label: 'Try', kind: CompletionItemKind.Class, detail: SCALA },
    { label: 'Success', kind: CompletionItemKind.Class, detail: SCALA },
    { label: 'Failure', kind: CompletionItemKind.Class, detail: SCALA },
    { label: 'String', kind: CompletionItemKind.Class, detail: SCALA },
    { label: 'Int', kind: CompletionItemKind.Class, detail: SCALA },
    { label: 'Long', kind: CompletionItemKind.Class, detail: SCALA },
    { label: 'Double', kind: CompletionItemKind.Class, detail: SCALA },
    { label: 'Float', kind: CompletionItemKind.Class, detail: SCALA },
    { label: 'Boolean', kind: CompletionItemKind.Class, detail: SCALA },
    { label: 'Char', kind: CompletionItemKind.Class, detail: SCALA },
    { label: 'Byte', kind: CompletionItemKind.Class, detail: SCALA },
    { label: 'Short', kind: CompletionItemKind.Class, detail: SCALA },
    { label: 'BigInt', kind: CompletionItemKind.Class, detail: SCALA },
    { label: 'BigDecimal', kind: CompletionItemKind.Class, detail: SCALA },
    { label: 'Range', kind: CompletionItemKind.Class, detail: SCALA },
    { label: 'Nil', kind: CompletionItemKind.Class, detail: SCALA },
    { label: 'Ordering', kind: CompletionItemKind.Class, detail: SCALA },
    { label: 'math', kind: CompletionItemKind.Module, detail: MATH },
  ],
};