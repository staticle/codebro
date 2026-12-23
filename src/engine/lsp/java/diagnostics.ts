/**
 * Maps javac's diagnostics to LSP diagnostics.
 *
 * javac reports 1-based lines and columns plus UTF-16 offsets into the source;
 * LSP positions are 0-based lines and UTF-16 code units. Offsets are preferred
 * when present because they carry the exact span javac highlighted; line and
 * column are the fallback for diagnostics without one (NOPOS).
 */
import {
  DiagnosticSeverity,
  type Diagnostic,
  type Position,
  type Range,
} from '../protocol';
import type { JavacDiagnostic } from './compiler';

/** Offset of the first character of every line. */
function lineStarts(text: string): number[] {
  const starts = [0];
  for (let index = 0; index < text.length; index += 1) {
    if (text.charCodeAt(index) === 10) starts.push(index + 1);
  }
  return starts;
}

/** The LSP position of a UTF-16 offset, clamped to the text. */
function positionAt(starts: number[], textLength: number, offset: number): Position {
  const clamped = Math.max(0, Math.min(offset, textLength));
  let low = 0;
  let high = starts.length - 1;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (starts[middle] <= clamped) low = middle;
    else high = middle - 1;
  }
  return { line: low, character: clamped - starts[low] };
}

function rangeOf(starts: number[], textLength: number, found: JavacDiagnostic): Range {
  if (typeof found.startPosition === 'number' && found.startPosition >= 0) {
    const end =
      typeof found.endPosition === 'number' && found.endPosition >= found.startPosition
        ? found.endPosition
        : found.startPosition;
    return {
      start: positionAt(starts, textLength, found.startPosition),
      end: positionAt(starts, textLength, end),
    };
  }
  // NOPOS: javac knows the line/column but not the span (both may be -1 too).
  const position: Position = {
    line: Math.max(0, (found.lineNumber ?? 1) - 1),
    character: Math.max(0, (found.columnNumber ?? 1) - 1),
  };
  return { start: position, end: position };
}

function severityOf(severity: string): DiagnosticSeverity {
  switch (severity) {
    case 'error':
      return DiagnosticSeverity.Error;
    case 'warning':
      return DiagnosticSeverity.Warning;
    default:
      return DiagnosticSeverity.Information;
  }
}

/**
 * Converts one compile's diagnostics. With an editable span, errors that start
 * outside it are dropped: the generated driver code is not the learner's, and
 * its errors would underline read-only text as if they were.
 */
export function toLspDiagnostics(
  found: readonly JavacDiagnostic[],
  text: string,
  editable?: { from: number; to: number },
): Diagnostic[] {
  const starts = lineStarts(text);
  const diagnostics: Diagnostic[] = [];
  for (const diagnostic of found) {
    const start = diagnostic.startPosition;
    if (editable && start >= 0 && (start < editable.from || start > editable.to)) continue;
    diagnostics.push({
      range: rangeOf(starts, text.length, diagnostic),
      severity: severityOf(diagnostic.severity),
      source: 'javac',
      message: diagnostic.message,
    });
  }
  return diagnostics;
}
