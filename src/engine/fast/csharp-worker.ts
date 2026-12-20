/**
 * Fast engine worker for C#, backed by the locally vendored .NET/Blazor
 * WebAssembly runtime (`@live-codes/blazor-wasm`, pinned in
 * scripts/wasm-assets.json). The runtime compiles the user's code with Roslyn
 * and runs it in-process, so the heavy download happens once per worker and
 * the runner keeps the worker alive between runs.
 *
 * Initialization sequence (all of it before the first `executing` message):
 * 1. a DOM shim (linkedom) is installed: Blazor's renderer needs `document`,
 *    `window`, element classes and history/location objects, none of which a
 *    worker provides;
 * 2. the Blazor loader script is fetched and evaluated;
 * 3. `Blazor.start` downloads the .NET runtime (~16 MB of wasm assemblies and
 *    ICU data) and boots the app;
 * 4. the runtime's `SetBaseUrl` is invoked so it can fetch its Roslyn reference
 *    assemblies (`refs.zip`) from the same pinned runtime folder.
 *
 * `importScripts` is hidden first: Chrome exposes it even in module workers, and
 * the .NET loader then mistakes the worker for a pthread sidecar and never
 * finishes starting the runtime.
 */
import { programDocument } from '../driver-source';
import { runtimeLoadError, wasmAsset, wasmAssetUrl } from './assets';
import {
  buildCSharpHarness,
  compileMessage,
  isCompileFailure,
  parseCSharpOutput,
  runtimeMessage,
  type CSharpCaseRecord,
  type CSharpRunResult,
} from './csharp-harness';
import { formatError } from './harness';
import type { CaseOutcome, HarnessCase, MainToWorker, WorkerScope, WorkerToMain } from './protocol';

const scope = globalThis as unknown as WorkerScope;
const post = (message: WorkerToMain) => scope.postMessage(message);

// Chrome exposes importScripts in module workers too, and the .NET loader then
// mistakes this worker for a pthread sidecar and never finishes starting the runtime.
Object.defineProperty(globalThis, 'importScripts', { value: undefined, configurable: true });

const BLAZOR_WASM_BASE = `${wasmAsset('csharp')}/`;
const FRAMEWORK_BASE = `${BLAZOR_WASM_BASE}_framework/`;
/** Absolute base so linkedom's document.baseURI resolves framework files locally. */
const BLAZOR_RUNTIME_BASE = `${wasmAssetUrl('csharp')}/`;

/** DOM constructors Blazor's renderer checks with `instanceof` or uses directly. */
const DOM_GLOBALS = [
  'Node',
  'Element',
  'HTMLElement',
  'Comment',
  'Text',
  'Document',
  'DocumentFragment',
  'Range',
  'Event',
  'CustomEvent',
  'HTMLInputElement',
  'HTMLSelectElement',
  'HTMLTextAreaElement',
  'HTMLButtonElement',
  'HTMLTableElement',
  'HTMLTableSectionElement',
  'SVGElement',
] as const;

const ASSEMBLY_NOT_LOADED = 'no loaded assembly';
const ASSEMBLY_WAIT_MS = 60_000;
const ASSEMBLY_POLL_MS = 250;

interface DomWindow {
  document: Document;
  getComputedStyle?: (element: Element) => CSSStyleDeclaration;
  MutationObserver?: unknown;
  Image?: unknown;
  [name: string]: unknown;
}

interface BlazorGlobal {
  start(options: { loadBootResource: BootResourceLoader }): Promise<void>;
}

type BootResourceLoader = (
  type: string,
  name: string,
  defaultUrl: string,
  integrity: string,
  behavior: string,
) => string | undefined;

interface DotNetGlobal {
  invokeMethodAsync(assemblyName: string, method: string, ...args: unknown[]): Promise<unknown>;
}

const INITIAL_HTML = `<!doctype html><html><head><base href="${BLAZOR_RUNTIME_BASE}"></head><body><div id="blazor-app"></div></body></html>`;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createLocationShim(): Location {
  const base = new URL(BLAZOR_RUNTIME_BASE);
  return {
    origin: base.origin,
    href: base.href,
    protocol: base.protocol,
    host: base.host,
    hostname: base.hostname,
    port: base.port,
    pathname: base.pathname,
    search: '',
    hash: '',
    reload() {},
    replace() {},
    assign() {},
  } as unknown as Location;
}

function createHistoryShim(): History {
  const history = {
    state: null as unknown,
    length: 1,
    pushState(state: unknown) {
      history.state = state;
    },
    replaceState(state: unknown) {
      history.state = state;
    },
    go() {},
    back() {},
    forward() {},
  };
  return history as unknown as History;
}

function installDomGlobals(domWindow: DomWindow): void {
  const globals = globalThis as unknown as Record<string, unknown>;
  globals.window = globalThis;
  globals.document = domWindow.document;
  globals.history = createHistoryShim();
  Object.defineProperty(globalThis, 'location', { value: createLocationShim(), configurable: true });
  globals.getComputedStyle = (element: Element) =>
    domWindow.getComputedStyle?.(element) ??
    (element as unknown as { style: CSSStyleDeclaration }).style;
  globals.MutationObserver = domWindow.MutationObserver;
  globals.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  globals.Image = domWindow.Image ?? class {};
  for (const name of DOM_GLOBALS) {
    const value = domWindow[name];
    if (value) globals[name] = value;
  }
}

async function installDom(): Promise<void> {
  const { parseHTML } = await import('linkedom');
  installDomGlobals(parseHTML(INITIAL_HTML) as unknown as DomWindow);
}

