/**
 * Boots the vendored .NET wasm runtime with the Mono soft debugger enabled.
 *
 * The shipped runtime already contains the Mono debugger agent and its wasm
 * bridge, but two pieces of its JS glue stand between the agent and a client
 * that is not Chrome DevTools:
 *
 * 1. the pause callback is a bare `debugger` statement, so an event only stops
 *    the page for CDP; it is replaced with a hook into this backend;
 * 2. the runtime zeroes its debug level unless the app ships `.pdb` resources,
 *    and this app has none; the guard is replaced so `withDebugging(-1)` sticks.
 *
 * The runtime JS is served to Blazor through `loadBootResource` as a patched
 * blob URL, so the vendored files under `public/wasm` stay untouched and an
 * asset update only has to re-check the two fragments below.
 */
import { loadCSharpRuntime } from '../../../fast/csharp-runtime';
import { Mdbg, type MdbgRuntimeApi } from './mdbg';

/** The shipped pause callback; the `debugger` statement is what CDP used. */
const PAUSE_OLD =
  'function mono_wasm_fire_debugger_agent_message_with_data_to_pause(e){console.assert(!0,`mono_wasm_fire_debugger_agent_message_with_data ${e}`);debugger}';
const PAUSE_NEW =
  'function mono_wasm_fire_debugger_agent_message_with_data_to_pause(e){globalThis.__codebroPause(e)}';

/** The shipped debug-level guard (`config` is minified, so match the expression). */
const LEVEL_OLD =
  'lt.isDebuggingSupported()&&(ct.config.resources.corePdb||ct.config.resources.pdb)||(a=0)';
const LEVEL_NEW = 'false';

/** Receives one MDBG event packet (the full packet, header included). */
type MonoEventSink = (packet: Uint8Array) => void;

interface DotNetRuntime {
  INTERNAL: MdbgRuntimeApi;
}

interface DotNetGlobal {
  getDotnetRuntime?(index: number): DotNetRuntime;
}

/** Applies both runtime patches; throws when the shipped text no longer matches. */
function patchRuntimeSource(text: string): string {
  if (!text.includes(PAUSE_OLD)) {
    throw new Error('The C# runtime pause callback changed; update the debugger patch.');
  }
  if (!text.includes(LEVEL_OLD)) {
    throw new Error('The C# runtime debug-level guard changed; update the debugger patch.');
  }
  return text.replace(PAUSE_OLD, PAUSE_NEW).replace(LEVEL_OLD, LEVEL_NEW);
}

function decodePayload(payload: Uint8Array | string): Uint8Array {
  if (typeof payload !== 'string') return new Uint8Array(payload);
  const binary = atob(payload);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

let runtimePromise: Promise<DebugRuntime> | null = null;

export interface DebugRuntime {
  mdbg: Mdbg;
  /** VM version reported by the agent (`Mono 10.0.11.0 ...`, protocol 2.67). */
  version: { description: string; major: number; minor: number };
}

/**
 * Boots the runtime once per worker with the debugger attached. Events arrive
 * synchronously through `onEvent` while the runtime is executing.
 */
export function loadDebugRuntime(onEvent: MonoEventSink): Promise<DebugRuntime> {
  if (!runtimePromise) {
    const ready = boot(onEvent);
    runtimePromise = ready;
    ready.catch(() => {
      if (runtimePromise === ready) runtimePromise = null;
    });
  }
  return runtimePromise;
}

async function boot(onEvent: MonoEventSink): Promise<DebugRuntime> {
  const host = globalThis as unknown as Record<string, unknown>;
  host.__codebroPause = (payload: Uint8Array | string) => onEvent(decodePayload(payload));

  let runtimeUrl: string | null = null;
  await loadCSharpRuntime({
    configureRuntime: (builder) => builder.withDebugging(-1),
    loadBootResource: (_type, name, defaultUrl, _integrity, behavior) => {
      const isRuntimeJs = behavior === 'js-module-runtime' || /dotnet\.runtime\..*\.js$/.test(name);
      if (!isRuntimeJs) return undefined;
      if (!runtimeUrl) runtimeUrl = patchedRuntimeUrl(defaultUrl);
      return runtimeUrl;
    },
  });

  const dotnet = (globalThis as unknown as DotNetGlobal).getDotnetRuntime?.(0);
  if (!dotnet) throw new Error('The C# runtime did not expose its debugger bridge.');
  const api = dotnet.INTERNAL;
  if (!api.mono_wasm_debugger_attached) {
    throw new Error('The C# runtime does not ship the Mono debugger bridge.');
  }
  api.mono_wasm_debugger_attached();
  const mdbg = new Mdbg(api);
  const version = mdbg.version();
  mdbg.setProtocolVersion(version.major, version.minor);
  return { mdbg, version };
}

/** Fetches the runtime JS, applies the patches and returns a blob URL for it. */
function patchedRuntimeUrl(defaultUrl: string): string {
  // Blazor resolves the URL while starting, so the fetch has to be synchronous
  // from its point of view; a deferred blob URL is not possible here.
  const url = new URL(defaultUrl, self.location.href).href;
  const request = new XMLHttpRequest();
  request.open('GET', url, false);
  request.send();
  if (request.status !== 200) {
    throw new Error(`Could not load the C# runtime JS from ${url} (HTTP ${request.status}).`);
  }
  const patched = patchRuntimeSource(request.responseText);
  return URL.createObjectURL(new Blob([patched], { type: 'text/javascript' }));
}
