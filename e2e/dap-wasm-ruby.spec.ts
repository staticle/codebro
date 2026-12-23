import { test, expect } from '@playwright/test';

/**
 * The Ruby wasm DAP backend, end to end and with no unkernel guest.
 *
 * The adapter and ruby.wasm run in one debug worker; the test drives the same
 * `WorkerDebugClient` the dock uses through `createDebugClient`. It asserts a
 * breakpoint hit with frames and a local, expression evaluation, a step, a
 * continue to termination and the program's output, and records every created
 * Worker to prove the session never booted the guest.
 */

const FILE = '/work/solution.rb';

const SOURCE = `class Solution
  def compute(a)
    b = a + 1
    c = b * 2
    c + 10
  end
end

puts Solution.new.compute(4)
`;

const BREAKPOINT_LINE = 4; // c = b * 2
const STEP_LINE = 5; // c + 10

interface DebugState {
  status: string;
  frames: { id: number; name: string; file?: string; line: number }[];
  variables: { name: string; value: string }[];
  console: string[];
  error?: string;
}

interface SessionReport {
  paused: DebugState;
  evaluatedA: string;
  evaluatedB: string;
  stepped: DebugState;
  terminated: DebugState;
  console: string;
  workerUrls: string[];
  guestBooted: boolean;
}

test('debugs Ruby in a wasm worker without an unkernel guest', async ({ page }) => {
  test.setTimeout(10 * 60_000);

  // Every Worker the page creates is recorded: the debug adapter is the only
  // one, and an unkernel guest would show up as another.
  //
  // The adapter's `init` message is also held for one task. The shared shell
  // dispatches DAP requests as they arrive and answers `initialize` with
  // "The debugger is still loading" while its lazy backend import is in
  // flight; messages that arrive before `init` are queued and replayed once
  // the backend loaded, so posting the first `initialize` ahead of `init`
  // gives the shell a deterministic startup. This is a workaround for the
  // shared worker shell (which this backend may not edit).
  await page.addInitScript(() => {
    const OriginalWorker = window.Worker;
    const record = window as unknown as { __workerUrls?: string[] };
    record.__workerUrls = [];
    window.Worker = new Proxy(OriginalWorker, {
      construct(target, args) {
        record.__workerUrls?.push(String(args[0]));
        const worker = Reflect.construct(target, args) as Worker;
        // The transfer-list overload, which the DOM typings only expose behind
        // an options object on Worker itself.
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
          if (!heldInit && (message as { type?: string } | null)?.type === 'init') {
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
  });

  await page.goto('/e2e/harness/index.html');
  await page.waitForFunction(() => Boolean((window as unknown as { e2e?: unknown }).e2e));

  const report = await page.evaluate(
    async ({ source, file, breakpointLine }): Promise<SessionReport> => {
      interface Client {
        connect(): Promise<void>;
        disconnect(): Promise<void>;
        setBreakpoints(file: string, breakpoints: { file: string; line: number }[]): Promise<void>;
        evaluate(expression: string): Promise<string>;
        stepOver(): Promise<void>;
        continue(): Promise<void>;
        subscribe(listener: (state: unknown) => void): () => void;
        state(): unknown;
      }
      interface DebugModule {
        createDebugClient(config: {
          baseUrl: string;
          language: string;
          file: string;
          getSource: () => string;
        }): Promise<Client>;
      }

      const modulePath = '/src/engine/dap/index.ts';
      const { createDebugClient } = (await import(modulePath)) as DebugModule;
      const client = await createDebugClient({
        baseUrl: '',
        language: 'ruby',
        file,
        getSource: () => source,
      });

      const history: DebugState[] = [];
      const clone = (state: unknown): DebugState =>
        JSON.parse(JSON.stringify(state)) as DebugState;
      client.subscribe((state) => history.push(clone(state)));

      const waitFor = async (status: string): Promise<DebugState> => {
        const deadline = Date.now() + 180_000;
        for (;;) {
          const state = clone(client.state());
          if (state.status === status) return state;
          if (state.status === 'error') {
            throw new Error(`The debugger failed: ${state.error}`);
          }
          if (status !== 'terminated' && state.status === 'terminated') {
            throw new Error(
              `The session terminated while waiting for '${status}': ${JSON.stringify(state)}`,
            );
          }
          if (Date.now() > deadline) {
            throw new Error(
              `Timed out waiting for '${status}': ${JSON.stringify(state)}`,
            );
          }
          await new Promise((resolve) => setTimeout(resolve, 50));
        }
      };

      await client.setBreakpoints(file, [{ file, line: breakpointLine }]);
      await client.connect();
      const paused = await waitFor('paused');
      // A line past the end of the document can never be hit: the adapter
      // rejects it and the reason reaches the console.
      await client.setBreakpoints(file, [{ file, line: source.split('\n').length + 50 }]);
      const evaluatedA = await client.evaluate('a');
      const evaluatedB = await client.evaluate('b * 2');
      await client.stepOver();
      const stepped = await waitFor('paused');
      await client.setBreakpoints(file, []);
      await client.continue();
      const terminated = await waitFor('terminated');
      await client.disconnect();

      const allConsole = history.flatMap((state) => state.console);
      const record = window as unknown as {
        __workerUrls?: string[];
        __codebroVm?: unknown;
      };
      return {
        paused,
        evaluatedA,
        evaluatedB,
        stepped,
        terminated,
        console: allConsole.join('\n'),
        workerUrls: [...(record.__workerUrls ?? [])],
        guestBooted: record.__codebroVm !== undefined,
      };
    },
    { source: SOURCE, file: FILE, breakpointLine: BREAKPOINT_LINE },
  );

  expect(report.paused.frames.length, JSON.stringify(report.paused)).toBeGreaterThan(0);
  expect(report.paused.frames[0].line).toBe(BREAKPOINT_LINE);
  expect(report.paused.frames[0].file).toBe(FILE);
  expect(report.paused.frames[0].name).toContain('compute');

  const argument = report.paused.variables.find((variable) => variable.name === 'a');
  expect(argument?.value).toBe('4');
  const intermediate = report.paused.variables.find((variable) => variable.name === 'b');
  expect(intermediate?.value).toBe('5');

  expect(report.evaluatedA).toBe('4');
  expect(report.evaluatedB).toBe('10');

  expect(report.stepped.frames[0]?.line, JSON.stringify(report.stepped)).toBe(STEP_LINE);
  const steppedValue = report.stepped.variables.find((variable) => variable.name === 'c');
  expect(steppedValue?.value).toBe('10');

  expect(report.terminated.status).toBe('terminated');
  expect(report.console).toContain('20');
  expect(report.console).toContain('outside the program');

  expect(report.guestBooted).toBe(false);
  expect(report.workerUrls).toHaveLength(1);
  expect(report.workerUrls[0]).toContain('dap/worker/entry');
});
