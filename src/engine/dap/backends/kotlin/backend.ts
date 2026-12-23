/**
 * Kotlin debug backend hosted in a Web Worker.
 *
 * Kotlin executes as Kotlin/JS, so this backend is the JavaScript debug core
 * with a Kotlin transpiler: the transpiler compiles Kotlin through the same K2
 * wasm image the fast runner uses (with marker-derived line mapping, see
 * `transpile.ts`), and the shared instrumenter, probe runtime, stopped-mode
 * mailbox loop and DAP shell do the rest. No unkernel guest is involved.
 */
import type { DebugBackend } from '../../worker/backend';
import { createWithTranspiler } from '../javascript/backend';
import { kotlinTranspiler, prewarmKotlinCompiler } from './transpile';

export function create(): DebugBackend {
  return createWithTranspiler(['kotlin'], kotlinTranspiler, prewarmKotlinCompiler);
}
