import { LANGUAGE_BY_ID } from '../languages';
import type { CodeEngine, EngineRunRequest, LanguageId, RunResult } from '../types';
import { fastEngine, fastSupports } from './fast';
import { vmEngine } from './vm';

/**
 * Picks the execution engine for a language: the native fast runtime when one
 * exists, otherwise the Linux guest (which has toolchains for every language).
 */
function engineFor(language: LanguageId): CodeEngine {
  if (LANGUAGE_BY_ID[language]?.runtime === 'vm') return vmEngine;
  return fastSupports(language) ? fastEngine : vmEngine;
}

export async function runCode(
  req: EngineRunRequest,
  onLog?: (line: string) => void,
): Promise<RunResult> {
  return engineFor(req.language).run(req, onLog);
}
