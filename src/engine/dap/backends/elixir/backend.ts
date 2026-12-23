/**
 * Elixir debug backend hosted by AtomVM in a debug worker.
 *
 * The debugger itself is the shared BEAM backend (`beam-backend.ts`): it boots
 * the instrumented AtomVM build, compiles the user's Elixir source through the
 * bundle's compiler and serves stops from the line hook.
 */
import type { LanguageId } from '../../../../types';
import type { DebugBackend } from '../../worker/backend';
import { BeamDebugBackend } from './beam-backend';

export const languages: LanguageId[] = ['elixir'];

export function create(): DebugBackend {
  return new BeamDebugBackend('elixir');
}
