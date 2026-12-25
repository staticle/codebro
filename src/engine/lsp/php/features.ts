/**
 * Turns the analyzer's byte-offset model into LSP values.
 *
 * Everything here is pure: the document text in, protocol objects out. The
 * conversion is the part worth pinning with unit tests, since php-parser
 * offsets are UTF-8 bytes and LSP positions are UTF-16 code units.
 */
import {
  CompletionItemKind,
  DiagnosticSeverity,
  type CompletionItem,
  type Diagnostic,
  type Hover,
  type Location,
  type Position,
  type Range,
} from '../protocol';
import type { PhpAnalyzerResult, PhpSymbolKind, PreparedSource } from './analyzer';
import { lineStarts, lineOffsetAt, offsetMapper, positionAt, type OffsetMapper } from './positions';

/** The document plus the mapping between its positions and the parser's bytes. */
export interface DocumentPositions {
  /** The document text, exactly as the editor sent it. */
  text: string;
  /** UTF-8 byte offsets of the parsed source to UTF-16 offsets. */
  mapper: OffsetMapper;
  /** UTF-16 offset of each document line start. */
  starts: number[];
  /** UTF-16 length of the `<?php` prefix the analyzer added, if any. */
  shift: number;
}

/** Builds the position helpers for a document and its parser input. */
export function documentPositions(text: string, prepared: PreparedSource): DocumentPositions {
  return {
    text,
    mapper: offsetMapper(prepared.text),
    starts: lineStarts(text),
    shift: prepared.shift,
  };
}

/** UTF-16 document offset of a parser byte offset. */
function documentOffset(positions: DocumentPositions, byteOffset: number): number {
  return Math.max(0, positions.mapper.toUtf16(byteOffset) - positions.shift);
}

/** Parser byte offset of an LSP position. */
export function byteOffsetAt(positions: DocumentPositions, position: Position): number {
  const offset = lineOffsetAt(positions.text, positions.starts, position);
  return positions.mapper.toByte(offset + positions.shift);
}

/** LSP range of a parser byte range. */
function rangeOf(positions: DocumentPositions, span: { start: number; end: number }): Range {
  const start = documentOffset(positions, span.start);
  // A zero-width parse error still needs a visible range (the token it hit).
  const end = Math.max(start + 1, documentOffset(positions, span.end + 1));
  return {
    start: positionAt(positions.starts, Math.min(start, positions.text.length)),
    end: positionAt(positions.starts, Math.min(end, positions.text.length)),
  };
}

/** The line's text, for hover's declaration preview. */
function lineText(text: string, position: Position): string {
  const lines = text.split('\n');
  return (lines[position.line] ?? '').trim();
}

/** Parser errors as LSP diagnostics. */
export function toDiagnostics(result: PhpAnalyzerResult, positions: DocumentPositions): Diagnostic[] {
  return result.errors.map((error) => ({
    range: rangeOf(positions, error),
    severity: DiagnosticSeverity.Error,
    source: 'php',
    message: error.message,
  }));
}

const COMPLETION_KINDS: Record<PhpSymbolKind, CompletionItemKind> = {
  variable: CompletionItemKind.Variable,
  param: CompletionItemKind.Variable,
  property: CompletionItemKind.Property,
  function: CompletionItemKind.Function,
  method: CompletionItemKind.Method,
  class: CompletionItemKind.Class,
};

/** The analyzer's AST-derived names as completion items. */
export function toCompletionItems(result: PhpAnalyzerResult): CompletionItem[] {
  return (result.items ?? []).map((item) => ({
    label: item.label,
    kind: COMPLETION_KINDS[item.kind] ?? CompletionItemKind.Variable,
    detail: item.kind,
  }));
}

/** The `$name` or `name` shown for a symbol. */
function displayName(name: string, kind: PhpSymbolKind): string {
  return kind === 'variable' || kind === 'param' || kind === 'property' ? `$${name}` : name;
}

/** Hover for the name under the cursor, with its declaration when known. */
export function toHover(result: PhpAnalyzerResult, positions: DocumentPositions): Hover | null {
  const occurrence = result.occurrence;
  if (!occurrence) return null;
  const target = result.target ?? null;
  const name = displayName(occurrence.name, occurrence.kind);
  const parts = [`\`\`\`php\n${name}\n\`\`\`\n\n${occurrence.kind}`];
  if (target) {
    const at = positionAt(positions.starts, documentOffset(positions, target.start));
    const source = lineText(positions.text, at);
    parts.push(`declared on line ${at.line + 1}${source ? `\n\n\`\`\`php\n${source}\n\`\`\`` : ''}`);
  }
  return {
    contents: { kind: 'markdown', value: parts.join('\n\n') },
    range: rangeOf(positions, occurrence),
  };
}

/** The declaration of the name under the cursor, as an LSP Location. */
export function toDefinition(
  result: PhpAnalyzerResult,
  positions: DocumentPositions,
  uri: string,
): Location[] {
  const target = result.target;
  if (!target) return [];
  return [{ uri, range: rangeOf(positions, target) }];
}
