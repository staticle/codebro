import type { DebugClient, DebugClientConfig } from '../../types';
import {
  DapDebugClient,
  supportsVariableExpansion,
  type DapClientOptions,
} from './client';
import { VmDebugClient } from './vm';

export { supportsVariableExpansion };
export type { DapClientOptions };

/**
 * Picks the transport for the current environment: the debugium DAP client
 * when a bridge URL is configured, the in-guest DAP client otherwise (the
 * debugger runs inside the unkernel VM).
 */
export function createDebugClient(config: DebugClientConfig): DebugClient {
  const options = config as DapClientOptions;
  if (options.baseUrl?.trim()) return new DapDebugClient(options);
  return new VmDebugClient(options);
}