async function fetchText(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load ${url} (HTTP ${response.status}).`);
  return response.text();
}

/** The framework files resolve against dotnet.js's URL; only its own import needs a hint. */
const loadBootResource: BootResourceLoader = (_type, _name, _defaultUrl, _integrity, behavior) =>
  behavior === 'js-module-dotnet' ? `${BLAZOR_RUNTIME_BASE}_framework/dotnet.js` : undefined;

async function startBlazor(): Promise<void> {
  const script = await fetchText(`${FRAMEWORK_BASE}blazor.webassembly.js`);
  (0, eval)(`${script}\n//# sourceURL=${FRAMEWORK_BASE}blazor.webassembly.js`);
  const blazor = (globalThis as unknown as { Blazor?: BlazorGlobal }).Blazor;
  if (!blazor) throw new Error('The C# runtime loader did not register Blazor.');
  await blazor.start({ loadBootResource });
}

function dotNetGlobal(): DotNetGlobal {
  const dotnet = (globalThis as unknown as { DotNet?: DotNetGlobal }).DotNet;
  if (!dotnet) throw new Error('The C# runtime did not expose its .NET dispatcher.');
  return dotnet;
}

/**
 * The app assembly finishes loading just after Blazor.start resolves, so the
 * first interop call can race it; retry while the dispatcher reports it missing.
 */
async function invokeWhenReady(method: string, ...args: unknown[]): Promise<string> {
  const deadline = Date.now() + ASSEMBLY_WAIT_MS;
  for (;;) {
    try {
      return String(await dotNetGlobal().invokeMethodAsync('BlazorRunner', method, ...args));
    } catch (error) {
      if (!formatError(error).includes(ASSEMBLY_NOT_LOADED) || Date.now() >= deadline) throw error;
      await delay(ASSEMBLY_POLL_MS);
    }
  }
}

let domReady: Promise<void> | null = null;
let blazorStarted: Promise<void> | null = null;
let runtimePromise: Promise<void> | null = null;

function ensureDom(): Promise<void> {
  if (!domReady) {
    const install = installDom();
    domReady = install;
    install.catch(() => {
      if (domReady === install) domReady = null;
    });
  }
  return domReady;
}

function ensureBlazor(): Promise<void> {
  if (!blazorStarted) {
    const start = ensureDom().then(startBlazor);
    blazorStarted = start;
    start.catch(() => {
      if (blazorStarted === start) blazorStarted = null;
    });
  }
  return blazorStarted;
}

/** Boots the runtime once and points it at the vendored bundle for refs.zip. */
function ensureRuntime(): Promise<void> {
  if (!runtimePromise) {
    const ready = ensureBlazor().then(async () => {
      await invokeWhenReady('SetBaseUrl', BLAZOR_RUNTIME_BASE);
    });
    runtimePromise = ready;
    ready.catch(() => {
      if (runtimePromise === ready) runtimePromise = null;
    });
  }
  return runtimePromise;
}

function parseRunResult(raw: string): CSharpRunResult {
  try {
    return JSON.parse(raw) as CSharpRunResult;
  } catch {
    return { success: false, errors: [{ message: raw }] };
  }
}

function toOutcome(
  caseId: string,
  record: CSharpCaseRecord | undefined,
  stdout: string,
  result: CSharpRunResult,
  durationMs: number,
): CaseOutcome {
  if (!record) return { caseId, ok: false, error: runtimeMessage(result), stdout, durationMs };
  return {
    caseId,
    ok: record.ok === true,
    actual: record.actual,
    error: record.error,
    stdout,
    stderr: [record.stack, record.stderr].filter(Boolean).join('\n') || undefined,
    durationMs,
  };
}

/** Runs one case; returns false when the program failed to compile and later cases are pointless. */
async function runCase(message: MainToWorker, testCase: HarnessCase): Promise<boolean> {
  post({ type: 'caseStart', caseId: testCase.caseId });
  const started = performance.now();
  const source = programDocument(
    'csharp',
    buildCSharpHarness({
      code: message.code,
      functionName: message.functionName,
      cases: [testCase],
    }),
    message.code,
  );
  const result = parseRunResult(await invokeWhenReady('RunCode', source, ''));
  const output = parseCSharpOutput(result.output);
  const record = output.records.find((entry) => entry.caseId === testCase.caseId) ?? output.records[0];
  if (!record && isCompileFailure(result)) {
    post({ type: 'compileError', message: compileMessage(result) });
    return false;
  }
  post({ type: 'case', outcome: toOutcome(testCase.caseId, record, output.stdout, result, performance.now() - started) });
  return true;
}

async function runAllCases(message: MainToWorker): Promise<void> {
  for (const testCase of message.cases) {
    if (!(await runCase(message, testCase))) return;
  }
}

function runtimeLoadMessage(error: unknown): string {
  return runtimeLoadError('C# (Blazor .NET)', BLAZOR_WASM_BASE, error);
}

async function handleMessage(message: MainToWorker): Promise<void> {
  if (message.type !== 'run') return;
  try {
    await ensureRuntime();
  } catch (error) {
    post({ type: 'compileError', message: runtimeLoadMessage(error) });
    post({ type: 'done', runId: message.runId });
    return;
  }
  post({ type: 'executing' });
  try {
    await runAllCases(message);
  } catch (error) {
    post({ type: 'compileError', message: formatError(error) });
  } finally {
    post({ type: 'done', runId: message.runId });
  }
}

scope.onmessage = (event) => {
  void handleMessage(event.data);
};
