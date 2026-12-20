/**
 * The shared `run` message envelope for fast workers: load (or reuse) the
 * runtime, execute the request, and always report `done` so the main thread
 * can settle the run even after a load or execution failure.
 */
import type { MainToWorker, WorkerToMain } from './protocol';

interface RunMessageOptions<T> {
  message: MainToWorker;
  post(message: WorkerToMain): void;
  load(): Promise<T>;
  loadError(error: unknown): string;
  execute(runtime: T, message: MainToWorker): Promise<void>;
  formatError(error: unknown): string;
}

/** Handles one worker request; resolves after the `done` message is posted. */
export async function handleRunMessage<T>(options: RunMessageOptions<T>): Promise<void> {
  const { message, post, load, loadError, execute, formatError } = options;
  let runtime: T;
  try {
    runtime = await load();
  } catch (error) {
    post({ type: 'compileError', message: loadError(error) });
    post({ type: 'done', runId: message.runId });
    return;
  }
  post({ type: 'executing' });
  try {
    await execute(runtime, message);
  } catch (error) {
    post({ type: 'compileError', message: formatError(error) });
  } finally {
    post({ type: 'done', runId: message.runId });
  }
}
