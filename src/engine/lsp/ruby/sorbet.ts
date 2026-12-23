/**
 * Loads Sorbet's wasm LSP build and drives its C ABI.
 *
 * The artifact is the sorbet.run playground payload (see
 * `scripts/wasm-assets.json`), fetched into `public/wasm/sorbet/`. Its ABI is
 * Sorbet's own `emscripten/main.cc`:
 *
 *   void lsp(void (*respond)(const char *), const char *message);
 *
 * `respond` is called once per outgoing JSON-RPC message, synchronously inside
 * `lsp`, so a `send` collects everything Sorbet answered for that message.
 * The Emscripten glue is a UMD bundle: under ESM it exports nothing, so its
 * text is wrapped in a blob module with an explicit export of the top-level
 * binding instead of being evaluated.
 */
import { runtimeLoadError, wasmAsset } from '../../fast/assets';
import type { JsonRpcMessage } from '../protocol';

/** The Emscripten module surface the LSP ABI needs. */
interface SorbetModule {
  addFunction(callback: (pointer: number) => void, signature: string): number;
  ccall(name: string, returnType: string | null, argTypes: string[], args: unknown[]): unknown;
  UTF8ToString(pointer: number): string;
}

/** Options the Emscripten factory understands. */
interface SorbetOptions {
  noInitialRun: boolean;
  locateFile(path: string): string;
  print(line: string): void;
  printErr(line: string): void;
}

type SorbetFactory = (options: SorbetOptions) => Promise<SorbetModule>;

const GLUE = ['sorbet', 'sorbet-wasm.js'];
const WASM = ['sorbet', 'sorbet-wasm.wasm'];

/** A loaded Sorbet LSP instance. */
export interface SorbetServer {
  /** Delivers one LSP message and returns every message Sorbet emitted. */
  send(message: JsonRpcMessage): JsonRpcMessage[];
}

/** The UMD glue's text as an ES module that exports its `Sorbet` binding. */
async function loadFactory(): Promise<SorbetFactory> {
  const url = wasmAsset(...GLUE);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status} ${response.statusText}`);
  const glue = await response.text();
  const blob = URL.createObjectURL(
    new Blob([glue, '\nexport default Sorbet;\n'], { type: 'text/javascript' }),
  );
  try {
    const module = (await import(/* @vite-ignore */ blob)) as { default: SorbetFactory };
    return module.default;
  } finally {
    URL.revokeObjectURL(blob);
  }
}

let factoryPromise: Promise<SorbetFactory> | null = null;

function factory(): Promise<SorbetFactory> {
  factoryPromise ??= loadFactory().catch((error: unknown) => {
    factoryPromise = null;
    throw error;
  });
  return factoryPromise;
}

function parseMessage(text: string): JsonRpcMessage[] {
  try {
    const parsed = JSON.parse(text) as JsonRpcMessage | JsonRpcMessage[];
    return Array.isArray(parsed) ? parsed : [parsed];
  } catch {
    return [];
  }
}

/**
 * Loads a fresh wasm instance and returns the LSP entry point over it. The
 * glue is loaded once, but Sorbet's LSP state machine accepts a single
 * initialize, so a pooled worker asks for a new instance per client session.
 */
export async function startSorbet(onLog: (line: string) => void): Promise<SorbetServer> {
  try {
    const create = await factory();
    const module = await create({
      noInitialRun: true,
      locateFile: (path) => (path.endsWith('.wasm') ? wasmAsset(...WASM) : path),
      print: (line) => onLog(line),
      printErr: (line) => onLog(line),
    });
    let outbox: JsonRpcMessage[] | null = null;
    const respond = module.addFunction((pointer: number) => {
      for (const message of parseMessage(module.UTF8ToString(pointer))) {
        outbox?.push(message);
      }
    }, 'vi');
    return {
      send(message) {
        const collected: JsonRpcMessage[] = [];
        outbox = collected;
        try {
          module.ccall('lsp', null, ['number', 'string'], [respond, JSON.stringify(message)]);
        } finally {
          outbox = null;
        }
        return collected;
      },
    };
  } catch (error) {
    throw new Error(runtimeLoadError('Sorbet (Ruby LSP)', wasmAsset(...GLUE), error));
  }
}
