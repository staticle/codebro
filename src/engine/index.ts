import type { EngineRunRequest, RunResult } from '../types';

/**
 * Runs a program on the in-browser engine. Every shipped language has a wasm
 * runner; one without a runner gets an error result naming the language.
 *
 * The engine is imported on demand: most visits never run any code.
 */
export async function runCode(
  req: EngineRunRequest,
  onLog?: (line: string) => void,
): Promise<RunResult> {
  const { fastEngine } = await import('./fast');
  return fastEngine.run(req, onLog);
}
