import type { DebugClient, DebugClientConfig } from '../../types';
import { supportsVariableExpansion, type DapClientOptions } from './client';
import { hasWorkerBackend } from './worker/registry';

export { supportsVariableExpansion };
export type { DapClientOptions };

/**
 * Picks the transport for the current environment: the debugium DAP client
 * when a bridge URL is configured, a worker-hosted wasm adapter when the
 * language has one, the in-guest DAP client otherwise (the debugger runs
 * inside the unkernel VM).
 *
 * Every transport is imported on demand: a page that never starts a debug
 * session never pays for any of them.
 */
export async function createDebugClient(config: DebugClientConfig): Promise<DebugClient> {
  const options = config as DapClientOptions;
  if (options.baseUrl?.trim()) {
    const { DapDebugClient } = await import('./client');
    return new DapDebugClient(options);
  }
  if (hasWorkerBackend(options.language)) {
    const { WorkerDebugClient } = await import('./worker-client');
    return new WorkerDebugClient(options);
  }
  const { VmDebugClient } = await import('./vm');
  return new VmDebugClient(options);
}
