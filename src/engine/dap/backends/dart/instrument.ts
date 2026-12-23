/**
 * Statement instrumentation for DDC-emitted JavaScript.
 *
 * DDC keeps Dart local names as JS locals and embeds a column-accurate v3
 * source map in every module, so the JS statement instrumenter already knows
 * where the statements and live scopes are: this module only maps each of its
 * probes back to a Dart source position. A probe whose generated position has
 * no source-map segment stays unmapped: it never stops, so the debugger can
 * not silently stop on an unrelated Dart line.
 */
import { instrumentJavaScript } from '../javascript/instrument';
import type { DartSourceMap } from '../../../fast/dart-runtime';

/** One instrumented statement position, in both languages. */
export interface DartCheckpoint {
  /** Probe id in the instrumented JavaScript. */
  id: number;
  /** 1-based line in the Dart source. */
  line: number;
  /** 1-based column in the Dart source. */
  column: number;
  /** 1-based line in the emitted JavaScript. */
  jsLine: number;
  /** 1-based column in the emitted JavaScript. */
  jsColumn: number;
}

/** One decoded source-map segment. */
export interface MapSegment {
  /** 0-based column in the generated line. */
  genCol: number;
  /** 1-based line in the original source. */
  srcLine: number;
  /** 0-based column in the original source. */
  srcCol: number;
}

interface InstrumentedDartModule {
  code: string;
  /** Mapped checkpoints only, in generated source order. */
  checkpoints: DartCheckpoint[];
  /** Decoded source map, for mapping stack frames back to Dart. */
  segments: MapSegment[][];
  lineCount: number;
}

const BASE64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/** Decodes one base64-VLQ segment into its raw signed fields. */
function decodeVlq(segment: string): number[] {
  const values: number[] = [];
  let value = 0;
  let shift = 0;
  for (const char of segment) {
    const digit = BASE64.indexOf(char);
    value += (digit & 31) << shift;
    if (digit & 32) {
      shift += 5;
    } else {
      values.push(value & 1 ? -(value >>> 1) : value >>> 1);
      value = 0;
      shift = 0;
    }
  }
  return values;
}

/**
 * Decodes the `mappings` field of a v3 source map into rows of segments, one
 * row per generated line. Fields are VLQ delta-encoded across the whole map,
 * so decoding is stateful.
 */
function decodeMappings(mappings: string): MapSegment[][] {
  const rows: MapSegment[][] = [];
  let source = 0;
  let sourceLine = 0;
  let sourceColumn = 0;
  let name = 0;
  for (const rowText of mappings.split(';')) {
    let generatedColumn = 0;
    const row: MapSegment[] = [];
    for (const segmentText of rowText.split(',')) {
      if (!segmentText) continue;
      const values = decodeVlq(segmentText);
      generatedColumn += values[0];
      if (values.length >= 4) {
        source += values[1];
        sourceLine += values[2];
        sourceColumn += values[3];
        if (values.length >= 5) name += values[4];
      }
      row.push({ genCol: generatedColumn, srcLine: sourceLine + 1, srcCol: sourceColumn });
    }
    rows.push(row);
  }
  return rows;
}

/**
 * The original position a generated position maps to: the last segment at or
 * before it on the same generated line. Null when the line has no mapping
 * before that column.
 */
export function mapGeneratedPosition(
  segments: MapSegment[][],
  line: number,
  column: number,
): { line: number; column: number } | null {
  const row = segments[line - 1];
  if (!row?.length) return null;
  let found: MapSegment | null = null;
  for (const segment of row) {
    if (segment.genCol > column - 1) break;
    found = segment;
  }
  return found ? { line: found.srcLine, column: found.srcCol + 1 } : null;
}

/** Inserts a checkpoint before every mapped statement of a DDC module. */
export function instrumentDartModule(
  code: string,
  map: DartSourceMap | undefined,
): InstrumentedDartModule {
  const segments = map ? decodeMappings(map.mappings) : [];
  const program = instrumentJavaScript(code, 'main.js');
  const checkpoints: DartCheckpoint[] = [];
  for (const probe of program.probes) {
    const mapped = mapGeneratedPosition(segments, probe.line, probe.column);
    if (!mapped) continue;
    checkpoints.push({
      id: probe.id,
      line: mapped.line,
      column: mapped.column,
      jsLine: probe.line,
      jsColumn: probe.column,
    });
  }
  return { code: program.code, checkpoints, segments, lineCount: program.lineCount };
}
