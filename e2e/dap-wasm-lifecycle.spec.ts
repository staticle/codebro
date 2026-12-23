import { test, expect, openHarness } from './fixtures';
import { debugCase } from './languages';
import type { LanguageId } from '../src/types';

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
 * the shell used to announce `terminated` once per worker, so a second run in
 * the same dock session stayed `running` forever after its program finished.
 *
 * Every wasm backend runs the scenario twice: the first run's only breakpoint
 * is rejected (a line past the document), the second reuses the worker after
 * the first terminated. Each run must reach `terminated` on its own.
 *
 * The list mirrors the worker registry; Scala has no wasm backend.
 */
const WORKER_LANGUAGES: LanguageId[] = [
  'c',
  'cpp',
  'csharp',
  'dart',
  'elixir',
  'erlang',
  'go',
  'java',
  'javascript',
  'kotlin',
  'php',
  'python',
  'python3',
  'racket',
  'ruby',
  'rust',
  'swift',
  'typescript',
];

/** `CODEBRO_RUN_LANGS=dart,rust` narrows the matrix, like `run-all.spec.ts`. */
const ONLY = (process.env.CODEBRO_RUN_LANGS ?? '')
  .split(',')
  .map((language) => language.trim())
  .filter(Boolean);

for (const language of WORKER_LANGUAGES) {
  if (ONLY.length > 0 && !ONLY.includes(language)) continue;
  test(`a second run terminates again: ${language}`, async ({ workerPage: page }) => {
    test.setTimeout(10 * 60_000);
    await openHarness(page);
    const entry = debugCase(language);

    const statuses = await page.evaluate(
      async (options): Promise<string[]> => {
        interface Client {
          subscribe(listener: (state: State) => void): () => void;
          setBreakpoints(
            file: string,
            breakpoints: { file: string; line: number }[],
          ): Promise<void>;
          connect(): Promise<void>;
          disconnect(): Promise<void>;
        }
        const modulePath = '/src/engine/dap/index.ts';
        const module = (await import(modulePath)) as {
          createDebugClient(config: Record<string, unknown>): Promise<Client>;
        };
        const client = await module.createDebugClient({
          baseUrl: '',
          language: options.language,
          getSource: () => options.code,
          file: options.file,
        });
        const statuses: string[] = [];
        const consoleLines: string[] = [];
        client.subscribe((state) => {
          if (statuses[statuses.length - 1] !== state.status) statuses.push(state.status);
          consoleLines.splice(0, consoleLines.length, ...state.console);
        });
        // A breakpoint verdict patches the state without a status transition,
        // so a run is only complete once a `running` after the connect has a
        // `terminated` after it - a stale `terminated` from the previous run
        // must not satisfy the wait.
        const runToTermination = async (): Promise<void> => {
          const mark = statuses.length;
          await client.connect();
          const deadline = performance.now() + 300_000;
          for (;;) {
            const running = statuses.indexOf('running', mark);
            if (running >= 0 && statuses.indexOf('terminated', running + 1) >= 0) return;
            if (statuses.indexOf('error', mark) >= 0) {
              throw new Error(`Debugger failed: ${consoleLines.join(' | ')}`);
            }
            if (performance.now() > deadline) {
              throw new Error(
                `Timed out; saw ${statuses.join(',')} console=${consoleLines.join(' | ')}`,
              );
            }
            await new Promise((resolve) => setTimeout(resolve, 25));
          }
        };
        try {
          await client.setBreakpoints(options.file, [
            { file: options.file, line: options.code.split('\n').length + 50 },
          ]);
          await runToTermination();
          // Same client and worker: this run must announce its own termination.
          await client.setBreakpoints(options.file, []);
          await runToTermination();
          return statuses;
        } finally {
          await client.disconnect().catch(() => undefined);
        }
      },
      { language, code: entry.code, file: entry.file },
    );

    // One `terminated` per run, and no `error` state in between.
    expect(statuses.filter((status) => status === 'terminated')).toHaveLength(2);
    expect(statuses).not.toContain('error');
  });
}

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
