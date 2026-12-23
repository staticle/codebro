import { defineConfig } from '@playwright/test';

/**
 * End-to-end tests for the wasm engine, debugger and language servers.
 *
 * Every runtime runs in a Web Worker, so one spec at a time is enough: the
 * browser profile is persistent (`.e2e/profile`) to keep the fetched wasm
 * assets cached between runs.
 */
const PORT = Number(process.env.CODEBRO_E2E_PORT ?? 5199);
// `CODEBRO_E2E_PREVIEW=1` serves a production build instead of the dev server:
// the page loads a handful of bundles instead of the whole module graph, and
// the run cannot pick up a source edit through HMR mid-test. The build is
// prepared by `scripts/e2e-shards.sh` (see `npm run test:e2e:preview`).
const PREVIEW = process.env.CODEBRO_E2E_PREVIEW === '1';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  forbidOnly: !!process.env.CI,
  timeout: 30 * 60_000,
  expect: { timeout: 60_000 },
  reporter: process.env.CI ? [['list'], ['github']] : [['list']],
  // A parallel shard writes its own artifacts: two runners sharing one
  // output directory would delete each other's traces.
  outputDir: process.env.CODEBRO_E2E_OUTPUT ?? 'test-results',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'retain-on-failure',
    video: 'off',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: PREVIEW
      ? `npx vite preview --host 127.0.0.1 --port ${PORT} --strictPort`
      : `npx vite --host 127.0.0.1 --port ${PORT} --strictPort`,
    url: `http://127.0.0.1:${PORT}/e2e/harness/index.html`,
    reuseExistingServer: !process.env.CI,
    // A cold dependency optimizer on a 2-core CI runner takes well over the
    // old 180s; a local start is seconds.
    timeout: 300_000,
  },
});
