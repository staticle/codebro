/**
 * Local asset resolution for the fast engine's wasm runtimes.
 *
 * The runtime files are fetched by scripts/fetch-wasm-assets.mjs into
 * public/wasm/<runtime>/ (gitignored) and served like any other public asset,
 * so they follow Vite's base path in dev and in the static production build.
 * There is deliberately no CDN fallback: a missing runtime is a setup error.
 */
import { formatError } from './harness';

/** URL of a file inside a vendored runtime directory. */
export function wasmAsset(...segments: string[]): string {
  return `${import.meta.env.BASE_URL}wasm/${segments.join('/')}`;
}

/** Absolute URL for APIs (e.g. importScripts from a data: worker) that need one. */
export function wasmAssetUrl(...segments: string[]): string {
  return new URL(wasmAsset(...segments), self.location.href).href;
}

/** Actionable error text when a local runtime cannot be loaded. */
export function runtimeLoadError(runtime: string, url: string, error: unknown): string {
  return (
    `Could not load the ${runtime} runtime from ${url}. ` +
    `Run 'npm run fetch:wasm' to download the pinned runtime assets. ` +
    formatError(error)
  );
}
