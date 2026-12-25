/**
 * The Kotlin symbol-completion spec for the buffer pass in
 * `src/engine/lsp/symbol-completion.ts`: keywords, declaration rules and a
 * curated kotlin/kotlin.collections table.
 *
 * The shipped K2 image has no Analysis API, so the worker answers completion
 * syntactically: names the buffer declares, these standard-library names and
 * the language keywords. The rules are anchored on the declaring keyword
 * (`fun`, `val`, `var`, the class modifiers), so they only ever suggest a
 * name the buffer itself declares.
 */
import { CompletionItemKind } from '../protocol';
import type { SymbolSpec } from '../symbol-completion';

const KOTLIN = 'kotlin';
const COLLECTIONS = 'kotlin.collections';

export const KOTLIN_COMPLETION: SymbolSpec = {
  keywords: [
    'abstract', 'annotation', 'as', 'break', 'by', 'catch', 'class',
    'companion', 'const', 'constructor', 'continue', 'crossinline', 'data',
    'do', 'else', 'enum', 'external', 'false', 'final', 'for', 'fun', 'if',
    'import', 'in', 'infix', 'init', 'inline', 'inner', 'interface',
    'internal', 'is', 'lateinit', 'noinline', 'null', 'object', 'open',
    'operator', 'out', 'override', 'package', 'private', 'protected',
    'public', 'reified', 'return', 'sealed', 'super', 'suspend', 'tailrec',
    'this', 'throw', 'true', 'try', 'typealias', 'val', 'var', 'vararg',
    'when', 'where', 'while',
  ],
  rules: [
    // Functions, including generic and extension ones: the receiver is
    // consumed by the non-capturing repetition, the name is group 1.
    {
      pattern: /\bfun\s+(?:<[^>]+>\s*)?(?:[\w.]+\s*\.\s*)*(\w+)\s*\(/g,
      kind: CompletionItemKind.Function,
    },
    // Properties.
    { pattern: /\b(?:val|var)\s+(\w+)\s*[:=]/g, kind: CompletionItemKind.Variable },
    // Types, multi-word modifiers first so `data class` does not match `class`.
    {
      pattern:
        /\b(?:enum\s+class|data\s+class|sealed\s+class|annotation\s+class|open\s+class|abstract\s+class|class|interface|object)\s+(\w+)/g,
      kind: CompletionItemKind.Class,
    },
  ],
  stdlib: [
    { label: 'println', kind: CompletionItemKind.Function, detail: KOTLIN },
    { label: 'print', kind: CompletionItemKind.Function, detail: KOTLIN },
    { label: 'readln', kind: CompletionItemKind.Function, detail: KOTLIN },
    { label: 'readLine', kind: CompletionItemKind.Function, detail: KOTLIN },
    { label: 'listOf', kind: CompletionItemKind.Function, detail: COLLECTIONS },
    { label: 'listOfNotNull', kind: CompletionItemKind.Function, detail: COLLECTIONS },
    { label: 'mutableListOf', kind: CompletionItemKind.Function, detail: COLLECTIONS },
    { label: 'mapOf', kind: CompletionItemKind.Function, detail: COLLECTIONS },
    { label: 'mutableMapOf', kind: CompletionItemKind.Function, detail: COLLECTIONS },
    { label: 'setOf', kind: CompletionItemKind.Function, detail: COLLECTIONS },
    { label: 'mutableSetOf', kind: CompletionItemKind.Function, detail: COLLECTIONS },
    { label: 'arrayOf', kind: CompletionItemKind.Function, detail: KOTLIN },
    { label: 'intArrayOf', kind: CompletionItemKind.Function, detail: KOTLIN },
    { label: 'booleanArrayOf', kind: CompletionItemKind.Function, detail: KOTLIN },
    { label: 'doubleArrayOf', kind: CompletionItemKind.Function, detail: KOTLIN },
    { label: 'charArrayOf', kind: CompletionItemKind.Function, detail: KOTLIN },
    { label: 'TODO', kind: CompletionItemKind.Function, detail: KOTLIN },
    { label: 'error', kind: CompletionItemKind.Function, detail: KOTLIN },
    { label: 'require', kind: CompletionItemKind.Function, detail: KOTLIN },
    { label: 'check', kind: CompletionItemKind.Function, detail: KOTLIN },
    { label: 'lazy', kind: CompletionItemKind.Function, detail: KOTLIN },
    { label: 'Pair', kind: CompletionItemKind.Class, detail: KOTLIN },
    { label: 'Triple', kind: CompletionItemKind.Class, detail: KOTLIN },
    { label: 'Any', kind: CompletionItemKind.Class, detail: KOTLIN },
    { label: 'Unit', kind: CompletionItemKind.Class, detail: KOTLIN },
    { label: 'Int', kind: CompletionItemKind.Class, detail: KOTLIN },
    { label: 'Long', kind: CompletionItemKind.Class, detail: KOTLIN },
    { label: 'Double', kind: CompletionItemKind.Class, detail: KOTLIN },
    { label: 'Float', kind: CompletionItemKind.Class, detail: KOTLIN },
    { label: 'Boolean', kind: CompletionItemKind.Class, detail: KOTLIN },
    { label: 'Char', kind: CompletionItemKind.Class, detail: KOTLIN },
    { label: 'String', kind: CompletionItemKind.Class, detail: KOTLIN },
    { label: 'List', kind: CompletionItemKind.Class, detail: COLLECTIONS },
    { label: 'MutableList', kind: CompletionItemKind.Class, detail: COLLECTIONS },
    { label: 'Map', kind: CompletionItemKind.Class, detail: COLLECTIONS },
    { label: 'MutableMap', kind: CompletionItemKind.Class, detail: COLLECTIONS },
    { label: 'Set', kind: CompletionItemKind.Class, detail: COLLECTIONS },
    { label: 'MutableSet', kind: CompletionItemKind.Class, detail: COLLECTIONS },
    { label: 'Array', kind: CompletionItemKind.Class, detail: KOTLIN },
    { label: 'IntArray', kind: CompletionItemKind.Class, detail: KOTLIN },
    { label: 'IntRange', kind: CompletionItemKind.Class, detail: KOTLIN },
    { label: 'LongRange', kind: CompletionItemKind.Class, detail: KOTLIN },
    { label: 'CharRange', kind: CompletionItemKind.Class, detail: KOTLIN },
    { label: 'Comparable', kind: CompletionItemKind.Class, detail: KOTLIN },
    { label: 'Iterable', kind: CompletionItemKind.Class, detail: KOTLIN },
    { label: 'Iterator', kind: CompletionItemKind.Class, detail: KOTLIN },
    { label: 'Number', kind: CompletionItemKind.Class, detail: KOTLIN },
  ],
};