import path from 'node:path';
import { test as base, chromium, type BrowserContext, type Page } from '@playwright/test';

/**
 * Where the browser keeps its profile between runs.
 * `CODEBRO_E2E_PROFILE` gives a parallel shard its own profile: two browsers
 * sharing one would fight over the same data.
 */
const PROFILE_DIR = path.resolve(process.env.CODEBRO_E2E_PROFILE ?? '.e2e/profile');

interface WorkerFixtures {
  /**
   * One browser profile and one context for the whole worker, so the wasm
   * runtimes cached by the browser survive between runs.
   */
  workerContext: BrowserContext;
  /** One page for the whole worker, shared by the specs that drive the harness. */
  workerPage: Page;
}

export const test = base.extend<{}, WorkerFixtures>({
  workerContext: [
    async ({}, use) => {
      const context = await chromium.launchPersistentContext(PROFILE_DIR, {
        headless: true,
        viewport: { width: 1440, height: 900 },
        args: ['--disable-background-timer-throttling', '--disable-renderer-backgrounding'],
      });
      await use(context);
      await context.close();
    },
    { scope: 'worker' },
  ],
  workerPage: [
    async ({ workerContext }, use) => {
      const page = workerContext.pages()[0] ?? (await workerContext.newPage());
      page.on('console', (message) => {
        const text = message.text();
        if (/^\[(e2e|vm|host|debug|lsp|pageerror)\]/.test(text)) console.log(text);
      });
      page.on('pageerror', (error) => console.log(`[pageerror] ${error.message}`));
      await use(page);
    },
    { scope: 'worker' },
  ],
});

/** Opens the harness page (once per worker page) and waits for its API. */
export async function openHarness(page: Page): Promise<void> {
  if (page.url().includes('/e2e/harness/')) {
    await page.waitForFunction(() => Boolean((window as unknown as { e2e?: unknown }).e2e));
    return;
  }
  await page.goto('/e2e/harness/index.html');
  await page.waitForFunction(() => Boolean((window as unknown as { e2e?: unknown }).e2e), undefined, {
    timeout: 60_000,
  });
}

export { expect } from '@playwright/test';
