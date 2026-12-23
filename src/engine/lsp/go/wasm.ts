/**
 * Loads the Go language server runtime: the Go wasm, its wasm_exec.js glue,
 * and the stdlib export-data bundle the type checker imports from.
 *
 * Assets are built by scripts/go-lsp-build.mjs into public/wasm/go-lsp/
 * (gitignored) and served like any other public asset. The export bundle is a
 * gzipped archive of compiler export data; it is decompressed and indexed here
 * so the Go importer can look a package up synchronously during type checking
 * (fetch is async and cannot run inside a wasm callback).
 */
import { wasmAsset } from '../../fast/assets';

/** The wasm_exec.js Go class. */
interface GoRuntime {
  importObject: WebAssembly.Imports;
  run(instance: WebAssembly.Instance): Promise<void>;
}

interface GoConstructor {
  new (): GoRuntime;
}

/** The globals the Go program calls back into. */
interface GoBridgeGlobals {
  Go?: GoConstructor;
  __codebroGoLspReceive?: (data: Uint8Array) => void;
  __codebroGoLspSend?: (data: Uint8Array) => void;
  __codebroGoLspReady?: () => void;
  __codebroGoLspExport?: (path: string) => Uint8Array | null;
}

const globals = globalThis as unknown as GoBridgeGlobals;

const MAGIC = 'CGLSPEXP';
const VERSION = 1;

/** Parses the export-data archive written by scripts/go-lsp-build.mjs. */
function parseExportArchive(bytes: Uint8Array): Map<string, Uint8Array> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const decoder = new TextDecoder();
  const magic = decoder.decode(bytes.subarray(0, MAGIC.length));
  if (magic !== MAGIC) throw new Error('The Go export data is not a codebro archive.');
  let offset = MAGIC.length;
  const version = view.getUint32(offset, true);
  offset += 4;
  if (version !== VERSION) {
    throw new Error(`Unsupported Go export data version ${version}; rebuild it with scripts/go-lsp-build.mjs.`);
  }
  const count = view.getUint32(offset, true);
  offset += 4;
  const archive = new Map<string, Uint8Array>();
  for (let index = 0; index < count; index += 1) {
    const nameLength = view.getUint16(offset, true);
    offset += 2;
    const name = decoder.decode(bytes.subarray(offset, offset + nameLength));
    offset += nameLength;
    const dataLength = view.getUint32(offset, true);
    offset += 4;
    archive.set(name, bytes.subarray(offset, offset + dataLength));
    offset += dataLength;
  }
  return archive;
}

async function gunzip(bytes: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('This browser cannot decompress the Go export data (no DecompressionStream).');
  }
  const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function loadExportArchive(): Promise<Map<string, Uint8Array>> {
  const response = await fetch(wasmAsset('go-lsp', 'exports.bin.gz'));
  if (!response.ok) {
    throw new Error(
      `Could not load the Go export data from ${wasmAsset('go-lsp', 'exports.bin.gz')} (${response.status}). Run 'node scripts/go-lsp-build.mjs'.`,
    );
  }
  return parseExportArchive(await gunzip(new Uint8Array(await response.arrayBuffer())));
}

async function loadWasm(): Promise<ArrayBuffer> {
  const response = await fetch(wasmAsset('go-lsp', 'go-lsp.wasm'));
  if (!response.ok) {
    throw new Error(
      `Could not load the Go language server from ${wasmAsset('go-lsp', 'go-lsp.wasm')} (${response.status}). Run 'node scripts/go-lsp-build.mjs'.`,
    );
  }
  return response.arrayBuffer();
}

interface GoLspHandlers {
  /** Receives the server's Content-Length framed output. */
  send(data: Uint8Array): void;
}

/** The running Go server, with the channel the worker feeds requests into. */
export interface GoLspBridge {
  receive(data: Uint8Array): void;
}

/**
 * Starts the Go server and resolves once it registered its JS entry points.
 * Call it once per worker: the Go runtime is a singleton.
 */
export async function startGoLsp(handlers: GoLspHandlers): Promise<GoLspBridge> {
  await import(/* @vite-ignore */ wasmAsset('go-lsp', 'wasm_exec.js'));
  const Go = globals.Go;
  if (!Go) throw new Error('The Go wasm_exec.js did not register the Go runtime.');
  const [wasm, archive] = await Promise.all([loadWasm(), loadExportArchive()]);
  globals.__codebroGoLspExport = (path) => archive.get(path) ?? null;
  globals.__codebroGoLspSend = handlers.send;
  let readyResolve!: () => void;
  let readyReject!: (reason: Error) => void;
  const ready = new Promise<void>((resolve, reject) => {
    readyResolve = resolve;
    readyReject = reject;
  });
  globals.__codebroGoLspReady = readyResolve;
  const go = new Go();
  const { instance } = await WebAssembly.instantiate(wasm, go.importObject);
  void go.run(instance).then(
    () => readyReject(new Error('The Go language server exited during startup.')),
    (error: unknown) =>
      readyReject(error instanceof Error ? error : new Error(String(error))),
  );
  await ready;
  const receive = globals.__codebroGoLspReceive;
  if (!receive) throw new Error('The Go language server did not register its receive function.');
  return { receive };
}
