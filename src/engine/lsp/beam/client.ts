/**
 * The LSP worker's handle on the AtomVM runtime.
 *
 * AtomVM runs in a nested Web Worker (`runtime-worker.ts`) so a wedged BEAM
 * call can be terminated from outside: a warning-producing compile never
 * yields, and neither a page timer nor a BEAM-side timeout can interrupt it
 * once the wasm is stuck. This class owns that worker, serializes every call
 * through one queue (single-flight: the VM runs one program at a time) and
 * recycles the worker after a timeout, so the next request boots a fresh one
 * instead of inheriting a hung VM.
 *
 * The first request pays the AtomVM boot (~5-11 s on the reference host);
 * later requests are milliseconds. Boot and calls have separate budgets.
 */
import { JsonRpcTransport, type ByteChannel } from '../transport';

/** AtomVM boot plus the first program, on a slow host. */
const BOOT_TIMEOUT_MS = 120_000;
/** One analyzed program; a clean Erlang compile is <1 s, a slow one ~10 s. */
const CALL_TIMEOUT_MS = 30_000;

/** One diagnostic as the BEAM program returns it. */
export interface BeamDiagnostic {
  line: number;
  character: number;
  endCharacter: number;
  severity: number;
  source: string;
  message: string;
}

/** One completion item as the BEAM program returns it. */
interface BeamCompletionItem {
  label: string;
  kind: number;
}

interface AnalyzeResult {
  diagnostics?: BeamDiagnostic[];
}

interface CompleteResult {
  items?: BeamCompletionItem[];
}

export class BeamRuntime {
  private worker: Worker | null = null;
  private transport: JsonRpcTransport | null = null;
  private booted = false;
  /** Tail of the single-flight queue; every VM call waits for the previous one. */
  private queue: Promise<unknown> = Promise.resolve();

  /** Analyzes one document; rejects when the call timed out or the VM died. */
  analyze(language: 'elixir' | 'erlang', text: string): Promise<BeamDiagnostic[]> {
    return this.request<AnalyzeResult>('beam/analyze', { language, text }).then(
      (result) => result?.diagnostics ?? [],
    );
  }

  /** Completes the word before the cursor; rejects on timeout or VM death. */
  complete(word: string): Promise<BeamCompletionItem[]> {
    return this.request<CompleteResult>('beam/complete', { word }).then(
      (result) => result?.items ?? [],
    );
  }

  private request<T>(method: string, params: unknown): Promise<T> {
    const run = async (): Promise<T> => {
      const transport = this.start();
      const timeout = this.booted ? CALL_TIMEOUT_MS : BOOT_TIMEOUT_MS;
      try {
        const result = await transport.request<T>(method, params, timeout);
        this.booted = true;
        return result;
      } catch (error) {
        // A hung program leaves the VM unusable; the next request gets a new one.
        this.recycle();
        throw error;
      }
    };
    const next = this.queue.then(run, run);
    this.queue = next.then(
      () => undefined,
      () => undefined,
    );
    return next;
  }

  private start(): JsonRpcTransport {
    if (this.transport) return this.transport;
    const worker = new Worker(new URL('./runtime-worker.ts', import.meta.url), {
      type: 'module',
    });
    const transport = new JsonRpcTransport(
      {
        write: async (data) => worker.postMessage(data, [data.buffer]),
        close: async () => worker.terminate(),
      } satisfies ByteChannel,
    );
    worker.onmessage = (event: MessageEvent<Uint8Array>) => {
      if (event.data instanceof Uint8Array) transport.push(event.data);
    };
    worker.onerror = () => this.recycle();
    worker.onmessageerror = () => this.recycle();
    this.worker = worker;
    this.transport = transport;
    return transport;
  }

  /** Drops the VM worker; pending requests reject through the transport. */
  private recycle(): void {
    const transport = this.transport;
    const worker = this.worker;
    this.transport = null;
    this.worker = null;
    this.booted = false;
    void transport?.dispose(new Error('The BEAM runtime was restarted')).catch(() => undefined);
    worker?.terminate();
  }
}
