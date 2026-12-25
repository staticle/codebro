/**
 * The Swift symbol-completion spec for the buffer pass in
 * `src/engine/lsp/symbol-completion.ts`: keywords, declaration rules and a
 * curated Swift-table.
 *
 * The shipped wasm frontend has no sourcekitd and no completion mode, so the
 * worker answers completion syntactically: names the buffer declares, these
 * standard-library names and the language keywords. The rules are anchored on
 * the declaring keyword (`func`, `let`, `var`, the type keywords), so they
 * only ever suggest a name the buffer itself declares. Foundation is not in
 * the shipped sysroot, so the table stays within the Swift core.
 */
import { CompletionItemKind } from '../protocol';
import type { SymbolSpec } from '../symbol-completion';

const SWIFT = 'Swift';

export const SWIFT_COMPLETION: SymbolSpec = {
  keywords: [
    'any', 'associatedtype', 'async', 'await', 'break', 'case', 'catch',
    'continue', 'convenience', 'default', 'defer', 'deinit', 'didSet', 'do',
    'else', 'enum', 'extension', 'false', 'fileprivate', 'final', 'for',
    'func', 'get', 'guard', 'if', 'import', 'in', 'init', 'inout', 'internal',
    'is', 'lazy', 'let', 'mutating', 'nil', 'nonmutating', 'open', 'operator',
    'override', 'private', 'protocol', 'public', 'repeat', 'required',
    'rethrows', 'return', 'self', 'set', 'some', 'static', 'struct', 'super',
    'switch', 'throw', 'throws', 'true', 'try', 'typealias', 'unowned', 'var',
    'weak', 'where', 'while', 'willSet',
  ],
  rules: [
    // Functions, generic or not: the name is followed by `<` or `(`.
    { pattern: /\bfunc\s+(\w+)\s*[<(]/g, kind: CompletionItemKind.Function },
    // Bindings, including `guard let`/`if let` ones.
    { pattern: /\b(?:let|var)\s+(\w+)\s*[:=]/g, kind: CompletionItemKind.Variable },
    { pattern: /\bstruct\s+(\w+)/g, kind: CompletionItemKind.Struct },
    {
      pattern: /\b(?:class|enum|protocol|extension|typealias|actor)\s+(\w+)/g,
      kind: CompletionItemKind.Class,
    },
  ],
  stdlib: [
    { label: 'print', kind: CompletionItemKind.Function, detail: SWIFT },
    { label: 'max', kind: CompletionItemKind.Function, detail: SWIFT },
    { label: 'min', kind: CompletionItemKind.Function, detail: SWIFT },
    { label: 'abs', kind: CompletionItemKind.Function, detail: SWIFT },
    { label: 'stride', kind: CompletionItemKind.Function, detail: SWIFT },
    { label: 'Array', kind: CompletionItemKind.Struct, detail: SWIFT },
    { label: 'Dictionary', kind: CompletionItemKind.Struct, detail: SWIFT },
    { label: 'Set', kind: CompletionItemKind.Struct, detail: SWIFT },
    { label: 'String', kind: CompletionItemKind.Struct, detail: SWIFT },
    { label: 'Int', kind: CompletionItemKind.Struct, detail: SWIFT },
    { label: 'Int8', kind: CompletionItemKind.Struct, detail: SWIFT },
    { label: 'Int16', kind: CompletionItemKind.Struct, detail: SWIFT },
    { label: 'Int32', kind: CompletionItemKind.Struct, detail: SWIFT },
    { label: 'Int64', kind: CompletionItemKind.Struct, detail: SWIFT },
    { label: 'UInt', kind: CompletionItemKind.Struct, detail: SWIFT },
    { label: 'Double', kind: CompletionItemKind.Struct, detail: SWIFT },
    { label: 'Float', kind: CompletionItemKind.Struct, detail: SWIFT },
    { label: 'Bool', kind: CompletionItemKind.Struct, detail: SWIFT },
    { label: 'Character', kind: CompletionItemKind.Struct, detail: SWIFT },
    { label: 'Optional', kind: CompletionItemKind.Class, detail: SWIFT },
    { label: 'Result', kind: CompletionItemKind.Class, detail: SWIFT },
    { label: 'Range', kind: CompletionItemKind.Struct, detail: SWIFT },
    { label: 'ClosedRange', kind: CompletionItemKind.Struct, detail: SWIFT },
    { label: 'Error', kind: CompletionItemKind.Class, detail: SWIFT },
    { label: 'Any', kind: CompletionItemKind.Class, detail: SWIFT },
    { label: 'Comparable', kind: CompletionItemKind.Class, detail: SWIFT },
    { label: 'Equatable', kind: CompletionItemKind.Class, detail: SWIFT },
    { label: 'Hashable', kind: CompletionItemKind.Class, detail: SWIFT },
    { label: 'CustomStringConvertible', kind: CompletionItemKind.Class, detail: SWIFT },
    { label: 'Sequence', kind: CompletionItemKind.Class, detail: SWIFT },
    { label: 'Collection', kind: CompletionItemKind.Class, detail: SWIFT },
    { label: 'MutableCollection', kind: CompletionItemKind.Class, detail: SWIFT },
    { label: 'RandomAccessCollection', kind: CompletionItemKind.Class, detail: SWIFT },
  ],
};