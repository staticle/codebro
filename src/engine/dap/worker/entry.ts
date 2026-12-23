/** Worker entry for the wasm debug adapters. */
import type { AdapterInbound, AdapterOutbound } from './protocol';
import { startAdapter } from './shell';

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<AdapterInbound>) => void) | null;
  postMessage(message: AdapterOutbound): void;
};

startAdapter(scope);
