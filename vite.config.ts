import { defineConfig } from 'vite';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// The e2e preview build bundles the harness page and leaves the wasm assets in
// place: `vite preview` serves them through the symlinks the e2e script
// creates, so a build costs seconds instead of copying 600 MB. Vite still
// treats the build as production, so the bundle stays minified.
const previewBuild = (mode: string): boolean =>
  mode === 'e2e-preview' || process.env.CODEBRO_E2E_PREVIEW === '1';

/**
 * The LSP client, registry and their small helpers are shared by the editor
 * chunk and the worker-hosted server chunks. Pinning them to their own chunk
 * keeps them out of each worker bundle's duplicated copy.
 */
const LSP_SHARED_MODULES = [
  '/src/engine/lsp/client.ts',
  '/src/engine/lsp/errors.ts',
  '/src/engine/lsp/paths.ts',
  '/src/engine/lsp/protocol.ts',
  '/src/engine/lsp/transport.ts',
];

/**
 * Engine modules shared by the main app graph and every worker graph (the fast
 * runners, the dap backends, the e2e harness page). Left to auto chunking,
 * rollup folds them into the entry chunk, so each worker bundle ends up
 * side-effect-importing the whole app bundle plus the katex/CodeMirror
 * superchunk. Pinning them gives the workers one small chunk instead.
 */
const ENGINE_SHARED_MODULES = [
  '/src/types.ts',
  '/src/engine/dap/protocol.ts',
  '/src/engine/dap/worker/backend.ts',
  '/src/engine/fast/protocol.ts',
  '/src/engine/fast/harness.ts',
  '/src/engine/fast/assets.ts',
];

function manualChunk(id: string): string | undefined {
  if (LSP_SHARED_MODULES.some((module) => id.endsWith(module))) return 'lsp-meta';
  if (ENGINE_SHARED_MODULES.some((module) => id.endsWith(module))) return 'engine-shared';
  if (id.includes('/src/engine/driver/')) return 'driver-shared';
  // Vite's module-preload helper is a shared virtual module; left alone it
  // lands in the entry chunk, so every worker that spawns a nested worker
  // (the cpp debugger) side-effect-imports the whole app bundle for it.
  if (id.includes('preload-helper')) return 'vite-preload';
  // The commonjs interop helpers are the same story: the typescript library's
  // chunk imported them from the entry, dragging the app bundle into every
  // typescript-dependent debug backend.
  if (id.includes('commonjsHelpers')) return 'cjs-helpers';
  return undefined;
}

// Cross-origin isolation headers are required by the wasm debug workers: their
// SharedArrayBuffer mailboxes are only exposed to cross-origin isolated pages.
const crossOriginIsolation = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
};

/**
 * Vite's dev import analysis rewrites every dynamic import to
 * `__vite__injectQuery(url, 'import')`. For the fast-engine runtimes, which are
 * plain public files under /wasm, that query makes Vite's transform middleware
 * reject the request ("file is in /public ... should not be imported"). Drop
 * the query so the public-file middleware serves the module as-is; production
 * builds reference the copied public files directly.
 *
 * The runtime files also need CORS headers: several runtimes fetch their wasm
 * from nested data: workers, whose opaque origin makes even same-host requests
 * cross-origin (the CDN used to provide `Access-Control-Allow-Origin: *`).
 * A static production host must send the same header for /wasm.
 *
 * Several runtimes also ship pre-compressed archives (`.gz`) and inflate them
 * themselves, so those files must reach them byte for byte. The static
 * middleware labels every `.gz` file `Content-Encoding: gzip` and the browser
 * would inflate it first, so drop the header on the way out. It is removed at
 * `writeHead`, not blocked in `setHeader`: the header is also what keeps the
 * preview server's compressor from gzipping the archive a second time, and a
 * `.gz` file has no content type of its own (the compressor falls back to
 * `text/plain` and would otherwise compress it).
 */
