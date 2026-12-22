import { LANGUAGE_BY_ID } from '../languages';
import type { CodeEngine, EngineRunRequest, LanguageId, RunResult } from '../types';

/**
 * Picks the execution engine for a language: the native fast runtime when one
 * exists, otherwise the Linux guest (which has toolchains for every language).
 *
 * The engines are imported on demand: the guest engine alone is megabytes of
 * kernel, shader and toolchain glue, and most visits never run any code.
 */
async function engineFor(language: LanguageId): Promise<CodeEngine> {
  if (LANGUAGE_BY_ID[language]?.runtime === 'vm') return (await import('./vm')).vmEngine;
  const { fastEngine, fastSupports } = await import('./fast');
  return fastSupports(language) ? fastEngine : (await import('./vm')).vmEngine;
}

export async function runCode(
  req: EngineRunRequest,
  onLog?: (line: string) => void,
): Promise<RunResult> {
  const engine = await engineFor(req.language);
  return engine.run(req, onLog);
}
