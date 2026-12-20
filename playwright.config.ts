import { existsSync } from 'node:fs';
import { defineConfig } from '@playwright/test';

/**
 * End-to-end tests for the in-VM engine and debugger.
 *
 * One unkernel guest at a time: the whole suite runs in a single worker, and
 * the guest boots once per run on the harness page. The browser profile is
 * persistent (`.e2e/profile`) so the guest's data disk keeps the packages a
 * previous run installed; `CODEBRO_E2E_FRESH=1` starts from an empty profile.
 *
 * When the fat image exists it is used by default: it already contains every
 * adapter and language-server package, so the suite does not spend its first
 * run installing toolchains from the apt mirror. `CODEBRO_E2E_DISTRO` selects
 * another image; unset falls back to the distros.json default.
 */
const PORT = Number(process.env.CODEBRO_E2E_PORT ?? 5199);
// `CODEBRO_E2E_PREVIEW=1` serves a production build instead of the dev server:
// the page loads a handful of bundles instead of the whole module graph, and
// the run cannot pick up a source edit through HMR mid-test. The build is
// prepared by `scripts/e2e-shards.sh` (see `npm run test:e2e:preview`).
const PREVIEW = process.env.CODEBRO_E2E_PREVIEW === '1';
const FAT_IMAGE = 'public/vm/debian-fat.ext4';
const fatImageExists = existsSync(FAT_IMAGE);
const distroUrl =
  process.env.CODEBRO_E2E_DISTRO ?? (fatImageExists ? '/vm/debian-fat.ext4' : undefined);
// The fat image already has every package, so the guest needs no network at
// all. Only apply this to the auto-selected image; an explicit override keeps
// the developer's own environment.
const offline = !process.env.CODEBRO_E2E_DISTRO && fatImageExists;

if (distroUrl) {
  console.log(`[e2e] distro: ${distroUrl}${offline ? ' (offline)' : ''}`);
} else {
  console.log('[e2e] fat image not built; using distros.json (run `npm run build:vm` for faster runs)');
}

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
      ? `npx vite preview --port ${PORT} --strictPort`
      : `npx vite --port ${PORT} --strictPort`,
    url: `http://127.0.0.1:${PORT}/e2e/harness/index.html`,
    env: {
      ...(distroUrl ? { VITE_DISTRO_URL: distroUrl } : {}),
      ...(offline ? { VITE_VM_OFFLINE: '1' } : {}),
    },
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
