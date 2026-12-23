/**
 * Erlang debug backend hosted by AtomVM in a debug worker.
 *
 * Shares the BEAM debugger with the Elixir backend: the Erlang program is
 * compiled and loaded through the bundle's `eval_erlang_module` bridge, then
 * invoked under the same AtomVM line hook.
 */
import type { LanguageId } from '../../../../types';
import type { DebugBackend } from '../../worker/backend';
import { BeamDebugBackend } from '../elixir/beam-backend';

export const languages: LanguageId[] = ['erlang'];

export function create(): DebugBackend {
  return new BeamDebugBackend('erlang');
}
