/**
 * Racket worker: the prebuilt Racket CS wasm runtime, driven through the
 * shared fast-engine message protocol.
 *
 * The runtime boots our command loop (`racket-main.rkt`) and stays alive
 * between runs; each run evaluates one form in a fresh namespace, so
 * definitions never leak from one submission to the next. The runtime glue is
 * shared with the wasm debugger backend (`src/engine/dap/backends/racket`):
 * both drive Racket through its stdin/stdout rings.
 */
import { formatError } from './harness';
import type { MainToWorker, WorkerScope, WorkerToMain } from './protocol';
import {
  RACKET_CASE_MARKER,
  RACKET_RESULT_MARKER,
  buildRacketForm,
  type RacketCaseRecord,
} from './racket-harness';
import { spawnRacket, type RacketRuntime } from '../dap/backends/racket/runtime';
import MAIN_SOURCE from '../dap/backends/racket/racket-main.rkt?raw';
import RUNTIME_SOURCE from '../dap/backends/racket/racket-runtime.rkt?raw';

const scope = self as unknown as WorkerScope;
const post = (message: WorkerToMain): void => scope.postMessage(message);

let runtimePromise: Promise<RacketRuntime> | null = null;

/** Boots Racket once per worker; later runs reuse the process. */
function loadRuntime(): Promise<RacketRuntime> {
  if (!runtimePromise) {
    const attempt = spawnRacket({
      argv: ['-u', '/work/main.rkt'],
      files: {
        '/work/main.rkt': MAIN_SOURCE,
        '/work/racket-runtime.rkt': RUNTIME_SOURCE,
      },
      onOutput: handleOutput,
      // The driver is not instrumented, so no hit points can fire.
      onHit: () => undefined,
      onExit: () => {
        if (runtimePromise === attempt) runtimePromise = null;
      },
    });
    runtimePromise = attempt;
  }
  return runtimePromise;
}

/** Reads the driver's marker lines and forwards everything else as a log. */
function handleOutput(text: string): void {
  const line = text.endsWith('\n') ? text.slice(0, -1) : text;
  if (line.startsWith(RACKET_CASE_MARKER)) {
    post({ type: 'caseStart', caseId: line.slice(RACKET_CASE_MARKER.length) });
    return;
  }
  if (line.startsWith(RACKET_RESULT_MARKER)) {
    const record = JSON.parse(line.slice(RACKET_RESULT_MARKER.length)) as RacketCaseRecord;
    post({
      type: 'case',
      outcome: {
        caseId: record.caseId,
        ok: record.ok,
        actual: record.actual,
        error: record.error,
        stdout: record.stdout ?? '',
        stderr: record.stderr || undefined,
      },
    });
    return;
  }
  if (line) post({ type: 'log', method: 'log', text: line });
}

async function handleRun(message: MainToWorker): Promise<void> {
  if (message.type !== 'run') return;
  try {
    const runtime = await loadRuntime();
    post({ type: 'executing' });
    await runtime.sendForm(
      buildRacketForm(
        {
          functionName: message.functionName,
          cases: message.cases,
          params: message.params,
          returns: message.returns,
        },
        message.code,
      ),
    );
  } catch (error) {
    post({ type: 'compileError', message: formatError(error) });
  } finally {
    post({ type: 'done', runId: message.runId });
  }
}

scope.onmessage = (event) => {
  void handleRun(event.data);
};
