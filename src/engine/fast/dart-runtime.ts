/**
 * Loading the Dart runtime (@live-codes/dart-wasm) in a Web Worker.
 *
 * The fast engine worker and the wasm-hosted Dart DAP backend both need the
 * same three pieces: the DDC wasm compiler, the DDC module loader plus SDK
 * (evaluated as classic scripts against a minimal document shim), and the
 * compiled module types the compiler returns. They live here so neither worker
 * has to import the other (the fast worker has top-level side effects).
 */
import { runtimeLoadError, wasmAsset } from './assets';

const DART_WASM_BASE = `${wasmAsset('dart', 'dist')}/`;
const DART_ASSET_BASE = `${DART_WASM_BASE}dart/`;

/** One module of a compiled Dart library bundle. */
export interface DartCompiledModule {
  name: string;
  code: string;
  /**
   * Parsed v3 source map embedded in the module (DDC appends a
   * `setSourceMap` call). Not part of the compiler's documented shape, but
   * the shipped package returns it; consumers treat it as optional.
   */
  map?: DartSourceMap;
}

export interface DartProgram {
  libraryUri: string;
  modules: DartCompiledModule[];
}

export interface DartCompiler {
  /**
   * Compiles one program. `file` names it inside the compiler workspace: a
   * debug session that runs twice in the same worker needs a fresh name, since
   * the DDC embedder refuses to define an already-defined library.
   */
  compile(code: string, options?: { file?: string }): Promise<DartProgram>;
}

interface DartWasmModule {
  createCompiler(options: { engine: 'dart'; baseUrl: string }): Promise<DartCompiler>;
}

/** The subset of a v3 source map that debugging needs. */
export interface DartSourceMap {
  sources?: string[];
  names?: string[];
  mappings: string;
  file?: string;
}

/** Object metadata from the DDC runtime's `Debugger` API. */
export interface DartObjectMetadata {
  className?: string;
  libraryId?: string | null;
  runtimeKind?: string;
  length?: number;
  typeName?: string;
}

/**
 * The DDC runtime metadata API (`dartDevEmbedder.debugger`). It is the
 * debugger-facing half of the DDC runtime: object metadata, field names,
 * collection ranges and dynamic dispatch for REPL evaluation. It has no
 * breakpoint or step API.
 */
export interface DartDebugger {
  getObjectMetadata(value: unknown): DartObjectMetadata;
  getObjectFieldNames(value: unknown): string[];
  getSubRange(value: unknown, offset: number, count: number): unknown;
  getMapElements(value: unknown): { keys: unknown[]; values: unknown[] };
  getSetElements(value: unknown): { entries: unknown[] };
  callInstanceMethod(instance: unknown, name: string, args: unknown[]): unknown;
  getSourceMap(name: string): unknown;
}

/** The DDC runtime embedder the compiled modules register themselves on. */
export interface DartEmbedder {
  runMain(libraryUri: string, options?: Record<string, unknown>): unknown;
  readonly debugger?: DartDebugger;
}

function runtimeLoadHint(error: unknown): string {
  return runtimeLoadError('Dart', DART_WASM_BASE, error);
}

/* --------------------------------- Compiler --------------------------------- */

function importCompiler(): Promise<DartCompiler> {
  const moduleUrl = `${DART_WASM_BASE}dart-wasm.mjs`;
  return import(/* @vite-ignore */ moduleUrl).then((module: DartWasmModule) =>
    module.createCompiler({ engine: 'dart', baseUrl: DART_WASM_BASE }),
  );
}

let compilerPromise: Promise<DartCompiler> | null = null;

/** The DDC compiler, created once per worker. */
export function loadCompiler(): Promise<DartCompiler> {
  compilerPromise ??= importCompiler().catch((error: unknown) => {
    compilerPromise = null;
    throw new Error(runtimeLoadHint(error));
  });
  return compilerPromise;
}

/* ------------------------------- Runtime assets ------------------------------ */

async function fetchText(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not download ${url} (HTTP ${response.status}).`);
  return response.text();
}

/** The SDK is vendored gzipped; the browser decompresses it while streaming. */
async function fetchGzipText(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok || !response.body) {
    throw new Error(`Could not download ${url} (HTTP ${response.status}).`);
  }
  const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).text();
}

/** Runs a classic script (the DDC loader and SDK are not ES modules). */
export function evaluateScript(code: string): void {
  (0, eval)(code);
}

interface DocumentShim {
  baseURI: string;
  currentScript: { src: string };
  head: { appendChild(node: unknown): void };
  body: Record<string, unknown>;
  getElementsByTagName(name: string): unknown[];
  createElement(name: string): { remove(): void };
}

/**
 * The Dart SDK only reaches for the DOM when dart:html is used, but the DDC
 * module loader reads `document.currentScript` and `document.head` while it
 * initializes. A shim with those fields is enough for console programs.
 */
function installDocumentShim(): void {
  const globals = globalThis as unknown as { document?: DocumentShim; window?: unknown };
  if (globals.document) return;
  globals.document = {
    baseURI: DART_WASM_BASE,
    currentScript: { src: `${DART_ASSET_BASE}ddc_module_loader.js` },
    head: { appendChild() {} },
    body: {},
    getElementsByTagName: () => [],
    createElement: () => ({ remove() {} }),
  };
  globals.window = globalThis;
}

let embedderPromise: Promise<DartEmbedder> | null = null;

/**
 * Evaluates the DDC module loader and the Dart SDK, then returns the embedder
 * they register on the global scope. The SDK expects a browser realm, so the
 * document shim is installed first.
 *
 * Created once per worker: the SDK defines its libraries on the embedder and
 * refuses to define them again, and a debug session reuses its worker for the
 * next run.
 */
export function loadEmbedder(): Promise<DartEmbedder> {
  embedderPromise ??= createEmbedder().catch((error: unknown) => {
    embedderPromise = null;
    throw error;
  });
  return embedderPromise;
}

async function createEmbedder(): Promise<DartEmbedder> {
  try {
    installDocumentShim();
    evaluateScript(await fetchText(`${DART_ASSET_BASE}ddc_module_loader.js`));
    evaluateScript(await fetchGzipText(`${DART_ASSET_BASE}dart_sdk.js.gz`));
  } catch (error) {
    throw new Error(runtimeLoadHint(error));
  }
  const embedder = (globalThis as unknown as { dartDevEmbedder?: DartEmbedder }).dartDevEmbedder;
  if (!embedder) throw new Error('The Dart runtime did not register its embedder.');
  return embedder;
}
