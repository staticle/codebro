/**
 * The PHP analyzer program: its source template, the types of what it prints,
 * and the small encoding helpers around a run.
 *
 * `analyzer.php` is a real PHP file imported as raw text, so the PHP side is
 * not escaped through a TypeScript template literal. The worker fills in the
 * three placeholders and runs it on the php-wasm runtime.
 */
import template from './analyzer.php?raw';

/** What the analyzer is asked to answer. */
export type PhpTask = 'diagnostics' | 'completion' | 'hover' | 'definition';

/** A byte range in the parsed source. */
interface PhpSpan {
  start: number;
  end: number;
}

/** A parse error with its message and byte range. */
interface PhpError extends PhpSpan {
  message: string;
}

/** The kinds of names the AST walk records. */
export type PhpSymbolKind =
  | 'variable'
  | 'param'
  | 'property'
  | 'function'
  | 'method'
  | 'class';

/** A declaration or use of a name at a byte range. */
interface PhpSymbol extends PhpSpan {
  name: string;
  kind: PhpSymbolKind;
}

/** One completion candidate the analyzer derived from the AST. */
interface PhpCompletionItem {
  label: string;
  kind: PhpSymbolKind;
}

/** The JSON line the analyzer prints, shaped by the requested task. */
export interface PhpAnalyzerResult {
  task: PhpTask;
  errors: PhpError[];
  items?: PhpCompletionItem[];
  occurrence?: PhpSymbol | null;
  target?: PhpSymbol | null;
}

const MARKER = '__CODEBRO_PHP__';

/** Base64 of the UTF-8 encoding, safe to embed in a PHP string literal. */
function base64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  // One spread per 32K avoids the engine's argument-count limit on big files.
  for (let index = 0; index < bytes.length; index += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
  }
  return btoa(binary);
}

/**
 * The analyzer program for one request, with the source embedded. The
 * placeholders also appear in the file's doc comment, so every occurrence is
 * replaced (the values can never contain a placeholder themselves).
 */
export function analyzerProgram(source: string, task: PhpTask, position = -1): string {
  return template
    .replaceAll('__CODEBRO_SOURCE__', base64(source))
    .replaceAll('__CODEBRO_TASK__', task)
    .replaceAll('__CODEBRO_POSITION__', String(position));
}

/** Extracts the analyzer's JSON line from captured PHP output, if any. */
export function parseAnalyzerOutput(output: string): PhpAnalyzerResult | null {
  const marker = output.lastIndexOf(MARKER);
  if (marker < 0) return null;
  const line = output.slice(marker + MARKER.length).split('\n')[0]?.trim();
  if (!line) return null;
  try {
    return JSON.parse(line) as PhpAnalyzerResult;
  } catch {
    return null;
  }
}

/**
 * The buffer as the parser sees it, plus the UTF-16 length of what was added.
 *
 * A buffer without an opening tag is a valid PHP file of inline HTML, which
 * would hide every syntax error; it is opened with `<?php` first, mirroring
 * `normalizePhpSource` in the fast runner. The added prefix is ASCII, so a
 * document offset converts to a parsed offset by adding `shift`.
 */
export interface PreparedSource {
  text: string;
  shift: number;
}

const OPEN_TAG = '<?php\n';

/** Whether the buffer already starts with a PHP opening tag. */
function hasOpenTag(text: string): boolean {
  return /^\s*<\?/.test(text);
}

/** The parser input for a document, opening it with `<?php` when needed. */
export function prepareSource(document: string): PreparedSource {
  if (hasOpenTag(document)) return { text: document, shift: 0 };
  return { text: OPEN_TAG + document, shift: OPEN_TAG.length };
}
