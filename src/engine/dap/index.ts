import type { DebugClient, DebugClientConfig } from '../../types';
import { supportsVariableExpansion, type DapClientOptions } from './client';

export { supportsVariableExpansion };
export type { DapClientOptions };

/**
 * Picks the transport for the current environment: the debugium DAP client
 * when a bridge URL is configured, the in-guest DAP client otherwise (the
 * debugger runs inside the unkernel VM).
 *
 * The in-guest client pulls the whole VM engine graph, so both transports are
 * imported on demand: a page that never starts a debug session never pays for
 * them.
 */
export async function createDebugClient(config: DebugClientConfig): Promise<DebugClient> {
  const options = config as DapClientOptions;
  if (options.baseUrl?.trim()) {
    const { DapDebugClient } = await import('./client');
    return new DapDebugClient(options);
  }
  const { VmDebugClient } = await import('./vm');
  return new VmDebugClient(options);
}
