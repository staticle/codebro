/**
 * The Java symbol-completion spec for the buffer pass in
 * `src/engine/lsp/symbol-completion.ts`: keywords, declaration rules and a
 * curated java.base/java.util table.
 *
 * The shipped TeaVM javac facade exports no Analysis API, so the worker
 * answers completion syntactically: names the buffer declares, these
 * standard-library names and the language keywords. The rules are
 * deliberately conservative - a rule that misses a declaration only makes
 * the list shorter; one that over-matches would suggest a name that is not
 * in scope, so each pattern is anchored on the declaring keyword or type.
 */
import { CompletionItemKind } from '../protocol';
import type { SymbolSpec } from '../symbol-completion';

const LANG = 'java.lang';
const UTIL = 'java.util';

export const JAVA_COMPLETION: SymbolSpec = {
  keywords: [
    'abstract', 'assert', 'boolean', 'break', 'byte', 'case', 'catch', 'char',
    'class', 'const', 'continue', 'default', 'do', 'double', 'else', 'enum',
    'extends', 'final', 'finally', 'float', 'for', 'goto', 'if', 'implements',
    'import', 'instanceof', 'int', 'interface', 'long', 'native', 'new',
    'package', 'permits', 'private', 'protected', 'public', 'record',
    'return', 'sealed', 'short', 'static', 'strictfp', 'super', 'switch',
    'synchronized', 'this', 'throw', 'throws', 'transient', 'try', 'var',
    'void', 'volatile', 'while', 'yield', 'true', 'false', 'null',
  ],
  rules: [
    // Types: class/interface/enum/record declarations.
    { pattern: /\b(?:class|interface|enum|record)\s+(\w+)/g, kind: CompletionItemKind.Class },
    // Methods: a primitive/String/var/capitalized return type before the name.
    {
      pattern:
        /\b(?:void|int|long|double|float|boolean|char|byte|short|String|var|[A-Z]\w*(?:<[^>]*>)?)\s+(\w+)\s*\(/g,
      kind: CompletionItemKind.Method,
    },
    // Variables: primitives and String locals/fields.
    {
      pattern: /\b(?:void|int|long|double|float|boolean|char|byte|short|String|var)\s+(\w+)\s*[=;)]/g,
      kind: CompletionItemKind.Variable,
    },
    // Variables with a capitalized or generic declared type.
    { pattern: /\b[A-Z]\w*(?:<[^>]*>)?\s+(\w+)\s*[=;)]/g, kind: CompletionItemKind.Variable },
  ],
  stdlib: [
    { label: 'String', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'StringBuilder', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'StringBuffer', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'System', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'Math', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'Integer', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'Long', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'Double', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'Float', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'Boolean', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'Character', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'Byte', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'Short', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'Object', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'Class', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'Number', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'Void', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'Thread', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'Runnable', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'Exception', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'RuntimeException', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'IllegalArgumentException', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'IllegalStateException', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'NullPointerException', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'NumberFormatException', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'ArithmeticException', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'ClassCastException', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'UnsupportedOperationException', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'IndexOutOfBoundsException', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'Iterable', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'Comparable', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'CharSequence', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'AutoCloseable', kind: CompletionItemKind.Class, detail: LANG },
    { label: 'List', kind: CompletionItemKind.Class, detail: UTIL },
    { label: 'ArrayList', kind: CompletionItemKind.Class, detail: UTIL },
    { label: 'Map', kind: CompletionItemKind.Class, detail: UTIL },
    { label: 'HashMap', kind: CompletionItemKind.Class, detail: UTIL },
    { label: 'Set', kind: CompletionItemKind.Class, detail: UTIL },
    { label: 'HashSet', kind: CompletionItemKind.Class, detail: UTIL },
    { label: 'Queue', kind: CompletionItemKind.Class, detail: UTIL },
    { label: 'ArrayDeque', kind: CompletionItemKind.Class, detail: UTIL },
    { label: 'Iterator', kind: CompletionItemKind.Class, detail: UTIL },
    { label: 'Optional', kind: CompletionItemKind.Class, detail: UTIL },
    { label: 'Arrays', kind: CompletionItemKind.Class, detail: UTIL },
    { label: 'Collections', kind: CompletionItemKind.Class, detail: UTIL },
    { label: 'Objects', kind: CompletionItemKind.Class, detail: UTIL },
    { label: 'Scanner', kind: CompletionItemKind.Class, detail: UTIL },
    { label: 'Random', kind: CompletionItemKind.Class, detail: UTIL },
  ],
};