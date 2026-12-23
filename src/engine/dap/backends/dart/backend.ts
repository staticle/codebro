/**
 * Dart debug backend hosted in a Web Worker next to the DDC runtime.
 *
 * The fast Dart engine already runs DDC-emitted JavaScript in a worker, so the
 * debugger is an instrumenting one over that same output: `launch` compiles the
 * program with the shipped wasm DDC compiler, inserts a checkpoint before
 * every mapped statement, and loads the DDC SDK; `start` runs `main` while
 * checkpoints block through `host.stopped`. Breakpoints are Dart source lines,
 * resolved through the module's embedded source map; inspection and evaluation
 * use the DDC runtime's metadata API on the live Dart values.
 *
 * Only synchronous Dart code is supported: DDC compiles `async` bodies to state
 * machines whose locals live on `asyncScope`, which the probe thunk cannot see.
 */
import { evaluateScript, loadCompiler, loadEmbedder, type DartEmbedder } from '../../../fast/dart-runtime';
import type { Breakpoint, LanguageId } from '../../../../types';
import type {
  DapBreakpoint,
  DapCapabilities,
  DapEvaluateBody,
  DapScope,
  DapStackTraceBody,
  DapThread,
  DapVariable,
} from '../../protocol';
import type { BackendHost, DebugBackend, LaunchArguments } from '../../worker/backend';
import { instrumentDartModule } from './instrument';
import { DART_MODULE_URL, DartProbeRuntime } from './runtime';

export const languages: LanguageId[] = ['dart'];

/**
 * Dart's print goes to `dartPrint` when the embedder defines it (the SDK's
 * `printString` checks it before the console), so program output is routed to
 * the DAP output events without touching the console the adapter logs on.
 */
function installPrintHook(host: BackendHost): () => void {
  const globals = globalThis as unknown as { dartPrint?: (line: string) => void };
  const previous = globals.dartPrint;
  globals.dartPrint = (line) => {
    try {
      host.output(String(line));
    } catch {
      // A closed session drops late output instead of failing the program.
    }
  };
  return () => {
    if (previous) globals.dartPrint = previous;
    else delete globals.dartPrint;
  };
}

class DartDebugBackend implements DebugBackend {
  readonly languages = languages;

  readonly capabilities: DapCapabilities = {
    supportsConfigurationDoneRequest: true,
    supportsEvaluateForHovers: true,
    supportsSetVariable: false,
  };

  private host: BackendHost | null = null;
  private file = '/work/solution.dart';
  private runtime: DartProbeRuntime | null = null;
  private embedder: DartEmbedder | null = null;
  private libraryUri = '';
  /** Breakpoints requested before the runtime existed, replayed after launch. */
  private pending: { file: string; breakpoints: Breakpoint[] } | null = null;
  /** Launches in this worker; the DDC embedder cannot redefine a library. */
  private runs = 0;

  /* ------------------------------- lifecycle ------------------------------ */

  async launch(args: LaunchArguments, host: BackendHost): Promise<void> {
    this.host = host;
    this.file = args.file || this.file;

    const compiler = await loadCompiler();
    this.runs += 1;
    // Each launch compiles under a fresh file name: the module registers a
    // library named after it, and a second run in the reused worker would be
    // refused as an already-defined library.
    const program = await compiler.compile(args.code, { file: `main_${this.runs}.dart` });
    const main = program.modules.find((module) => module.name === 'main') ?? program.modules[0];
    if (!main) throw new Error('The Dart compiler produced no modules.');
    const instrumented = instrumentDartModule(main.code, main.map);

    const embedder = await loadEmbedder();
    this.embedder = embedder;
    this.libraryUri = program.libraryUri;
    const runtime = new DartProbeRuntime({
      host,
      file: this.file,
      checkpoints: instrumented.checkpoints,
      segments: instrumented.segments,
      embedder,
    });
    this.runtime = runtime;
    (globalThis as unknown as { __codebro?: unknown }).__codebro = runtime.facade();
    // The module registers itself with the DDC embedder; main runs in `start`.
    evaluateScript(`${instrumented.code}\n//# sourceURL=${DART_MODULE_URL}`);
    if (this.pending) {
      runtime.setBreakpoints(this.pending.file, this.pending.breakpoints);
      this.pending = null;
    }
  }

  async start(): Promise<void> {
    const runtime = this.runtime;
    const embedder = this.embedder;
    const host = this.host;
    if (!runtime || !embedder || !host) throw new Error('The Dart debugger was not launched');
    const restore = installPrintHook(host);
    runtime.begin(false);
    try {
      embedder.runMain(this.libraryUri, {});
    } finally {
      runtime.finish();
      restore();
    }
  }

  disconnect(): void {
    this.runtime?.disconnect();
  }

  /* ------------------------------ breakpoints ----------------------------- */

  setBreakpoints(file: string, breakpoints: Breakpoint[]): DapBreakpoint[] {
    const runtime = this.runtime;
    if (!runtime) {
      this.pending = { file, breakpoints };
      return breakpoints.map((breakpoint) => ({
        verified: false,
        line: breakpoint.line,
        message: 'The Dart runtime is still loading.',
      }));
    }
    return runtime.setBreakpoints(file, breakpoints);
  }

  /* ---------------------------- sync inspection --------------------------- */

  threads(): DapThread[] {
    return this.runtime?.threads() ?? [{ id: 1, name: 'Dart' }];
  }

  stackTrace(): DapStackTraceBody {
    return this.runtime?.stackTrace() ?? { stackFrames: [], totalFrames: 0 };
  }

  scopes(frameId: number): DapScope[] {
    return this.runtime?.scopes(frameId) ?? [];
  }

  variables(variablesReference: number): DapVariable[] {
    return this.runtime?.variables(variablesReference) ?? [];
  }

  evaluate(expression: string, frameId?: number): DapEvaluateBody {
    if (!this.runtime) throw new Error('The Dart debugger was not launched');
    return this.runtime.evaluate(expression, frameId);
  }
}

export function create(): DebugBackend {
  return new DartDebugBackend();
}