function wasmPublicImports(): Plugin {
  const wasmHeaders = (
    req: { url?: string },
    res: {
      setHeader(name: string, value: string): unknown;
      removeHeader(name: string): void;
      writeHead(statusCode: number, ...rest: unknown[]): unknown;
    },
    next: () => void,
  ): void => {
    const isWasm = req.url?.startsWith('/wasm/') ?? false;
    if (isWasm) {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      const isGzipArchive = (req.url?.split('?')[0] ?? '').endsWith('.gz');
      if (isGzipArchive) {
        const writeHead = res.writeHead.bind(res);
        // The static middleware passes its headers as writeHead arguments, so
        // removing the stored header alone is not enough: it would be set again
        // from the argument. Drop it from both.
        const withoutEncoding = (headers: unknown): unknown => {
          if (!headers || typeof headers !== 'object') return headers;
          return Object.fromEntries(
            Object.entries(headers).filter(([name]) => name.toLowerCase() !== 'content-encoding'),
          );
        };
        res.writeHead = (statusCode, ...rest) => {
          res.removeHeader('Content-Encoding');
          const [second, third] = rest;
          if (typeof second === 'string') {
            return writeHead(statusCode, second, withoutEncoding(third));
          }
          return writeHead(statusCode, withoutEncoding(second));
        };
      }
      if (req.url?.includes('?import')) {
        const url = new URL(req.url, 'http://localhost');
        url.searchParams.delete('import');
        req.url = `${url.pathname}${url.search}`;
      }
    }
    next();
  };
  return {
    name: 'codebro:wasm-public-imports',
    configureServer(server) {
      server.middlewares.use(wasmHeaders);
    },
    configurePreviewServer(server) {
      server.middlewares.use(wasmHeaders);
    },
  };
}

/**
 * linkedom's CommonJS build requires Node's `perf_hooks` for a timer, and
 * Vite externalizes the builtin for the browser with a warning on every
 * import (the C# worker pulls linkedom into the bundle). The browser has
 * `performance` natively, so resolve the builtin to a stub re-exporting it.
 * Resolutions that reach the plugin container get the stub; the few that
 * resolve through Vite's builtin externalization first are covered by the
 * matching `onwarn` filter in the build config — same empty-shim behavior,
 * no warning noise.
 */
function browserPerfHooks(): Plugin {
  const stub = '\0codebro:perf-hooks';
  return {
    name: 'codebro:browser-perf-hooks',
    enforce: 'pre',
    resolveId(source) {
      return source === 'perf_hooks' ? stub : null;
    },
    load(id) {
      return id === stub ? 'export const performance = globalThis.performance;' : null;
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), wasmPublicImports(), browserPerfHooks()],
  server: {
    headers: crossOriginIsolation,
    // Vite's watcher skips only node_modules and .git; it does not read
    // .gitignore. The generated trees below hold ~35k files (build output,
    // fetched wasm runtimes, e2e profiles, Playwright output, Docker
    // fixtures), which exhausts the kernel's inotify budget and kills the dev
    // server with ENOSPC. None of them is in the module graph, so none needs
    // HMR. `src/data/problems` stays watched on purpose: ingest rewrites it
    // and the app imports it.
    watch: {
      ignored: [
        '**/dist/**',
        '**/build/**',
        '**/datasets/**',
        '**/.e2e/**',
        '**/playwright-report/**',
        '**/test-results*/**',
        '**/public/wasm/**',
        '**/public/media/**',
        '**/docker/fixtures/**',
        '**/docker/results/**',
        '**/.fallow/**',
      ],
    },
  },
  preview: {
    headers: crossOriginIsolation,
  },
  worker: {
    format: 'es',
  },
  // The C# worker imports linkedom dynamically, and the scanner does not follow
  // worker entry graphs. Pre-bundling it keeps the optimizer from discovering it
  // on the first C# run, which reloads the page and kills whatever was running.
  optimizeDeps: {
    include: ['linkedom'],
  },
  build: {
    ...(previewBuild(mode) ? { copyPublicDir: false } : {}),
    // The build emits thousands of problem chunks; gzip-sizing every one of
    // them just to print the report is pure overhead.
    reportCompressedSize: false,
    rollupOptions: {
      // linkedom's CJS shim requires Node's perf_hooks for an optional timer.
      // Some of those requires resolve through Vite's builtin externalization
      // before any plugin hook sees them, so the stub plugin above cannot
      // intercept every one, and the empty proxy Vite substitutes behaves
      // exactly like linkedom's own try/catch fallback (the C# runtime e2e
      // proves the shim is never exercised). The warning is log noise with no
      // behavioral effect: filter this one message, keep everything else loud.
      onwarn(warning, warn) {
        const isLinkedomTimer =
          warning.message.includes('perf_hooks') && warning.message.includes('linkedom');
        if (!isLinkedomTimer) warn(warning);
      },
      ...(previewBuild(mode)
        ? {
            input: {
              main: fileURLToPath(new URL('index.html', import.meta.url)),
              harness: fileURLToPath(new URL('e2e/harness/index.html', import.meta.url)),
            },
          }
        : {}),
      output: { manualChunks: manualChunk },
    },
  },
}));
