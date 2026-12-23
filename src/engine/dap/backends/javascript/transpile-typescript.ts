/**
 * TypeScript -> JavaScript transpilation for the worker-hosted JS/TS debugger.
 *
 * The debugger instruments and runs JavaScript, but the user sets breakpoints
 * and reads stack frames in TypeScript. `transpileModule` emits the JavaScript
 * together with a source map for the single file; this module decodes that map
 * into a bidirectional line lookup, so a breakpoint requested on a `.ts` line
 * finds the generated line to instrument and a generated frame reports the
 * `.ts` line back.
 *
 * Only line numbers are exposed (`SourceMapper`), so the map is reduced to two
 * sorted lookups:
 * - original -> generated slides forward to the next mapped line. Blank and
 *   type-only lines have no output, and a breakpoint there belongs to the next
 *   statement (an interface above a function slides to the function).
 * - generated -> original takes the nearest mapped line at or before it, the
 *   standard source-map lookup for a position: a generated line without a
 *   mapping belongs to the source line that was being emitted.
 */
import type { SourceMapper, Transpiler } from './transpile';

/** One decoded source-map segment (lines and columns 0-based). */
interface Segment {
  generatedLine: number;
  generatedColumn: number;
  originalLine: number;
}

const BASE64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const BASE64_VALUES = new Map([...BASE64].map((char, value) => [char, value]));

/**
 * Transpiles one TypeScript file and returns the JavaScript plus its line map.
 * Syntactic errors reject, matching the fast runner's compile-error behavior.
 */
export const typescriptTranspiler: Transpiler = async (source, filename) => {
  const ts = await import('typescript');
  const result = ts.transpileModule(source, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.ESNext,
      sourceMap: true,
    },
    fileName: filename,
    reportDiagnostics: true,
  });
  const errors = (result.diagnostics ?? []).filter(
    (diagnostic) => diagnostic.category === ts.DiagnosticCategory.Error,
  );
  if (errors.length) {
    throw new Error(
      ts
        .formatDiagnostics(errors, {
          getCanonicalFileName: (file) => file,
          getCurrentDirectory: () => '',
          getNewLine: () => '\n',
        })
        .trim(),
    );
  }
  if (!result.sourceMapText) {
    throw new Error(`TypeScript produced no source map for ${filename}`);
  }

  const map = JSON.parse(result.sourceMapText) as { mappings?: string };
  if (!map.mappings) throw new Error(`TypeScript produced an empty source map for ${filename}`);

  return createLineMapper(stripSourceMapComment(result.outputText), decodeMappings(map.mappings));
};

/** Drops the `//# sourceMappingURL=` trailer: no `.map` file is ever served. */
function stripSourceMapComment(code: string): string {
  return code.replace(/\n?\/\/# sourceMappingURL=[^\n]*\s*$/, '');
}

/**
 * Decodes a source-map `mappings` string into segments.
 *
 * The encoding is a `;`-separated list of generated lines, each a `,`-separated
 * list of segments. A segment is 1, 4 or 5 base64 VLQ numbers: the generated
 * column, then the source index, original line and column (and an optional
 * name index). Every field except the generated column is a delta from the
 * previous segment, and the generated column resets on each line.
 */
function decodeMappings(mappings: string): Segment[] {
  // `transpileModule` compiles one file, so every segment belongs to the same
  // source and its index can be ignored.
  const segments: Segment[] = [];
  let originalLine = 0;
  let generatedLine = 0;
  for (const line of mappings.split(';')) {
    let generatedColumn = 0;
    for (const chunk of line.split(',')) {
      if (!chunk) continue;
      const fields = decodeVlq(chunk);
      generatedColumn += fields[0];
      if (fields.length < 4) continue;
      originalLine += fields[2];
      segments.push({ generatedLine, generatedColumn, originalLine });
    }
    generatedLine += 1;
  }
  return segments;
}

/** One segment's base64 VLQ numbers, sign applied. */
function decodeVlq(text: string): number[] {
  const values: number[] = [];
  let value = 0;
  let shift = 0;
  for (const char of text) {
    const digit = BASE64_VALUES.get(char);
    if (digit === undefined) throw new Error(`Invalid source map character '${char}'`);
    // Lowest bit of the accumulated number is the sign, the rest the magnitude.
    value += (digit & 31) * 2 ** shift;
    if (digit & 32) {
      shift += 5;
      continue;
    }
    values.push(value % 2 === 1 ? -(value - 1) / 2 : value / 2);
    value = 0;
    shift = 0;
  }
  return values;
}

/** Builds the bidirectional line lookup over decoded segments. */
function createLineMapper(code: string, segments: Segment[]): SourceMapper {
  /** Leftmost segment of each generated line. */
  const byGeneratedLine = new Map<number, Segment>();
  /** Earliest generated segment for each original line. */
  const byOriginalLine = new Map<number, Segment>();
  for (const segment of segments) {
    const generated = byGeneratedLine.get(segment.generatedLine);
    if (!generated || segment.generatedColumn < generated.generatedColumn) {
      byGeneratedLine.set(segment.generatedLine, segment);
    }
    const original = byOriginalLine.get(segment.originalLine);
    if (!original || segment.generatedLine < original.generatedLine) {
      byOriginalLine.set(segment.originalLine, segment);
    }
  }
  const generatedLines = [...byGeneratedLine.keys()].sort((a, b) => a - b);
  const originalLines = [...byOriginalLine.keys()].sort((a, b) => a - b);

  return {
    code,
    originalLine(generatedLine) {
      const segment = byGeneratedLine.get(nearestAtOrBefore(generatedLines, generatedLine - 1));
      return segment ? segment.originalLine + 1 : null;
    },
    generatedLine(originalLine) {
      const segment = byOriginalLine.get(nearestAtOrAfter(originalLines, originalLine - 1));
      return segment ? segment.generatedLine + 1 : null;
    },
  };
}

/** The largest value in `sorted` that is <= `value`. */
function nearestAtOrBefore(sorted: number[], value: number): number {
  let low = 0;
  let high = sorted.length - 1;
  let found = -1;
  while (low <= high) {
    const middle = (low + high) >> 1;
    if (sorted[middle] <= value) {
      found = sorted[middle];
      low = middle + 1;
    } else {
      high = middle - 1;
    }
  }
  return found;
}

/** The smallest value in `sorted` that is >= `value`. */
function nearestAtOrAfter(sorted: number[], value: number): number {
  let low = 0;
  let high = sorted.length - 1;
  let found = -1;
  while (low <= high) {
    const middle = (low + high) >> 1;
    if (sorted[middle] >= value) {
      found = sorted[middle];
      high = middle - 1;
    } else {
      low = middle + 1;
    }
  }
  return found;
}
