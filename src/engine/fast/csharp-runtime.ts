/**
 * Shared boot of the vendored Blazor/.NET wasm runtime.
 *
 * Both the fast C# runner and the C# debug backend host the same runtime
 * (`@live-codes/blazor-wasm`, pinned in `scripts/wasm-assets.json`), so the
 * worker DOM shim, the Blazor loader and the dispatcher helpers live here
 * instead of in each worker.
 *
 * Initialization sequence:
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
import { wasmAsset, wasmAssetUrl } from './assets';
import { formatError } from './harness';

// Chrome exposes importScripts in module workers too, and the .NET loader then
// mistakes this worker for a pthread sidecar and never finishes starting the runtime.
Object.defineProperty(globalThis, 'importScripts', { value: undefined, configurable: true });

/** Served root of the pinned runtime bundle. */
export const CSHARP_WASM_BASE = `${wasmAsset('csharp')}/`;
/** Framework files (loader, runtime JS, wasm assemblies) of the pinned bundle. */
const CSHARP_FRAMEWORK_BASE = `${CSHARP_WASM_BASE}_framework/`;
/** Absolute base so linkedom's document.baseURI resolves framework files locally. */
const CSHARP_RUNTIME_BASE = `${wasmAssetUrl('csharp')}/`;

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

/**
 * Resolves one boot resource; a URL (or a response promise) overrides the file
 * the loader would fetch.
 */
type BootResourceLoader = (
  type: string,
  name: string,
  defaultUrl: string,
  integrity: string,
  behavior: string,
) => string | Promise<Response> | undefined;

/** The runtime configuration object `Blazor.start` hands to the callback. */
interface RuntimeBuilder {
  withDebugging(level: number): RuntimeBuilder;
  [name: string]: unknown;
}

interface BlazorStartOptions {
  loadBootResource: BootResourceLoader;
  configureRuntime?: (builder: RuntimeBuilder) => void;
}

interface BlazorGlobal {
  start(options: BlazorStartOptions): Promise<void>;
}

interface DotNetGlobal {
  invokeMethodAsync(assemblyName: string, method: string, ...args: unknown[]): Promise<unknown>;
}

const INITIAL_HTML = `<!doctype html><html><head><base href="${CSHARP_RUNTIME_BASE}"></head><body><div id="blazor-app"></div></body></html>`;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createLocationShim(): Location {
  const base = new URL(CSHARP_RUNTIME_BASE);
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
const defaultBootResource: BootResourceLoader = (_type, _name, _defaultUrl, _integrity, behavior) =>
  behavior === 'js-module-dotnet' ? `${CSHARP_RUNTIME_BASE}_framework/dotnet.js` : undefined;

/** Boot options for one runtime instance. */
interface CSharpRuntimeOptions {
  /**
   * Configures the .NET runtime before it starts. The debug backend enables
   * the Mono soft debugger here (`withDebugging(-1)`).
   */
  configureRuntime?: (builder: RuntimeBuilder) => void;
  /**
   * Intercepts a Blazor boot resource before the default loader. Returning a
   * URL serves that URL instead; the debug backend uses it to load a patched
   * copy of `dotnet.runtime.js` from a blob URL.
   */
  loadBootResource?: BootResourceLoader;
}

async function startBlazor(options: CSharpRuntimeOptions): Promise<void> {
  const script = await fetchText(`${CSHARP_FRAMEWORK_BASE}blazor.webassembly.js`);
  (0, eval)(`${script}\n//# sourceURL=${CSHARP_FRAMEWORK_BASE}blazor.webassembly.js`);
  const blazor = (globalThis as unknown as { Blazor?: BlazorGlobal }).Blazor;
  if (!blazor) throw new Error('The C# runtime loader did not register Blazor.');
  const loadBootResource: BootResourceLoader = (type, name, defaultUrl, integrity, behavior) =>
    options.loadBootResource?.(type, name, defaultUrl, integrity, behavior) ??
    defaultBootResource(type, name, defaultUrl, integrity, behavior);
  await blazor.start({
    loadBootResource,
    ...(options.configureRuntime ? { configureRuntime: options.configureRuntime } : {}),
  });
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
export async function invokeCSharp(method: string, ...args: unknown[]): Promise<string> {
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

function ensureBlazor(options: CSharpRuntimeOptions): Promise<void> {
  if (!blazorStarted) {
    const start = ensureDom().then(() => startBlazor(options));
    blazorStarted = start;
    start.catch(() => {
      if (blazorStarted === start) blazorStarted = null;
    });
  }
  return blazorStarted;
}

/**
 * Boots the runtime once per worker and points it at the vendored bundle for
 * refs.zip. Options only apply to the first call: one worker hosts one runtime.
 */
export function loadCSharpRuntime(options: CSharpRuntimeOptions = {}): Promise<void> {
  if (!runtimePromise) {
    const ready = ensureBlazor(options).then(async () => {
      await invokeCSharp('SetBaseUrl', CSHARP_RUNTIME_BASE);
    });
    runtimePromise = ready;
    ready.catch(() => {
      if (runtimePromise === ready) runtimePromise = null;
    });
  }
  return runtimePromise;
}
