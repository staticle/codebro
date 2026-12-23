/**
 * The page side of the worker-hosted Python server: a pooled worker entry for
 * `startWorkerLanguageServer`.
 *
 * The worker itself (`pyright-worker.ts`) hosts pyright and mounts typeshed;
 * this module only describes how to create it, keeping Vite's static
 * `new Worker(new URL(...))` pattern in a page module so the worker is bundled
 * as a worker rather than copied as a source asset.
 */
export const PYRIGHT_WORKER = {
  /** Stable pool key; pyright workers are interchangeable. */
  id: 'pyright-worker',
  create: (): Worker =>
    new Worker(new URL('../pyright-worker.ts', import.meta.url), { type: 'module' }),
};
