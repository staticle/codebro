/**
 * Maps the Scala 3 compiler's structured diagnostics to LSP diagnostics.
 *
 * The toolchain host reports lines counted from one (dotty counts from zero)
 * and columns counted from zero, so a line only loses one; end positions use
 * the same convention. Ranges are clamped to the buffer because the compiler
 * can point past the last line (an unclosed construct reports at end of file),
 * and LSP requires a range inside the document.
 */
import { DiagnosticSeverity, type Diagnostic, type Position, type Range } from '../protocol';

/** One entry of `ScalaToolchain.compile(...).diagnostics`. */
export interface ScalaCompilerDiagnostic {
  severity?: string | null;
  code?: string | null;
  name?: string | null;
  file?: string | null;
  line?: number | null;
  column?: number | null;
  endLine?: number | null;
  endColumn?: number | null;
  message?: string | null;
  text?: string | null;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function severityOf(severity: string | null | undefined): DiagnosticSeverity {
  switch (severity) {
    case 'warning':
      return DiagnosticSeverity.Warning;
    case 'info':
      return DiagnosticSeverity.Information;
    case 'hint':
      return DiagnosticSeverity.Hint;
    default:
      return DiagnosticSeverity.Error;
  }
}

/** The UTF-16 length of every line, for clamping positions into the buffer. */
function lineLengths(text: string): number[] {
  return text.split('\n').map((line) => line.length);
}

/**
 * A compiler coordinate as an LSP position. Lines are one-based on input and
 * zero-based on output; both sides count columns in UTF-16 code units.
 */
function positionOf(
  line: number | null | undefined,
  character: number | null | undefined,
  lengths: readonly number[],
): Position {
  const index = clamp((line ?? 1) - 1, 0, Math.max(lengths.length - 1, 0));
  return { line: index, character: clamp(character ?? 0, 0, lengths[index] ?? 0) };
}

/**
 * The end position, widened to at least one character: LSP allows an empty
 * range, but the editor underlines nothing for it.
 */
function endOf(start: Position, end: Position, lengths: readonly number[]): Position {
  const ordered = end.line < start.line || (end.line === start.line && end.character <= start.character);
  if (!ordered) return end;
  return { line: start.line, character: clamp(start.character + 1, 0, lengths[start.line] ?? 0) };
}

function rangeOf(lengths: readonly number[], diagnostic: ScalaCompilerDiagnostic): Range {
  const start = positionOf(diagnostic.line, diagnostic.column, lengths);
  const end = positionOf(
    diagnostic.endLine ?? diagnostic.line,
    diagnostic.endColumn,
    lengths,
  );
  return { start, end: endOf(start, end, lengths) };
}

/** Converts one compile's diagnostics into the editor's diagnostics. */
export function toLspDiagnostics(
  diagnostics: readonly ScalaCompilerDiagnostic[],
  text: string,
): Diagnostic[] {
  const lengths = lineLengths(text);
  return diagnostics.map((diagnostic) => ({
    range: rangeOf(lengths, diagnostic),
    severity: severityOf(diagnostic.severity),
    code: diagnostic.code ?? undefined,
    source: 'scala',
    message: (diagnostic.message ?? diagnostic.text ?? 'Scala compiler error').trim(),
  }));
}
