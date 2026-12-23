/**
 * The fetch shim the dart-wasm worker needs for its pre-compressed assets.
 *
 * The @live-codes/dart-wasm payload ships `worker.wasm` and `sdk.tar` only as
 * `.gz` siblings, and the wasm worker fetches the uncompressed names through
 * `globalThis.fetch`. The shim redirects those two names to their `.gz`
 * sibling and inflates the bytes.
 *
 * A static host may itself label a `.gz` file `Content-Encoding: gzip` (Vite's
 * static middleware does on some deployments); the browser then inflates it
 * transparently before JavaScript sees it. Decompressing again would corrupt
 * the payload, so the shim inspects the response header and only inflates when
 * the body is still compressed. This is the same trap vite.config.ts documents
 * for the runtimes the fast engine loads.
 */

/** The asset names the Dart worker fetches uncompressed but ships gzipped. */
const GZIP_SHIPPED = /\.(?:wasm|tar)$/;

interface GzipFetchGlobal {
  fetch: typeof fetch;
  __codebroDartGzipFetch?: boolean;
}

/** Installs the shim once per worker for the dart-wasm asset directory. */
export function installGzipFetch(assetBaseUrl: string): void {
  const target = globalThis as unknown as GzipFetchGlobal;
  if (target.__codebroDartGzipFetch) return;
  target.__codebroDartGzipFetch = true;
  const realFetch = globalThis.fetch.bind(globalThis);
  const base = new URL(assetBaseUrl, self.location.href).href;
  target.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url =
      typeof input === 'string'
        ? new URL(input, self.location.href).href
        : input instanceof URL
          ? input.href
          : input.url;
    if (!url.startsWith(base) || !GZIP_SHIPPED.test(new URL(url).pathname)) {
      return realFetch(input, init);
    }
    const gzipped = await realFetch(`${url}.gz`, init);
    if (!gzipped.ok) return realFetch(input, init);
    // The browser already inflated a Content-Encoding: gzip response.
    if (gzipped.headers.get('content-encoding')) return gzipped;
    if (!gzipped.body) return realFetch(input, init);
    return new Response(gzipped.body.pipeThrough(new DecompressionStream('gzip')), {
      status: 200,
      headers: {
        'content-type': url.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream',
      },
    });
  };
}
