import { defineConfig } from 'vite';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { server as wisp } from '@mercuryworkshop/wisp-js';
import { fileURLToPath } from 'node:url';

// The e2e preview build bundles the harness page and leaves the multi-GB
// public assets in place: `vite preview` serves them through the symlinks the
// e2e script creates, so a build costs seconds instead of copying 6 GB. The
// `e2e-preview` mode also keeps the kernel handle the app tests drive; Vite
// still treats the build as production, so the bundle stays minified.
const previewBuild = (mode: string): boolean =>
  mode === 'e2e-preview' || process.env.CODEBRO_E2E_PREVIEW === '1';

/**
 * The LSP client, registry and their small helpers are shared by the guest
 * chunk and the worker-hosted server chunk. Left to Rollup they land in the
 * guest chunk, so every editor mount downloads the multi-MB unkernel shader
 * bundle; pinning them to their own chunk keeps the worker path free of the VM.
 */
const LSP_SHARED_MODULES = [
  '/src/engine/lsp/client.ts',
  '/src/engine/lsp/errors.ts',
  '/src/engine/lsp/paths.ts',
  '/src/engine/lsp/protocol.ts',
  '/src/engine/lsp/transport.ts',
  '/src/engine/vm/lsp.ts',
  '/src/engine/vm/util.ts',
];

function lspMetadataChunk(id: string): string | undefined {
  return LSP_SHARED_MODULES.some((module) => id.endsWith(module)) ? 'lsp-meta' : undefined;
}

// Cross-origin isolation headers are required by the unkernel VM engine
// (SharedArrayBuffer / worker mode). They are harmless for the fast engine.
const crossOriginIsolation = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
};

/**
 * Hosts a Wisp proxy on the dev server's own upgrade path so the VM guest can
 * open TCP connections (apt, and anything else it needs) while developing.
 * Production builds are static and have no Wisp endpoint: the guest then only
 * reaches the in-page apt mirror through the network spec's fetch routes.
 */
function wispProxy(): Plugin {
  return {
    name: 'codebro:wisp-proxy',
    configureServer(server) {
      server.httpServer?.on('upgrade', (request, socket, head) => {
        if (!request.url?.startsWith('/wisp')) return;
        // Wisp-js treats a path without a trailing slash as a WSProxy
        // endpoint. The guest's client uses the bare `/wisp` URL, so
        // normalize it to the Wisp protocol endpoint.
        if (request.url === '/wisp' || request.url.startsWith('/wisp?')) request.url = '/wisp/';
        void wisp.routeRequest(request, socket, head);
      });
    },
  };
}

/**
 * apt percent-encodes the `+` in Debian versions (`...-2%2bdeb13u5...`), while
 * the mirror stores the files under their literal names. Vite's static
 * middleware does not decode the path, so decode mirror URLs before it runs.
 */
function aptMirror(): Plugin {
  const decode = (req: { url?: string }): void => {
    if (!req.url?.startsWith('/vm/apt/')) return;
    try {
      req.url = decodeURIComponent(req.url);
    } catch {
      // A malformed escape sequence: leave the URL as apt sent it.
    }
  };
  return {
    name: 'codebro:apt-mirror',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        decode(req);
        next();
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        decode(req);
        next();
      });
    },
  };
}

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

export default defineConfig(({ mode }) => ({
  plugins: [react(), wispProxy(), aptMirror(), wasmPublicImports()],
  server: {
    headers: crossOriginIsolation,
    // Vite's watcher skips only node_modules and .git; it does not read
    // .gitignore. The generated trees below hold ~35k files (build output,
    // fetched VM images, e2e profiles, Playwright output, Docker fixtures),
    // which exhausts the kernel's inotify budget and kills the dev server with
    // ENOSPC. None of them is in the module graph, so none needs HMR.
    // `src/data/problems` stays watched on purpose: ingest rewrites it and the
    // app imports it.
    watch: {
      ignored: [
        '**/dist/**',
        '**/build/**',
        '**/datasets/**',
        '**/.e2e/**',
        '**/playwright-report/**',
        '**/test-results*/**',
        '**/public/vm/**',
        '**/public/wasm/**',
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
    rollupOptions: {
      ...(previewBuild(mode)
        ? {
            input: {
              main: fileURLToPath(new URL('index.html', import.meta.url)),
              harness: fileURLToPath(new URL('e2e/harness/index.html', import.meta.url)),
            },
          }
        : {}),
      output: { manualChunks: lspMetadataChunk },
    },
  },
}));
