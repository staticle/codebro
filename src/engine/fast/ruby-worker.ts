/**
 * Ruby worker: the locally vendored ruby.wasm (CRuby compiled to WebAssembly),
 * driven through the shared fast-engine message protocol. Ruby's stdout reaches
 * us as console output, which is proxied to the main thread as log messages.
 */
import { programDocument } from '../driver-source';
import { runtimeLoadError, wasmAsset } from './assets';
import { formatConsoleArg } from './harness';
import type { MainToWorker, WorkerScope, WorkerToMain } from './protocol';
import { buildRubyHarness, rubyNodePrelude, type RubyCaseRecord } from './ruby-harness';

const scope = self as unknown as WorkerScope;
const post = (message: WorkerToMain) => scope.postMessage(message);

const RUBY_WASM_WASI = wasmAsset('ruby', 'dist/browser.umd.js');
const RUBY_WASM = wasmAsset('ruby', 'dist/ruby+stdlib.wasm');

interface RubyVm {
  eval(code: string): unknown;
}

interface RubyWasmGlobal {
  DefaultRubyVM(module: WebAssembly.Module): Promise<{ vm: RubyVm }>;
}

let vmPromise: Promise<RubyVm> | null = null;

async function loadVm(): Promise<RubyVm> {
  if (!vmPromise) {
    vmPromise = (async () => {
      await import(/* @vite-ignore */ RUBY_WASM_WASI);
      const wasm = await WebAssembly.compile(await (await fetch(RUBY_WASM)).arrayBuffer());
      const ruby = (globalThis as unknown as Record<string, RubyWasmGlobal>)['ruby-wasm-wasi'];
      if (!ruby) throw new Error('ruby.wasm runtime did not register itself.');
      const { vm } = await ruby.DefaultRubyVM(wasm);
      return vm;
    })().catch((error: unknown) => {
      vmPromise = null;
      throw new Error(runtimeLoadError('Ruby (ruby.wasm)', RUBY_WASM_WASI, error));
    });
  }
  return vmPromise;
}

const LOG_METHODS = ['log', 'warn', 'error', 'info'] as const;

for (const method of LOG_METHODS) {
  console[method] = (...args: unknown[]) => {
    post({ type: 'log', method, text: args.map((arg) => formatConsoleArg(arg)).join(' ') });
  };
}

function parseRecords(raw: unknown): RubyCaseRecord[] {
  const text = typeof raw === 'string' ? raw : String(raw);
  return JSON.parse(text) as RubyCaseRecord[];
}

function reportRecords(records: RubyCaseRecord[]): void {
  for (const record of records) {
    post({
      type: 'case',
      outcome: {
        caseId: record.caseId,
        ok: record.ok,
        actual: record.ok ? JSON.stringify(record.actual) : undefined,
        error: record.error,
        stdout: record.stdout ?? '',
        stderr: record.stderr || undefined,
      },
    });
  }
}

scope.onmessage = async (event: MessageEvent<MainToWorker>) => {
  const message = event.data;
  if (message.type !== 'run') return;
  post({ type: 'executing' });
  try {
    const vm = await loadVm();
    const harness = buildRubyHarness({
      functionName: message.functionName,
      cases: message.cases,
      params: message.params,
      returns: message.returns,
    });
    const source = `${rubyNodePrelude(message.code)}\n${message.code}\n${harness}`;
    reportRecords(parseRecords(vm.eval(programDocument('ruby', source, message.code))));
  } catch (error) {
    post({ type: 'compileError', message: error instanceof Error ? error.message : String(error) });
  } finally {
    post({ type: 'done', runId: message.runId });
  }
};
