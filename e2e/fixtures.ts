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

/** What the in-page Worker recorder logs. */
export interface WorkerLog {
  /** Every Worker URL created since the log was reset. */
  urls: string[];
  /** Every DAP event the recorded workers emitted. */
  dapEvents: { event: string; body?: unknown }[];
}

/** The recorder's fields on the page window. */
interface RecorderWindow {
  __codebroWorkers?: WorkerLog;
  __codebroWorkerRecorder?: boolean;
  __codebroWorkerHoldInit?: boolean;
}

/**
 * Installs the Worker recorder once per document and resets its log.
 *
 * The specs of a worker share one page, so an init script cannot record
 * reliably: it only runs on navigation, and every spec that registers one
 * stacks another proxy on the same document (a Worker then counts twice).
 * The recorder is guarded by a marker on the document instead, and each call
 * starts a fresh log for the current test.
 *
 * `holdInit` delays a worker's first `init` message by a tick, so a shell
 * that queues requests handles an `initialize` posted right after
 * construction first (Ruby's deterministic-startup workaround).
 */
export async function recordWorkers(page: Page, { holdInit = false } = {}): Promise<void> {
  await page.evaluate((holdInit) => {
    const scope = window as unknown as RecorderWindow;
    scope.__codebroWorkers = { urls: [], dapEvents: [] };
    scope.__codebroWorkerHoldInit = holdInit;
    if (scope.__codebroWorkerRecorder) return;
    scope.__codebroWorkerRecorder = true;
    const OriginalWorker = window.Worker;
    window.Worker = new Proxy(OriginalWorker, {
      construct(target, args) {
        scope.__codebroWorkers?.urls.push(String(args[0]));
        const worker = Reflect.construct(target, args) as Worker;
        worker.addEventListener('message', (event: MessageEvent) => {
          const data = event.data as {
            type?: string;
            message?: { type?: string; event?: string; body?: unknown };
          };
          if (data?.type === 'dap' && data.message?.type === 'event') {
            scope.__codebroWorkers?.dapEvents.push({
              event: data.message.event ?? '',
              body: data.message.body,
            });
          }
        });
        // The transfer-list overload, which the DOM typings only expose
        // behind an options object on Worker itself.
        const originalPost = worker.postMessage as (
          message: unknown,
          transfer?: Transferable[],
        ) => void;
        let heldInit: { message: unknown; options?: Transferable[] } | null = null;
        worker.postMessage = function (
          this: Worker,
          message: unknown,
          options?: Transferable[],
        ): void {
          if (
            scope.__codebroWorkerHoldInit &&
            !heldInit &&
            (message as { type?: string } | null)?.type === 'init'
          ) {
            heldInit = { message, options };
            setTimeout(() => {
              const held = heldInit;
              heldInit = null;
              if (held) originalPost.call(worker, held.message, held.options ?? []);
            }, 0);
            return;
          }
          originalPost.call(worker, message, options ?? []);
        } as typeof worker.postMessage;
        return worker;
      },
    }) as typeof Worker;
  }, holdInit);
}

export { expect } from '@playwright/test';
