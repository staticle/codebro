/**
 * Test-only debug adapter entry for the BEAM backends.
 *
 * The shipped worker entry (`worker/entry.ts`) resolves its backend through
 * the shared registry, and a backend may not edit shared files. This entry
 * therefore wires the same shared shell directly to the BEAM backend: it
 * speaks the worker's init/mailbox protocol and lets `AdapterShell` own DAP
 * sequencing and the stopped-mode loop, exactly like `startAdapter` does.
 *
 * `e2e/dap-wasm-beam.spec.ts` starts it as a plain Worker and drives a real
 * DAP session over postMessage plus the stopped-mode mailbox.
 */
import type { DebugBackend } from '../../worker/backend';
import { MailboxReader } from '../../worker/control';
import type { AdapterInbound, AdapterOutbound } from '../../worker/protocol';
import { AdapterShell } from '../../worker/shell';
import { create as createErlangBackend } from '../erlang/backend';
import { create as createElixirBackend } from './backend';

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<AdapterInbound>) => void) | null;
  postMessage(message: AdapterOutbound): void;
};

let shell: AdapterShell | null = null;

scope.onmessage = (event) => {
  const message = event.data;
  if (!shell) {
    if (message.type !== 'init') return;
    const created = new AdapterShell({
      language: message.language,
      reader: new MailboxReader(new Int32Array(message.control), new Uint8Array(message.data)),
      post: (outbound) => scope.postMessage(outbound),
    });
    // The registry is shared state; hand the shell the backend it would have
    // loaded by language. This is the only reason the entry does not use
    // `startAdapter` from `worker/shell.ts`.
    (created as unknown as { backend: DebugBackend | null }).backend =
      message.language === 'erlang' ? createErlangBackend() : createElixirBackend();
    shell = created;
    return;
  }
  shell.accept(message);
};
