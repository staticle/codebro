/**
 * Kotlin → JavaScript transpiler for the JavaScript debug core.
 *
 * Kotlin runs in the browser as Kotlin/JS, so the debuggee is JavaScript and
 * the existing JS instrumenter/probe runtime does the real work. What Kotlin
 * lacks is a line map: the shipped K2 wasm compiler host emits one `main.mjs`
 * with no source map and ignores compiler arguments. The substitute is
 * marker-derived: `instrumentKotlinSource` inserts `__codebroProbe(id)` calls
 * at Kotlin statement boundaries, compilation preserves them in order, and the
 * generated JS lines that follow each marker are attributed to that marker's
 * Kotlin line. `instrumentJavaScript` then probes the statements as usual and
 * this mapper turns probe lines back into Kotlin lines for breakpoints, stack
 * frames and stepping.
 */
import { wasmAsset } from '../../../fast/assets';
import type { SourceMapper } from '../javascript/transpile';
import { instrumentKotlinSource, type KotlinMarker } from './instrument-source';

const KOTLIN_WASM_BASE = `${wasmAsset('kotlin')}/`;
const KOTLIN_WASM_ENTRY = `${KOTLIN_WASM_BASE}src/index.js`;
const KOTLIN_WASM_ASSETS = `${KOTLIN_WASM_BASE}assets/`;

const PROBE = '__codebroProbe';

/** Declared after the user's code so the marker calls compile without shifting lines. */
const PROBE_DECLARATION = `\nexternal fun ${PROBE}(id: Int)\n`;

const PROBE_CALL = new RegExp(`${PROBE}\\((\\d+)\\)`, 'g');

/** Markers the retry may drop before a remaining error is reported as-is. */
const MAX_MARKER_DROPS = 2;

interface CompiledFile {
  name: string;
  content: string;
  encoding: string;
}

interface KotlinCompileResult {
  ok: boolean;
  errors: string[];
  files: CompiledFile[];
}

interface KotlinCompiler {
  compile(code: string): Promise<KotlinCompileResult>;
}

interface KotlinWasmModule {
  createCompiler(options: { target: 'js'; baseUrl: string; warm?: boolean }): Promise<KotlinCompiler>;
}

let compilerPromise: Promise<KotlinCompiler> | null = null;

/** Loads the same vendored K2 compiler image the fast Kotlin runner uses. */
function loadCompiler(): Promise<KotlinCompiler> {
  if (!compilerPromise) {
    const load = (async () => {
      const module = (await import(/* @vite-ignore */ KOTLIN_WASM_ENTRY)) as KotlinWasmModule;
      return module.createCompiler({ target: 'js', baseUrl: KOTLIN_WASM_ASSETS, warm: false });
    })();
    compilerPromise = load;
    load.catch(() => {
      if (compilerPromise === load) compilerPromise = null;
    });
  }
  return compilerPromise;
}

/**
 * Starts loading the K2 compiler image and compiles `source` ahead of a
 * launch. The debug dock calls it when it opens, so the multi-second image
 * startup overlaps with the user reading the dock instead of landing inside
 * `connect`. `kotlinTranspiler` reuses the result when the source is unchanged.
 */
export function prewarmKotlinCompiler(source?: string): Promise<void> {
  return kotlinTranspiler(source || 'fun main() {}').then(() => undefined);
}

/* ------------------------------- compilation ------------------------------- */

/** Kotlin line of the first compiler error, or null when it cannot be parsed. */
function errorLine(errors: readonly string[]): number | null {
  for (const error of errors) {
    const match = /:(\d+):\d+: error:/.exec(error);
    if (match) return Number(match[1]);
  }
  return null;
}

/** The marker line to drop for an error: nearest to it, earlier on a tie. */
function nearestMarkerLine(markers: readonly KotlinMarker[], line: number | null): number | null {
  if (!markers.length) return null;
  if (line === null) return markers[markers.length - 1].line;
  let best = markers[0];
  for (const marker of markers) {
    const distance = Math.abs(marker.line - line);
    const bestDistance = Math.abs(best.line - line);
    if (distance < bestDistance || (distance === bestDistance && marker.line < best.line)) {
      best = marker;
    }
  }
  return best.line;
}

function mainModule(files: readonly CompiledFile[]): CompiledFile | undefined {
  return (
    files.find((file) => file.name === 'main.mjs') ??
    files.find((file) => /\.m?js$/.test(file.name))
  );
}

interface MarkedProgram {
  js: string;
  markers: KotlinMarker[];
}

/**
 * Compiles Kotlin with markers. A marker that makes the source invalid (for
 * example inside a construct the scanner misjudged) is dropped and the source
 * recompiled, so the output always compiles at the cost of losing that line's
 * breakpoint instead of failing the whole session. The budget keeps a genuine
 * syntax error from paying for a compile per marker.
 */
async function compileKotlin(source: string): Promise<MarkedProgram> {
  if (source.includes(PROBE)) {
    throw new Error(`The Kotlin debugger reserves the name ${PROBE}.`);
  }
  const compiler = await loadCompiler();
  const skip = new Set<number>();
  let errors: string[] = [];
  for (let drops = 0; ; drops++) {
    const { code, markers } = instrumentKotlinSource(source, skip);
    const result = await compiler.compile(code + PROBE_DECLARATION);
    if (result.ok) {
      const module = mainModule(result.files);
      if (!module) throw new Error('The Kotlin compiler produced no JavaScript.');
      PROBE_CALL.lastIndex = 0;
      if (markers.length && !PROBE_CALL.test(module.content)) {
        throw new Error('The Kotlin debugger markers did not survive compilation.');
      }
      return { js: module.content, markers };
    }
    errors = result.errors;
    const line = nearestMarkerLine(markers, errorLine(errors));
    if (line === null || drops >= MAX_MARKER_DROPS) {
      throw new Error(`Kotlin compilation failed:\n${errors.join('\n') || 'unknown error'}`);
    }
    skip.add(line);
  }
}

