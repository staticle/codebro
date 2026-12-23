/**
 * The wasm-idle debug runtime manifest (v2) and its hash-pinned assets.
 *
 * The assets are served from public/wasm/clang/debug-cpp/, fetched by
 * scripts/cpp-debug-fetch-assets.mjs. The manifest is the single source of
 * truth for file names and SHA-256 receipts; every byte that reaches a worker
 * is checked against it first, and a mismatch fails the session instead of
 * running an unverified runtime.
 *
 * Format from `@wasm-idle/llvm-core` 1.8.0 (`dist/debug/src/manifest.js`),
 * reduced to the fields the shared-ring LLDB path reads. See README.md.
 */

interface DebugRuntimeEntry {
  js: string;
  wasm: string;
  worker: string;
  jsSha256: string;
  wasmSha256: string;
  workerSha256: string;
}

interface DebugRuntimeManifest {
  manifestVersion: number;
  version: string;
  debugger: {
    protocolVersion: number;
    transport: string;
    lldb: DebugRuntimeEntry & { llvmVersion?: string };
    targetRuntime: DebugRuntimeEntry & { name: string };
    capabilities: Record<string, boolean>;
  };
}

/** One runtime's asset bytes, ready to transfer to its worker. */
interface DebugRuntimeAssets {
  js: ArrayBuffer;
  wasm: ArrayBuffer;
  worker: ArrayBuffer;
}

export interface LoadedDebugRuntime {
  manifest: DebugRuntimeManifest;
  lldb: DebugRuntimeAssets;
  targetRuntime: DebugRuntimeAssets;
}

const DEBUG_MANIFEST_PATH = 'runtime-manifest.v2.json';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requireString(record: Record<string, unknown>, key: string): string {
  const value = record[key];
  if (typeof value !== 'string' || value.length === 0) {
    throw new Error(`invalid debug runtime manifest: ${key} must be a non-empty string`);
  }
  return value;
}

function parseRuntimeEntry(value: unknown, label: string): DebugRuntimeEntry {
  if (!isRecord(value)) {
    throw new Error(`invalid debug runtime manifest: debugger.${label} must be an object`);
  }
  const sha256 = /^[\da-f]{64}$/u;
  const entry: DebugRuntimeEntry = {
    js: requireString(value, 'js'),
    wasm: requireString(value, 'wasm'),
    worker: requireString(value, 'worker'),
    jsSha256: requireString(value, 'jsSha256'),
    wasmSha256: requireString(value, 'wasmSha256'),
    workerSha256: requireString(value, 'workerSha256'),
  };
  for (const [field, hash] of Object.entries(entry)) {
    if (field.endsWith('Sha256') && !sha256.test(hash)) {
      throw new Error(`invalid debug runtime manifest: debugger.${label}.${field} is not a SHA-256`);
    }
  }
  return entry;
}

/** Validates the parts of the v2 manifest the LLDB session reads. */
function parseDebugRuntimeManifest(value: unknown): DebugRuntimeManifest {
  if (!isRecord(value)) throw new Error('invalid debug runtime manifest: expected an object');
  if (value.manifestVersion !== 2) {
    throw new Error(
      `invalid debug runtime manifest: manifestVersion must be 2, received ${String(value.manifestVersion)}`,
    );
  }
  const debuggerValue = value.debugger;
  if (!isRecord(debuggerValue)) {
    throw new Error('invalid debug runtime manifest: debugger must be an object');
  }
  const transport = requireString(debuggerValue, 'transport');
  if (transport !== 'shared-ring-v1') {
    throw new Error(`unsupported debug runtime transport: ${transport}`);
  }
  const lldb = parseRuntimeEntry(debuggerValue.lldb, 'lldb');
  const targetValue = debuggerValue.targetRuntime;
  const targetRuntime = {
    ...parseRuntimeEntry(targetValue, 'targetRuntime'),
    name: isRecord(targetValue) ? requireString(targetValue, 'name') : '',
  };
  const capabilitiesValue = debuggerValue.capabilities;
  const capabilities: Record<string, boolean> = {};
  if (isRecord(capabilitiesValue)) {
    for (const [key, capability] of Object.entries(capabilitiesValue)) {
      if (typeof capability === 'boolean') capabilities[key] = capability;
    }
  }
  return {
    manifestVersion: 2,
    version: typeof value.version === 'string' ? value.version : '',
    debugger: {
      protocolVersion:
        typeof debuggerValue.protocolVersion === 'number' ? debuggerValue.protocolVersion : 0,
      transport,
      lldb,
      targetRuntime,
      capabilities,
    },
  };
}

/** Lowercase hex SHA-256 of `bytes`, through the browser's WebCrypto. */
async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error('SHA-256 is unavailable: the debugger needs a secure context');
  }
  const digest = await subtle.digest('SHA-256', bytes as BufferSource);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function fetchBytes(
  url: URL,
  expectedSha256: string,
  fetchImpl: typeof fetch,
): Promise<ArrayBuffer> {
  const response = await fetchImpl(url);
  if (!response.ok) {
    throw new Error(
      `Could not download the debug runtime asset ${url.href} (HTTP ${response.status}). ` +
        "Run 'node scripts/cpp-debug-fetch-assets.mjs' to install it.",
    );
  }
  const buffer = await response.arrayBuffer();
  const actual = await sha256Hex(new Uint8Array(buffer));
  if (actual !== expectedSha256) {
    throw new Error(
      `Debug runtime asset ${url.href} failed its SHA-256 check: expected ${expectedSha256}, received ${actual}`,
    );
  }
  return buffer;
}

async function loadRuntimeAssets(
  entry: DebugRuntimeEntry,
  baseUrl: URL,
  fetchImpl: typeof fetch,
): Promise<DebugRuntimeAssets> {
  const [js, wasm, worker] = await Promise.all([
    fetchBytes(new URL(entry.js, baseUrl), entry.jsSha256, fetchImpl),
    fetchBytes(new URL(entry.wasm, baseUrl), entry.wasmSha256, fetchImpl),
    fetchBytes(new URL(entry.worker, baseUrl), entry.workerSha256, fetchImpl),
  ]);
  return { js, wasm, worker };
}

/** Reads the manifest and every runtime file under `baseUrl`, hash-checked. */
export async function loadDebugRuntime(
  baseUrl: URL,
  fetchImpl: typeof fetch = fetch,
): Promise<LoadedDebugRuntime> {
  const response = await fetchImpl(new URL(DEBUG_MANIFEST_PATH, baseUrl));
  if (!response.ok) {
    throw new Error(
      `Could not download the debug runtime manifest ${new URL(DEBUG_MANIFEST_PATH, baseUrl).href} ` +
        `(HTTP ${response.status}). Run 'node scripts/cpp-debug-fetch-assets.mjs' to install it.`,
    );
  }
  const manifest = parseDebugRuntimeManifest(await response.json());
  const [lldb, targetRuntime] = await Promise.all([
    loadRuntimeAssets(manifest.debugger.lldb, baseUrl, fetchImpl),
    loadRuntimeAssets(manifest.debugger.targetRuntime, baseUrl, fetchImpl),
  ]);
  return { manifest, lldb, targetRuntime };
}
