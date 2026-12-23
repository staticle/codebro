import { languageLabel } from '../../languages';
import type { CodeEngine, EngineRunRequest, LanguageId, RunResult } from '../../types';
import { errorCaseResult, formatError } from './harness';
import { FAST_RUNNERS } from './runner';

function unsupportedMessage(language: LanguageId): string {
  return `${languageLabel(language)} is not supported by the fast in-browser engine. It runs in the VM engine instead.`;
}

/** Whether a language has a worker-based runtime in this engine. */
export function fastSupports(language: LanguageId): boolean {
  return FAST_RUNNERS.some((runner) => runner.supports(language));
}

/**
 * Fast in-browser engine: every shipped language runs in a Web Worker through
 * its runner in `FAST_RUNNERS`. A language without a runner gets an honest
 * per-case error pointing at the VM engine. `run` never throws.
 */
export const fastEngine: CodeEngine = {
  id: 'fast',

  async run(req: EngineRunRequest, onLog?: (line: string) => void): Promise<RunResult> {
    const started = performance.now();
    try {
      const runner = FAST_RUNNERS.find((candidate) => candidate.supports(req.language));
      if (!runner) {
        const message = unsupportedMessage(req.language);
        return {
          status: 'error',
          cases: req.cases.map((testCase) => errorCaseResult(testCase, message)),
          compileError: message,
          durationMs: performance.now() - started,
        };
      }
      const result = await runner.run(req, { onLog });
      return { ...result, durationMs: performance.now() - started };
    } catch (error) {
      const message = formatError(error);
      return {
        status: 'error',
        cases: req.cases.map((testCase) => errorCaseResult(testCase, message)),
        compileError: message,
        durationMs: performance.now() - started,
      };
    }
  },

  async isAvailable(): Promise<boolean> {
    return typeof Worker !== 'undefined';
  },
};
