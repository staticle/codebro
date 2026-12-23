import { test, expect } from './fixtures';

/**
 * The PHP wasm debug backend, end to end and with no unkernel guest.
 *
 * The session is created through the same `createDebugClient` factory the dock
 * uses; for PHP that resolves to the worker-hosted wasm adapter. The debugger
 * instruments the program with probes because the vendored php-wasm build
 * ships without Xdebug (see `src/engine/dap/backends/php/backend.ts`), so the
 * assertions are about observable DAP behavior: a breakpoint hit with frames
 * and a local, expression evaluation, a step, a pause while running, a
 * continue to termination and the program's output. Every created Worker is
 * recorded to prove the session never booted the guest, and the adapter's DAP
 * events are tapped to check the stop reasons.
 */

interface DebugState {
  status: string;
  frames: { id: number; name: string; file?: string; line: number }[];
  variables: { name: string; value: string }[];
  console: string[];
  error?: string;
}

interface SessionReport {
  paused: DebugState;
  evaluated: string;
  stepped: DebugState;
  pausedByRequest: DebugState;
  stoppedReasons: string[];
  terminated: DebugState;
  console: string;
  workerUrls: string[];
}

const FILE = '/work/e2e-solution.php';
const BREAKPOINT_LINE = 3; // `$total = $a + $b;`
const STEP_LINE = 4; // `return $total;`

const SOURCE = `<?php
function twoSum($a, $b) {
    $total = $a + $b;
    return $total;
}
$a = 5;
$b = 7;
$result = twoSum($a, $b);
$sum = 0;
for ($i = 0; $i < 50000; $i++) {
    $sum += $i % 7;
}
echo "result=$result sum=$sum\\n";
`;

test('debugs PHP in a wasm worker without an unkernel guest', async ({ workerPage }) => {
  test.setTimeout(10 * 60_000);

  // Every Worker the page creates is recorded: the debug adapter is the only
  // one, and an unkernel guest would show up as another. The worker's DAP
  // events are tapped as well, so the stop reasons the client does not keep in
  // its state can be asserted.
  await workerPage.addInitScript(() => {
    const OriginalWorker = window.Worker;
    const record = window as unknown as {
      __workerUrls?: string[];
      __dapEvents?: { event: string; body?: unknown }[];
    };
    record.__workerUrls = [];
    record.__dapEvents = [];
    window.Worker = new Proxy(OriginalWorker, {
      construct(target, args) {
        record.__workerUrls?.push(String(args[0]));
        const worker = Reflect.construct(target, args) as Worker;
        const events = record.__dapEvents;
        worker.addEventListener('message', (event: MessageEvent) => {
          const data = event.data as {
            type?: string;
            message?: { type?: string; event?: string; body?: unknown };
          };
          if (data?.type === 'dap' && data.message?.type === 'event') {
            events?.push({ event: data.message.event ?? '', body: data.message.body });
          }
        });
        return worker;
      },
    }) as typeof Worker;
  });

  await workerPage.goto('/e2e/harness/index.html');
  await workerPage.waitForFunction(() => Boolean((window as unknown as { e2e?: unknown }).e2e), undefined, {
    timeout: 60_000,
  });

  const vmRequests: string[] = [];
  workerPage.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith('/vm/')) vmRequests.push(request.url());
  });

  const report = await workerPage.evaluate(
    async ({ source, file, breakpointLine }): Promise<SessionReport> => {
      interface Client {
        connect(): Promise<void>;
        disconnect(): Promise<void>;
        setBreakpoints(file: string, breakpoints: { file: string; line: number }[]): Promise<void>;
        stepOver(): Promise<void>;
        continue(): Promise<void>;
        pause(): Promise<void>;
        evaluate(expression: string): Promise<string>;
        subscribe(listener: (state: unknown) => void): () => void;
        state(): DebugState;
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
      const { createDebugClient } = (await import(/* @vite-ignore */ modulePath)) as DebugModule;
      const client = await createDebugClient({
        baseUrl: '',
        language: 'php',
        file,
        getSource: () => source,
      });

      const history: DebugState[] = [];
      const clone = (state: DebugState): DebugState => JSON.parse(JSON.stringify(state)) as DebugState;
      client.subscribe((state) => history.push(clone(state as DebugState)));

      const waitFor = async (status: string): Promise<DebugState> => {
        const deadline = Date.now() + 300_000;
        for (;;) {
          const state = clone(client.state());
          if (state.status === status) return state;
          if (state.status === 'error') throw new Error(`The debugger failed: ${state.error}`);
          if (status !== 'terminated' && state.status === 'terminated') {
            throw new Error(
              `The session terminated while waiting for '${status}': ${JSON.stringify(state)}`,
            );
          }
          if (Date.now() > deadline) {
            throw new Error(`Timed out waiting for '${status}': ${JSON.stringify(state)}`);
          }
          await new Promise((resolve) => setTimeout(resolve, 50));
        }
      };

      await client.setBreakpoints(file, [{ file, line: breakpointLine }]);
      await client.connect();
      const paused = await waitFor('paused');
      const evaluated = await client.evaluate('$a + $b');
      await client.stepOver();
      const stepped = await waitFor('paused');

      // No breakpoint remains, so a paused state after this can only come from
      // the pause request. The client raises the mailbox flag the running
      // hook polls; the stop reason is asserted below.
      await client.setBreakpoints(file, []);
      await client.continue();
      await client.pause();
      const pausedByRequest = await waitFor('paused');
      await client.continue();
      const terminated = await waitFor('terminated');
      await client.disconnect();

      const record = window as unknown as {
        __workerUrls?: string[];
        __dapEvents?: { event: string; body?: { reason?: string } }[];
      };
      return {
        paused,
        evaluated,
        stepped,
        pausedByRequest,
        stoppedReasons: (record.__dapEvents ?? [])
          .filter((entry) => entry.event === 'stopped')
          .map((entry) => entry.body?.reason ?? ''),
        terminated,
        console: history.flatMap((state) => state.console).join('\n'),
        workerUrls: [...(record.__workerUrls ?? [])],
      };
    },
    { source: SOURCE, file: FILE, breakpointLine: BREAKPOINT_LINE },
  );

  expect(report.paused.frames.length, JSON.stringify(report.paused)).toBeGreaterThan(0);
  expect(report.paused.frames[0].line).toBe(BREAKPOINT_LINE);
  expect(report.paused.frames[0].file).toBe(FILE);
  expect(report.paused.frames[0].name).toContain('twoSum');

  const argument = report.paused.variables.find((variable) => variable.name === 'a');
  expect(argument?.value).toBe('5');
  expect(report.paused.variables.find((variable) => variable.name === 'b')?.value).toBe('7');

  expect(report.evaluated).toBe('12');
  expect(report.stepped.frames[0]?.line, JSON.stringify(report.stepped)).toBe(STEP_LINE);

  expect(report.stoppedReasons).toContain('pause');
  expect(report.pausedByRequest.frames[0]?.line).toBeGreaterThanOrEqual(STEP_LINE);

  expect(report.terminated.status).toBe('terminated');
  expect(report.console).toContain('result=12');

  // The whole session ran in one wasm worker and no guest asset was fetched.
  expect(vmRequests).toEqual([]);
  expect(report.workerUrls).toHaveLength(1);
  expect(report.workerUrls[0]).toContain('dap/worker/entry');
});
