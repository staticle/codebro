/**
 * Maps swift-frontend's textual diagnostics to LSP diagnostics.
 *
 * The frontend prints one header per diagnostic,
 *
 *   /build/main.swift:1:14: error: cannot convert value of type 'String' ...
 *
 * followed by the offending source line and a caret line whose `^~~~~` run
 * marks the span. Columns are 1-based UTF-8 byte offsets, while LSP positions
 * are 0-based UTF-16 code units, so every column goes through `utf16Column`
 * before it reaches the editor (an emoji or any non-ASCII text before the
 * error would otherwise shift every underline).
 *
 * Text output is the only span information available without decoding the
 * serialized `.dia` bitstream, so a range covers the caret run counted in
 * code points: exact for ASCII and BMP text, approximate where a glyph's
 * display width differs from its code-point count. A note is folded into the
 * message of the diagnostic it explains instead of becoming its own underline.
 */
import { DiagnosticSeverity, type Diagnostic, type Range } from '../protocol';

/** `file:line:column: severity: message`; the path is greedy up to a numeric field. */
const HEADER = /^(.+?):(\d+):(\d+): (error|warning|note|remark): (.*)$/;
/** A diagnostic without a position, e.g. a fatal driver error. */
const PLAIN = /^(error|warning|note|remark): (.*)$/;
/** A caret line: indentation, an optional gutter, then the `^~~~` run. */
const CARET = /^[\s|]*[\^~][\^~]*\s*$/;

const SEVERITY: Record<string, DiagnosticSeverity> = {
  error: DiagnosticSeverity.Error,
  warning: DiagnosticSeverity.Warning,
  note: DiagnosticSeverity.Information,
  remark: DiagnosticSeverity.Hint,
};

/** One header with the span width recovered from its caret line. */
interface DiagnosticBlock {
  file: string;
  line: string;
  column: string;
  severity: string;
  message: string;
  width: number;
}

/* ------------------------------- positions -------------------------------- */

/** UTF-8 length of one code point, without allocating an encoder. */
function utf8Width(codePoint: number): number {
  if (codePoint < 0x80) return 1;
  if (codePoint < 0x800) return 2;
  if (codePoint < 0x10000) return 3;
  return 4;
}

/** UTF-16 index of a 1-based UTF-8 byte column inside `line`. */
function utf16Column(line: string, byteColumn: number): number {
  const target = Math.max(byteColumn - 1, 0);
  let bytes = 0;
  let index = 0;
  while (index < line.length && bytes < target) {
    const codePoint = line.codePointAt(index) as number;
    const width = utf8Width(codePoint);
    // A column inside a code point (a malformed byte offset) clamps to its start.
    if (bytes + width > target) break;
    bytes += width;
    index += codePoint > 0xffff ? 2 : 1;
  }
  return index;
}

/** Advances `count` code points from `start`, clamped to the line. */
function advanceCodePoints(line: string, start: number, count: number): number {
  let index = start;
  for (let step = 0; step < count && index < line.length; step += 1) {
    index += (line.codePointAt(index) as number) > 0xffff ? 2 : 1;
  }
  return index;
}

/** The LSP range of a header's position and its caret width. */
function rangeOf(
  documentLines: string[],
  lineText: string,
  columnText: string,
  width: number,
): Range {
  const line = Math.max(Number(lineText) - 1, 0);
  const source = documentLines[line] ?? '';
  const start = utf16Column(source, Number(columnText));
  const end = advanceCodePoints(source, start, width || 1);
  return {
    start: { line, character: start },
    end: { line, character: Math.max(end, start) },
  };
}

/* ------------------------------- stderr text ------------------------------- */

/** Width of the caret run, in code points; 0 when the line has no caret. */
function caretWidth(line: string): number {
  const start = line.search(/[\^~]/);
  if (start < 0) return 0;
  let end = start;
  while (end < line.length && (line[end] === '^' || line[end] === '~')) end += 1;
  return end - start;
}

/**
 * The caret line of the diagnostic that starts at `from`, if any. The source
 * echo sits directly above it; Swift omits the echo for some errors.
 */
function caretIndexAfter(lines: string[], from: number): number | null {
  for (let index = from; index < Math.min(from + 2, lines.length); index += 1) {
    if (CARET.test(lines[index])) return index;
  }
  return null;
}

/** Splits stderr into header blocks, dropping the source and caret echoes. */
function diagnosticBlocks(lines: string[]): {
  blocks: DiagnosticBlock[];
  unpositioned: string[];
} {
  const blocks: DiagnosticBlock[] = [];
  const unpositioned: string[] = [];
  for (let index = 0; index < lines.length; index += 1) {
    const header = HEADER.exec(lines[index]);
    if (!header) {
      const plain = PLAIN.exec(lines[index]);
      if (plain) unpositioned.push(`${plain[1]}: ${plain[2]}`);
      continue;
    }
    const [, file, line, column, severity, message] = header;
    const caret = caretIndexAfter(lines, index + 1);
    const width = caret === null ? 0 : caretWidth(lines[caret]);
    // The echoed source and caret lines belong to this diagnostic.
    if (caret !== null) index = caret;
    blocks.push({ file, line, column, severity, message, width });
  }
  return { blocks, unpositioned };
}

function isNote(severity: string): boolean {
  return severity === 'note' || severity === 'remark';
}

/** Folds a note into the diagnostic it explains; false when there is none. */
function appendNote(diagnostics: Diagnostic[], severity: string, message: string): boolean {
  const previous = diagnostics[diagnostics.length - 1];
  if (!previous) return false;
  previous.message += `\n${severity}: ${message}`;
  return true;
}

/** A failure with no positioned diagnostic still has to reach the editor. */
function withFallback(diagnostics: Diagnostic[], unpositioned: string[]): Diagnostic[] {
  if (diagnostics.length > 0 || unpositioned.length === 0) return diagnostics;
  return [
    {
      range: { start: { line: 0, character: 0 }, end: { line: 0, character: 0 } },
      severity: DiagnosticSeverity.Error,
      source: 'swift',
      message: unpositioned.join('\n'),
    },
  ];
}

/**
 * Parses the frontend's stderr into diagnostics for `text`, the open
 * document. Diagnostics about other files (sysroot headers, for example)
 * have ranges that do not map onto the document, so they are dropped.
 */
export function parseSwiftDiagnostics(
  stderr: string,
  text: string,
  sourcePath: string,
): Diagnostic[] {
  const documentLines = text.split('\n');
  const { blocks, unpositioned } = diagnosticBlocks(stderr.split('\n'));
  const diagnostics: Diagnostic[] = [];
  for (const block of blocks) {
    if (block.file !== sourcePath) continue;
    const range = rangeOf(documentLines, block.line, block.column, block.width);
    if (isNote(block.severity) && appendNote(diagnostics, block.severity, block.message)) {
      continue;
    }
    diagnostics.push({
      range,
      severity: SEVERITY[block.severity],
      source: 'swift',
      message: block.message,
    });
  }
  return withFallback(diagnostics, unpositioned);
}
