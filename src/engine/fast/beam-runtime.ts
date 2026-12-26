/**
 * Shared Popcorn boot for the fast engine's elixir and erlang runners.
 *
 * Both languages execute the same cooked OTP bundle (`beam-bundle/`, built by
 * scripts/build-beam-bundle.sh into public/wasm/beam-otp). The browser API is
 * a plain public file loaded at runtime — like every other fast-engine
 * runtime — and it spawns its own module worker, which loads the wasm runtime
 * and the `otp/` archives next to itself.
 */
import { formatError } from './harness';
import { wasmAsset } from './assets';

/** The subset of the bundle's browser API the runners drive. */
export interface BeamVm {
  /** Calls the eval app's GenServer and waits for its reply. */
  call(target: string, request: unknown[], opts?: { timeoutMs?: number }): Promise<unknown>;
}

interface BeamApi {
  Popcorn: {
    init(opts?: {
      onStdout?: (chunk: string) => void;
      onStderr?: (chunk: string) => void;
    }): Promise<BeamVm>;
  };
}

const BEAM_API_URL = wasmAsset('beam-otp', 'index.mjs');

/** Boots the VM running the cooked eval app, wired to the tty callbacks. */
export async function bootBeam(handlers: {
  onStdout?: (chunk: string) => void;
  onStderr?: (chunk: string) => void;
}): Promise<BeamVm> {
  try {
    const { Popcorn } = (await import(/* @vite-ignore */ BEAM_API_URL)) as BeamApi;
    return await Popcorn.init(handlers);
  } catch (error) {
    throw new Error(
      `Could not load the BEAM (Popcorn) runtime from ${BEAM_API_URL}. ` +
        `Run 'npm run build:beam' to cook the bundle. ${formatError(error)}`,
    );
  }
}

/** The eval reply's error text when the GenServer rescued an exception. */
export function replyError(reply: unknown): string | undefined {
  if (typeof reply !== 'object' || reply === null) return undefined;
  const { error } = reply as { error?: unknown };
  return error === undefined ? undefined : String(error);
}