/* -------------------------------- line mapping -------------------------------- */

/** End of the JS string starting at `start`, or of the file when unterminated. */
function quotedJsEnd(source: string, start: number, quote: string): number {
  let i = start + 1;
  while (i < source.length && source[i] !== quote) {
    if (source[i] === '\\') i++;
    else if (source[i] === '\n' && quote !== '`') break;
    i++;
  }
  return Math.min(i + 1, source.length);
}

/** End of the string or comment starting at `start`, or `start` for plain code. */
function maskedEnd(source: string, start: number): number {
  const char = source[start];
  if (char === '/' && source[start + 1] === '/') {
    const newline = source.indexOf('\n', start);
    return newline < 0 ? source.length : newline;
  }
  if (char === '/' && source[start + 1] === '*') {
    const close = source.indexOf('*/', start + 2);
    return close < 0 ? source.length : close + 2;
  }
  if (char === '"' || char === "'" || char === '`') return quotedJsEnd(source, start, char);
  return start;
}

/** JS strings and comments replaced by spaces, keeping offsets and lines stable. */
function maskJavaScript(source: string): string {
  const parts: string[] = [];
  let cursor = 0;
  let i = 0;
  while (i < source.length) {
    const end = maskedEnd(source, i);
    if (end === i) {
      i++;
      continue;
    }
    parts.push(source.slice(cursor, i), source.slice(i, end).replace(/[^\n]/g, ' '));
    cursor = end;
    i = end;
  }
  parts.push(source.slice(cursor));
  return parts.join('');
}

/** Brace depth at the start of each 1-based line. */
function lineDepths(masked: string): number[] {
  const depths: number[] = [];
  let depth = 0;
  for (const line of masked.split('\n')) {
    depths.push(depth);
    for (const char of line) {
      if (char === '{') depth++;
      else if (char === '}') depth = Math.max(0, depth - 1);
    }
  }
  return depths;
}

interface Anchor {
  /** 1-based JS line of the marker call. */
  line: number;
  /** Kotlin line it maps to. */
  kotlin: number;
  /** Last JS line still inside the marker's block. */
  blockEnd: number;
}

/** Marker calls found in the generated JS, in program order. */
function findAnchors(js: string, markers: readonly KotlinMarker[]): Anchor[] {
  const kotlinById = new Map(markers.map((marker) => [marker.id, marker.line]));
  const depths = lineDepths(maskJavaScript(js));
  const anchors: Anchor[] = [];
  js.split('\n').forEach((text, index) => {
    PROBE_CALL.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = PROBE_CALL.exec(text))) {
      const kotlin = kotlinById.get(Number(match[1]));
      if (kotlin === undefined) continue;
      const line = index + 1;
      if (anchors.length && anchors[anchors.length - 1].line === line) continue;
      const depth = depths[index];
      let end = depths.length;
      for (let next = index + 1; next < depths.length; next++) {
        if (depths[next] < depth) {
          end = next;
          break;
        }
      }
      anchors.push({ line, kotlin, blockEnd: end });
    }
  });
  return anchors;
}

/**
 * The Kotlin line of every JS line: a line belongs to the closest marker above
 * it when it is still in that marker's block and at the marker's brace depth.
 * Lines outside (the inlined stdlib, module glue) stay unmapped and can never
 * be armed by a breakpoint.
 */
function mapLines(js: string, anchors: readonly Anchor[]): (number | null)[] {
  const depths = lineDepths(maskJavaScript(js));
  const mapped: (number | null)[] = new Array(depths.length).fill(null);
  let cursor = 0;
  let anchor: Anchor | null = null;
  for (let index = 0; index < depths.length; index++) {
    while (cursor < anchors.length && anchors[cursor].line <= index + 1) {
      anchor = anchors[cursor++];
    }
    if (!anchor || index + 1 > anchor.blockEnd) continue;
    if (depths[index] !== depths[anchor.line - 1]) continue;
    mapped[index] = anchor.kotlin;
  }
  return mapped;
}

/** The marker call text blanked out, leaving its `;` as an empty statement. */
function stripMarkers(js: string): string {
  return js.replace(new RegExp(PROBE_CALL.source, 'g'), (call) => ' '.repeat(call.length));
}

/** Builds the Kotlin line map for one compiled program. */
function createKotlinMapper(js: string, markers: readonly KotlinMarker[]): SourceMapper {
  const anchors = findAnchors(js, markers);
  const mapped = mapLines(js, anchors);
  return {
    code: stripMarkers(js),
    originalLine: (generatedLine) => mapped[generatedLine - 1] ?? null,
    generatedLine: (originalLine) => {
      const index = mapped.indexOf(originalLine);
      return index < 0 ? null : index + 1;
    },
  };
}

/**
 * Last transpiled source and its mapper. The dock prewarms with the exact
 * source a launch will carry, so the launch reuses the finished result instead
 * of compiling twice; an edited source simply replaces the entry.
 */
let lastTranspile: { source: string; mapper: Promise<SourceMapper> } | null = null;

export const kotlinTranspiler = async (source: string): Promise<SourceMapper> => {
  if (lastTranspile?.source === source) return lastTranspile.mapper;
  const mapper = compileKotlin(source).then(({ js, markers }) => createKotlinMapper(js, markers));
  const entry = { source, mapper };
  lastTranspile = entry;
  mapper.catch(() => {
    if (lastTranspile === entry) lastTranspile = null;
  });
  return mapper;
};
