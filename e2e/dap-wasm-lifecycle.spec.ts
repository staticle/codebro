import { test, expect, openHarness } from './fixtures';
import { debugCase } from './languages';

/**
 * DAP client lifecycle regressions that the per-language suite does not hit,
 * ported from the retired guest suite:
 *
 * - a session that is stopped while it is still starting must wind down and
 *   terminate its adapter worker instead of orphaning it;
 * - output that never got a trailing newline must still reach the console.
 */

interface State {
  status: string;
  console: string[];
  error?: string;
}

test('disconnecting while connecting terminates the adapter worker', async ({ workerPage: page }) => {
  test.setTimeout(10 * 60_000);
  await openHarness(page);
  const entry = debugCase('go');

  const report = await page.evaluate(async (options): Promise<{ status: string; workers: number; terminated: number }> => {
    interface Client {
      subscribe(listener: (state: State) => void): () => void;
      connect(): Promise<void>;
      disconnect(): Promise<void>;
    }
    const modulePath = '/src/engine/dap/index.ts';
    const module = (await import(modulePath)) as {
      createDebugClient(config: Record<string, unknown>): Promise<Client>;
    };

    // Track every Worker the client spawns and whether it is terminated.
    // A Proxy, not a subclass: another spec may already have wrapped
    // window.Worker, and extending a wrapped constructor loses the override.
    const created: { terminated: boolean }[] = [];
    const Original = window.Worker;
    window.Worker = new Proxy(Original, {
      construct(target, args) {
        const record = { terminated: false };
        const worker = Reflect.construct(target, args) as Worker;
        const terminate = worker.terminate.bind(worker);
        worker.terminate = () => {
          record.terminated = true;
          terminate();
        };
        created.push(record);
        return worker;
      },
    }) as typeof Worker;
    try {
      const client = await module.createDebugClient({
        baseUrl: '',
        language: options.language,
        getSource: () => options.code,
        file: options.file,
      });
      let latest: State = { status: 'idle', console: [] };
      client.subscribe((state) => {
        latest = state;
      });
      const connecting = client.connect();
      // Let the adapter spawn and the handshake start, then stop the session.
      await new Promise((resolve) => setTimeout(resolve, 50));
      await client.disconnect();
      await connecting;
      return { status: latest.status, workers: created.length, terminated: created.filter((w) => w.terminated).length };
    } finally {
      (window as unknown as { Worker: typeof Worker }).Worker = Original;
    }
  }, { language: 'go', code: entry.code, file: entry.file });

  expect(report.status).toBe('terminated');
  expect(report.workers).toBeGreaterThan(0);
  expect(report.terminated).toBe(report.workers);
});

/**
 * Regression: the adapter worker is reused after a terminated session, but
 * the shell only announced `terminated` once per worker, so a second run in
 * the same dock session stayed `running` forever after its program finished.
 */
test('a second run in the same session terminates again', async ({ workerPage: page }) => {
  test.setTimeout(10 * 60_000);
  await openHarness(page);

  const statuses = await page.evaluate(async (): Promise<string[]> => {
    interface Client {
      subscribe(listener: (state: State) => void): () => void;
      connect(): Promise<void>;
      disconnect(): Promise<void>;
    }
    const modulePath = '/src/engine/dap/index.ts';
    const module = (await import(modulePath)) as {
      createDebugClient(config: Record<string, unknown>): Promise<Client>;
    };
    const client = await module.createDebugClient({
      baseUrl: '',
      language: 'python',
      getSource: () => 'value = 1\nprint(value)\n',
      file: '/work/e2e-twice.py',
    });
    const seen: string[] = [];
    client.subscribe((state) => {
      if (seen[seen.length - 1] !== state.status) seen.push(state.status);
    });
    const terminated = (): Promise<void> =>
      new Promise((resolve, reject) => {
        const unsubscribe = client.subscribe((state) => {
          if (state.status === 'terminated') {
            unsubscribe();
            resolve();
          } else if (state.status === 'error') {
            unsubscribe();
            reject(new Error(state.error ?? 'debugger failed'));
          }
        });
      });
    try {
      const firstRun = terminated();
      await client.connect();
      await firstRun;
      // Same client and worker: this run must announce its own termination.
      const secondRun = terminated();
      await client.connect();
      await secondRun;
    } finally {
      await client.disconnect().catch(() => undefined);
    }
    return seen;
  });

  expect(statuses.filter((status) => status === 'terminated')).toHaveLength(2);
});

test('keeps output that never got a trailing newline', async ({ workerPage: page }) => {
  test.setTimeout(5 * 60_000);
  await openHarness(page);

  const consoleLines = await page.evaluate(async (): Promise<string[]> => {
    interface Client {
      subscribe(listener: (state: State) => void): () => void;
      connect(): Promise<void>;
      disconnect(): Promise<void>;
    }
    const modulePath = '/src/engine/dap/index.ts';
    const module = (await import(modulePath)) as {
      createDebugClient(config: Record<string, unknown>): Promise<Client>;
    };
    const client = await module.createDebugClient({
      baseUrl: '',
      language: 'python',
      getSource: () => 'print("tail-no-newline", end="")\n',
      file: '/work/e2e-tail.py',
    });
    let latest: State = { status: 'idle', console: [] };
    const terminated = new Promise<void>((resolve, reject) => {
      client.subscribe((state) => {
        latest = state;
        if (state.status === 'terminated') resolve();
        if (state.status === 'error') reject(new Error(state.error ?? 'debugger failed'));
      });
    });
    try {
      await client.connect();
      await terminated;
      return latest.console;
    } finally {
      await client.disconnect().catch(() => undefined);
    }
  });

  expect(consoleLines.join('\n')).toContain('tail-no-newline');
});
