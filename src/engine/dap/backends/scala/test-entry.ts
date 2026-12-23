/**
 * Test-only worker entry for the Scala wasm backend.
 *
 * The shared registry has no `scala` entry yet (the wasm path is a proof until
 * the classfile blocker is solved), and shared files may not be edited by the
 * backend's author. This entry injects the backend into the shared shell and
 * then starts it through the ordinary `startAdapter` wiring. Only
 * e2e/dap-wasm-scala.spec.ts imports it; it is never part of the app bundle.
 */
import type { LanguageId } from '../../../../types';
import type { DebugBackend } from '../../worker/backend';
import type { AdapterInbound, AdapterOutbound } from '../../worker/protocol';
import { AdapterShell, startAdapter } from '../../worker/shell';
import { create } from './backend';

AdapterShell.prototype.load = async function load(this: AdapterShell): Promise<void> {
  (this as unknown as { backend: DebugBackend }).backend = create('scala' as LanguageId);
};

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<AdapterInbound>) => void) | null;
  postMessage(message: AdapterOutbound): void;
};

startAdapter(scope);
