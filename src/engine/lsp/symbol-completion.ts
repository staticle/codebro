/**
 * Symbol completion for the workers whose wasm toolchain exports no Analysis
 * API (Java, Kotlin, Swift, Scala): a syntactic pass over the open buffer.
 *
 * The compiler that publishes diagnostics is far too slow to answer a
 * keystroke, and these toolchains have no completion mode at all, so the
 * server answers `textDocument/completion` from three sources, in order:
 * names the document declares (functions, types, variables), a curated
 * standard-library table per language, and the language's keywords. Nothing
 * here runs the compiler: a completion is pure string work over the buffer
 * the worker already holds, so it answers instantly and never queues behind
 * the debounced compile.
 *
 * The pass is deliberately conservative - no scope analysis, no member
 * resolution after `.` - the same honesty contract the BEAM and Racket
 * analyzers follow: advertise only what is answered.
 */
import { CompletionItemKind, type CompletionItem, type Position } from './protocol';
import { offsetAt } from './text';

/** One declaration rule: a global regex whose first capture group is the name. */
export interface SymbolRule {
  pattern: RegExp;
  kind: CompletionItemKind;
}

/** A standard-library name the server always knows. */
export interface StdlibEntry {
  label: string;
  kind: CompletionItemKind;
  /** Shown beside the label, e.g. the package the name lives in. */
  detail?: string;
}

export interface SymbolSpec {
  keywords: readonly string[];
  rules: readonly SymbolRule[];
  stdlib: readonly StdlibEntry[];
}

/** Cap on the published list; the Racket analyzer bounds its own the same way. */
const MAX_COMPLETIONS = 250;

/** The word characters immediately before `offset`: what the user is typing. */
function prefixAt(text: string, offset: number): string {
  const start = Math.max(0, offset - 80);
  return /[A-Za-z0-9_$]*$/.exec(text.slice(start, offset))?.[0] ?? '';
}

/** One completion list being filled: dedupe, prefix filter and cap in one place. */
class CompletionList {
  private readonly seen = new Set<string>();

  constructor(
    private readonly prefix: string,
    private readonly keywords: Set<string>,
    readonly items: CompletionItem[] = [],
  ) {}

  get full(): boolean {
    return this.items.length >= MAX_COMPLETIONS;
  }

  add(label: string, kind: CompletionItemKind, detail?: string): void {
    const lower = label.toLowerCase();
    // A keyword-named declaration is not one; the keyword pass adds it once.
    if (this.seen.has(lower) || this.keywords.has(lower)) return;
    if (this.prefix && !lower.startsWith(this.prefix)) return;
    this.seen.add(lower);
    this.items.push(detail ? { label, kind, detail } : { label, kind });
  }

  addKeyword(keyword: string): void {
    const lower = keyword.toLowerCase();
    if (this.seen.has(lower)) return;
    if (this.prefix && !lower.startsWith(this.prefix)) return;
    this.seen.add(lower);
    this.items.push({ label: keyword, kind: CompletionItemKind.Keyword });
  }
}

/** Declaration names the buffer holds, in rule order. */
function collectDeclared(text: string, spec: SymbolSpec, list: CompletionList): void {
  for (const rule of spec.rules) {
    rule.pattern.lastIndex = 0;
    let match: RegExpExecArray | null;
    while (!list.full && (match = rule.pattern.exec(text)) !== null) {
      if (match[0].length === 0) {
        rule.pattern.lastIndex += 1;
        continue;
      }
      list.add(match[1], rule.kind);
    }
    if (list.full) return;
  }
}

/**
 * A `textDocument/completion` handler over one worker's document: it reads
 * the position from the request and answers from the buffer the worker
 * holds, so completion never waits for the language's compiler.
 */
export function symbolCompletionHandler(
  getDocument: () => { text: string } | null,
  spec: SymbolSpec,
): (params: unknown) => CompletionItem[] | null {
  return (params) => {
    const document = getDocument();
    const position = (params as { position?: Position } | undefined)?.position;
    if (!document || !position) return null;
    return completeSymbols(document.text, offsetAt(document.text, position), spec);
  };
}

/**
 * Completion items at one offset: declarations from the buffer first, then
 * the stdlib table, then keywords; each filtered by the typed prefix and
 * deduplicated, capped at MAX_COMPLETIONS.
 */
function completeSymbols(
  text: string,
  offset: number,
  spec: SymbolSpec,
): CompletionItem[] {
  const list = new CompletionList(
    prefixAt(text, offset).toLowerCase(),
    new Set(spec.keywords),
  );
  collectDeclared(text, spec, list);
  for (const entry of spec.stdlib) {
    if (list.full) break;
    list.add(entry.label, entry.kind, entry.detail);
  }
  for (const keyword of spec.keywords) {
    if (list.full) break;
    list.addKeyword(keyword);
  }
  return list.items;
}