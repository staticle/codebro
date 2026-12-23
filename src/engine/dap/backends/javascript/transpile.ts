/**
 * The seam between the JavaScript debug core and a source-to-source compiler.
 *
 * The core instruments whatever JavaScript `Transpiler` hands it and maps
 * every probe and stack frame back through the same `SourceMapper`. For plain
 * JavaScript the transpiler is the identity; the TypeScript layer supplies a
 * transpiler that compiles `.ts` and keeps its source map, without the core
 * knowing anything about TypeScript.
 */

/** One program after transpilation, with its line mapping back to the source. */
export interface SourceMapper {
  /** The JavaScript that will be instrumented and run. */
  code: string;
  /** 1-based generated line -> 1-based original line, or null when unmapped. */
  originalLine(generatedLine: number): number | null;
  /** 1-based original line -> 1-based generated line, or null when unmapped. */
  generatedLine(originalLine: number): number | null;
}

/** Compiles a source file for the debug core. */
export type Transpiler = (source: string, filename: string) => Promise<SourceMapper>;

/** JavaScript needs no compilation: generated lines are source lines. */
export const identityTranspiler: Transpiler = async (source) => ({
  code: source,
  originalLine: (generatedLine) => generatedLine,
  generatedLine: (originalLine) => originalLine,
});
