/**
 * Text-position helpers shared by the worker-hosted language servers: the
 * offset of every line start and the UTF-16 offset of an LSP position. Several
 * workers used to carry their own copy of each; one module keeps the mapping
 * identical everywhere.
 */

/** Offset of the first character of every line. */
export function lineStarts(text: string): number[] {
  const starts = [0];
  for (let index = 0; index < text.length; index += 1) {
    if (text.charCodeAt(index) === 10) starts.push(index + 1);
  }
  return starts;
}

/** The LSP position of a UTF-16 offset: a binary search over the line starts. */
export function positionAt(
  starts: readonly number[],
  offset: number,
): { line: number; character: number } {
  let low = 0;
  let high = starts.length - 1;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (starts[middle] <= offset) low = middle;
    else high = middle - 1;
  }
  return { line: low, character: offset - starts[low] };
}

/** UTF-16 offset of an LSP position in the document text. */
export function offsetAt(text: string, position: { line: number; character: number }): number {
  const lines = text.split('\n');
  const line = Math.min(Math.max(position.line, 0), Math.max(lines.length - 1, 0));
  let offset = 0;
  for (let index = 0; index < line; index += 1) offset += lines[index].length + 1;
  return Math.min(text.length, offset + Math.max(position.character, 0));
}