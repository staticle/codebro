/**
 * Byte offsets (php-parser, UTF-8) to LSP positions (UTF-16 code units).
 *
 * PHP strings are byte strings, so every position nikic/php-parser reports is
 * an offset into the UTF-8 encoding of the buffer. LSP positions count UTF-16
 * code units of the same text (the editor's native string indexing), and they
 * differ as soon as the buffer contains non-ASCII text: an emoji is four UTF-8
 * bytes but two UTF-16 units, and a CJK character is three bytes but one unit.
 * Converting naively would underline the wrong token.
 *
 * The mapper walks the text once per document version and keeps the code point
 * boundaries of both encodings; an offset inside a multi-byte character clamps
 * to the start of that character, which is the token boundary PHP meant.
 */
import { positionAt as linePositionAt } from '../text';

/** UTF-8 length of a code point, matching TextEncoder for lone surrogates. */
function utf8Length(codePoint: number): number {
  if (codePoint <= 0x7f) return 1;
  if (codePoint <= 0x7ff) return 2;
  if (codePoint <= 0xffff) return 3;
  return 4;
}

/** The largest index whose start is <= offset, or 0 when offset precedes all. */
function boundaryAt(starts: readonly number[], offset: number): number {
  return linePositionAt(starts, offset).line;
}

export interface OffsetMapper {
  /** UTF-16 offset of a UTF-8 byte offset. */
  toUtf16(byteOffset: number): number;
  /** UTF-8 byte offset of a UTF-16 offset. */
  toByte(utf16Offset: number): number;
}

/** Builds both directions of the UTF-8/UTF-16 offset mapping for `text`. */
export function offsetMapper(text: string): OffsetMapper {
  const byteStarts = [0];
  const unitStarts = [0];
  let bytes = 0;
  let units = 0;
  for (const character of text) {
    bytes += utf8Length(character.codePointAt(0) ?? 0);
    units += character.length;
    byteStarts.push(bytes);
    unitStarts.push(units);
  }
  return {
    toUtf16: (byteOffset) =>
      unitStarts[boundaryAt(byteStarts, Math.min(Math.max(byteOffset, 0), bytes))],
    toByte: (utf16Offset) =>
      byteStarts[boundaryAt(unitStarts, Math.min(Math.max(utf16Offset, 0), units))],
  };
}

export { lineStarts, positionAt } from '../text';

/** UTF-16 offset of an LSP position over precomputed line starts. */
export function lineOffsetAt(text: string, starts: readonly number[], position: { line: number; character: number }): number {
  const line = Math.min(Math.max(position.line, 0), starts.length - 1);
  return Math.min(text.length, starts[line] + Math.max(position.character, 0));
}
