/**
 * TypeScript debug backend: the JavaScript core with a TS→JS transpiler.
 *
 * TypeScript runs as compiled JavaScript, so the debugger is the JavaScript
 * one; the transpiler only maps requested .ts lines onto generated JS lines
 * and reports them back in stack frames.
 */
import { createWithTranspiler } from '../javascript/backend';
import { typescriptTranspiler } from '../javascript/transpile-typescript';
import type { DebugBackend } from '../../worker/backend';

export function create(): DebugBackend {
  return createWithTranspiler(['typescript'], typescriptTranspiler);
}
