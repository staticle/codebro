import { existsSync } from 'node:fs';
import { test, expect } from '@playwright/test';

/**
 * The BEAM (AtomVM) wasm DAP backend, end to end and with no unkernel guest.
 *
 * The adapter, the instrumented AtomVM build and the Elixir bundle run in one
 * debug worker. The test starts the test-only adapter entry
 * (`backends/elixir/test-worker.ts`) as a plain Worker and speaks DAP to it:
 * requests are postMessage traffic, except while the runtime is stopped - then
 * the shell serves requests from the shared-memory mailbox, exactly like the
 * dock's WorkerDebugClient. It asserts a breakpoint hit on a source line, a
 * frame with a local, one step, continue to termination, and that no guest
 * asset (/vm/...) was requested.
 *
 * The instrumented AtomVM build is not part of `npm run fetch:wasm` (it is a
 * local rebuild, see src/engine/dap/backends/elixir/README.md), so the tests
 * skip when it is absent.
 */

const DEBUG_RUNTIME = 'public/wasm/beam/runtime/wasm-debug/AtomVM.mjs';

test.skip(
  !existsSync(DEBUG_RUNTIME),
  `the instrumented AtomVM build is missing (see src/engine/dap/backends/elixir/README.md)`,
);

interface DapMessage {
  seq: number;
  type: string;
  command?: string;
  request_seq?: number;
  event?: string;
  success?: boolean;
  message?: string;
  body?: {
    reason?: string;
    stackFrames?: { id: number; name: string; line: number; source?: { path?: string } }[];
    scopes?: { name: string; variablesReference: number }[];
    variables?: { name: string; value: string }[];
  };
}

interface SessionOptions {
  language: 'elixir' | 'erlang';
  file: string;
  source: string;
  breakpointLine: number;
  stepLine: number;
  /** Send the breakpoint before `launch`, like the dock's pre-connect flow. */
  breakpointsBeforeLaunch?: boolean;
  /** Problem metadata, when the session comes from a problem workspace. */
  problem?: unknown;
}

interface SessionReport {
  stoppedReason: string | undefined;
  firstFrames: { id: number; name: string; line: number; path?: string }[];
  scopeNames: string[];
  variables: { name: string; value: string }[];
  steppedFrames: { id: number; name: string; line: number; path?: string }[];
  logs: string[];
}

/** Runs one full DAP session against the BEAM test adapter in the page. */
async function runSession(
  page: import('@playwright/test').Page,
  options: SessionOptions,
): Promise<SessionReport> {
  // The harness page is only used as an origin for module imports; its entry
  // script is emptied out so the page starts no extra workers. This test
  // never boots a guest.
  await page.route('**/e2e/harness/main.ts', (route) =>
    route.fulfill({ body: '', contentType: 'text/javascript' }),
  );

  // Every Worker the page creates is recorded; the debug adapter must be the
  // only one, since an unkernel guest would show up as another.
  await page.addInitScript(() => {
    // The dev server's HMR socket would reload this page when another agent
    // edits the shared tree mid-session; this test does not need hot updates.
    const OriginalWebSocket = window.WebSocket;
    class NonRealtimeWebSocket extends OriginalWebSocket {
      constructor(url: string | URL, protocols?: string | string[]) {
        const parsed = new URL(String(url), window.location.href);
        const isViteHmr = parsed.pathname === '/' && parsed.port === window.location.port;
        super(isViteHmr ? 'ws://127.0.0.1:1/' : url, protocols);
      }
    }
    window.WebSocket = NonRealtimeWebSocket as typeof WebSocket;

    const OriginalWorker = window.Worker;
    const record = window as unknown as { __workerUrls?: string[] };
    record.__workerUrls = [];
    window.Worker = new Proxy(OriginalWorker, {
      construct(target, args) {
        record.__workerUrls?.push(String(args[0]));
        return Reflect.construct(target, args);
      },
    }) as typeof Worker;
  });

  const requestedUrls: string[] = [];
  page.on('request', (request) => requestedUrls.push(request.url()));

  await page.goto('/e2e/harness/index.html');

  const report = await page.evaluate(
    async ({
      language,
      source,
      file,
      breakpointLine,
      problem,
      breakpointsBeforeLaunch,
    }): Promise<SessionReport> => {
      const controlModulePath = '/src/engine/dap/worker/control.ts';
      const { createMailbox, MailboxWriter } = (await import(controlModulePath)) as {
        createMailbox(): { control: SharedArrayBuffer; data: SharedArrayBuffer };
        MailboxWriter: new (control: Int32Array, data: Uint8Array) => {
          readonly stopped: boolean;
          write(request: unknown): void;
        };
      };

      const mailboxParts = createMailbox();
      const mailbox = new MailboxWriter(
        new Int32Array(mailboxParts.control),
        new Uint8Array(mailboxParts.data),
      );
      const worker = new Worker('/src/engine/dap/backends/elixir/test-worker.ts', {
        type: 'module',
      });
      worker.postMessage({
        type: 'init',
        language,
        control: mailboxParts.control,
        data: mailboxParts.data,
      });

      const pending = new Map<number, (message: DapMessage) => void>();
      const events: DapMessage[] = [];
      const eventWaiters: { event: string; resolve: (message: DapMessage) => void }[] = [];
      const logs: string[] = [];

      worker.onmessage = (event: MessageEvent) => {
        const data = event.data as
          | { type: 'log'; line: string }
          | { type: 'dap'; message: DapMessage };
        if (data.type === 'log') {
          logs.push(data.line);
          return;
        }
        const message = data.message;
        if (message.type === 'response') {
          const done = pending.get(message.request_seq ?? 0);
          if (done) {
            pending.delete(message.request_seq ?? 0);
            done(message);
          }
          return;
        }
        if (message.type === 'event') {
          const waiter = eventWaiters.find((candidate) => candidate.event === message.event);
          if (waiter) {
            eventWaiters.splice(eventWaiters.indexOf(waiter), 1);
            waiter.resolve(message);
          } else {
            events.push(message);
          }
        }
      };

      let seq = 0;
      const send = (command: string, args?: unknown): Promise<DapMessage> =>
        new Promise((resolve, reject) => {
          const request = {
            seq: ++seq,
            type: 'request',
            command,
            ...(args === undefined ? {} : { arguments: args }),
          };
          pending.set(request.seq, (message) =>
            message.success === false
              ? reject(new Error(`${command} failed: ${message.message ?? 'unknown error'}`))
              : resolve(message),
          );
          // While stopped the worker's event loop is blocked inside the
          // runtime, so the request goes through the mailbox instead.
          if (mailbox.stopped) mailbox.write(request);
          else worker.postMessage({ type: 'dap', message: request });
        });

      const waitEvent = (name: string, timeoutMs = 180_000): Promise<DapMessage> => {
        const seen = events.find((event) => event.event === name);
        if (seen) {
          events.splice(events.indexOf(seen), 1);
          return Promise.resolve(seen);
        }
        return new Promise((resolve, reject) => {
          const timer = setTimeout(
            () => reject(new Error(`Timed out waiting for the '${name}' event`)),
            timeoutMs,
          );
          eventWaiters.push({
            event: name,
            resolve: (message) => {
              clearTimeout(timer);
              resolve(message);
            },
          });
        });
      };

      await send('initialize', {
        clientID: 'e2e',
        adapterID: 'beam',
        linesStartAt1: true,
        columnsStartAt1: true,
        pathFormat: 'path',
      });
      await waitEvent('initialized');
      const setLineBreakpoint = () =>
        send('setBreakpoints', {
          source: { path: file },
          breakpoints: [{ line: breakpointLine }],
        });
      // The dock sets breakpoints before connecting, so the adapter must keep
      // them across the launch that boots the runtime; the default order here
      // covers the other path (breakpoints after the session is up).
      if (breakpointsBeforeLaunch) await setLineBreakpoint();
      await send('launch', {
        language,
        file,
        code: source,
        stopOnEntry: false,
        ...(problem ? { problem } : {}),
      });
      if (!breakpointsBeforeLaunch) await setLineBreakpoint();
      // A line past the end of the document can never be hit: the adapter
      // rejects it with a reason instead of reporting it armed.
      const rejected = await send('setBreakpoints', {
        source: { path: file },
        breakpoints: [{ line: source.split('\n').length + 50 }],
      });
      const verdict = (
        rejected.body as { breakpoints?: { verified: boolean; message?: string }[] } | undefined
      )?.breakpoints?.[0];
      if (verdict?.verified !== false || !/outside the program/.test(verdict?.message ?? '')) {
        throw new Error(`out-of-range breakpoint was not rejected: ${JSON.stringify(verdict)}`);
      }
      await setLineBreakpoint();
      const firstStop = waitEvent('stopped');
      await send('configurationDone');
      const stopped = await firstStop;

      const stack = await send('stackTrace', { threadId: 1 });
      const scopes = await send('scopes', { frameId: 1 });
      const scope = scopes.body?.scopes?.[0];
      const variables = scope
        ? await send('variables', { variablesReference: scope.variablesReference })
        : { body: { variables: [] } };

      await send('next');
      await waitEvent('stopped');
      const stepped = await send('stackTrace', { threadId: 1 });

      await send('setBreakpoints', { source: { path: file }, breakpoints: [] });
      const terminatedEvent = waitEvent('terminated');
      await send('continue');
      await terminatedEvent;

      const frames = (message: DapMessage): SessionReport['firstFrames'] =>
        (message.body?.stackFrames ?? []).map((frame) => ({
          id: frame.id,
          name: frame.name,
          line: frame.line,
          path: frame.source?.path,
        }));

      return {
        stoppedReason: stopped.body?.reason,
        firstFrames: frames(stack),
        scopeNames: (scopes.body?.scopes ?? []).map((entry) => entry.name),
        variables: (variables.body?.variables ?? []).map((variable) => ({
          name: variable.name,
          value: variable.value,
        })),
        steppedFrames: frames(stepped),
        logs,
      };
    },
    {
      language: options.language,
      source: options.source,
      file: options.file,
      breakpointLine: options.breakpointLine,
      problem: options.problem,
      breakpointsBeforeLaunch: options.breakpointsBeforeLaunch ?? false,
    },
  );

  expect(report.stoppedReason, JSON.stringify(report)).toBe('breakpoint');
  expect(report.firstFrames.length).toBeGreaterThan(0);
  expect(report.firstFrames[0].line).toBe(options.breakpointLine);
  expect(report.firstFrames[0].path).toBe(options.file);
  expect(report.scopeNames).toContain('Locals');
  expect(report.variables.length, JSON.stringify(report)).toBeGreaterThan(0);
  expect(report.steppedFrames[0]?.line).toBe(options.stepLine);

  // No guest: no /vm/ asset is fetched and the debug adapter is the only Worker.
  expect(requestedUrls.filter((url) => /\/vm\//.test(url))).toEqual([]);
  const workerUrls = await page.evaluate(
    () => (window as unknown as { __workerUrls?: string[] }).__workerUrls ?? [],
  );
  expect(workerUrls).toHaveLength(1);
  expect(workerUrls[0]).toContain('backends/elixir/test-worker');
  return report;
}

/** Plain-script sessions, run in both breakpoint orderings below. */
const SESSIONS: SessionOptions[] = [
  {
    language: 'elixir',
    file: '/work/solution.ex',
    source: `defmodule Solution do
  def helper(value), do: value * 3

  def compute(a) do
    b = a + 1
    c = helper(b)
    c + 10
  end
end

Solution.compute(4)
`,
    breakpointLine: 5, // b = a + 1
    stepLine: 6, // c = helper(b)
  },
  {
    language: 'erlang',
    file: '/work/solution.erl',
    source: `-module(solution).
-export([compute/1, main/0]).

compute(A) ->
    B = A + 1,
    C = B * 2,
    C + 10.

main() ->
    compute(4).
`,
    breakpointLine: 5, // B = A + 1,
    stepLine: 6, // C = B * 2,
  },
];

for (const session of SESSIONS) {
  test(`debugs ${session.language} on AtomVM in a wasm worker without an unkernel guest`, async ({
    page,
  }) => {
    test.setTimeout(10 * 60_000);
    await runSession(page, session);
  });

  // Regression: the dock sets breakpoints before it connects. The adapter
  // must keep them across the launch that boots AtomVM instead of dropping
  // requests that arrive before the runtime exists.
  test(`debugs ${session.language} with a breakpoint set before launch`, async ({ page }) => {
    test.setTimeout(10 * 60_000);
    await runSession(page, { ...session, breakpointsBeforeLaunch: true });
  });
}

test('debugs an Elixir problem entry point on AtomVM', async ({ page }) => {
  test.setTimeout(10 * 60_000);
  await runSession(page, {
    language: 'elixir',
    file: '/work/solution.ex',
    source: `defmodule Solution do
  def compute(a) do
    b = a + 1
    c = b * 2
    c + 10
  end
end
`,
    problem: {
      id: 1,
      slug: 'demo',
      title: 'Demo',
      difficulty: 'easy',
      description: '',
      examples: [],
      functionName: 'compute',
      params: [{ name: 'a', type: 'int' }],
      testCases: [{ id: '1', args: { a: '4' }, expected: '20' }],
    },
    breakpointLine: 3, // b = a + 1
    stepLine: 4, // c = b * 2
  });
});

/**
 * Regression for the dock's real client path with a problem workspace.
 *
 * `WorkerDebugClient` used to send the backend only a summary of the problem
 * (no test cases, params as bare names), while the launch arguments are typed
 * as a full `Problem`. BEAM's launch reads the test cases to discover the
 * entry point's arity and the first case's arguments, so it crashed with
 * "Cannot read properties of undefined (reading 'map')" and the session ended
 * without ever hitting the line breakpoint.
 */
test('debugs Elixir from a problem workspace with a pre-connect breakpoint', async ({ page }) => {
  test.setTimeout(10 * 60_000);
  await page.route('**/e2e/harness/main.ts', (route) =>
    route.fulfill({ body: '', contentType: 'text/javascript' }),
  );
  await page.goto('/e2e/harness/index.html');
  const report = await page.evaluate(
    async (options): Promise<{ status: string; line?: number; error?: string }> => {
      interface State {
        status: string;
        frames: { line: number; name: string }[];
        error?: string;
      }
      const modulePath = '/src/engine/dap/index.ts';
      const module = (await import(modulePath)) as {
        createDebugClient(config: Record<string, unknown>): Promise<{
          subscribe(listener: (state: State) => void): () => void;
          setBreakpoints(
            file: string,
            breakpoints: { file: string; line: number }[],
          ): Promise<void>;
          connect(): Promise<void>;
          disconnect(): Promise<void>;
        }>;
      };
      const client = await module.createDebugClient({
        baseUrl: '',
        language: 'elixir',
        getSource: () => options.source,
        file: options.file,
        problem: options.problem,
      });
      const history: State[] = [];
      client.subscribe((state) => history.push(state));
      try {
        // The dock's order: the gutter breakpoint is set before Connect.
        await client.setBreakpoints(options.file, [{ file: options.file, line: options.breakpoint }]);
        await client.connect();
        const deadline = performance.now() + 180_000;
        for (;;) {
          const paused = history.find((state) => state.status === 'paused');
          if (paused) return { status: 'paused', line: paused.frames[0]?.line };
          const failed = history.find((state) => state.status === 'error');
          if (failed) return { status: 'error', error: failed.error };
          if (performance.now() > deadline) {
            return { status: 'timeout', error: history[history.length - 1]?.error };
          }
          await new Promise((resolve) => setTimeout(resolve, 25));
        }
      } finally {
        await client.disconnect().catch(() => undefined);
      }
    },
    {
      file: '/work/demo.ex',
      source: `defmodule Solution do
  def compute(a) do
    b = a + 1
    c = b * 2
    c + 10
  end
end
`,
      breakpoint: 3,
      problem: {
        id: 1,
        slug: 'demo',
        title: 'Demo',
        difficulty: 'easy',
        description: '',
        examples: [],
        functionName: 'compute',
        params: [{ name: 'a', type: 'int' }],
        testCases: [{ id: '1', args: { a: '4' }, expected: '20' }],
      },
    },
  );
  expect(report.status, JSON.stringify(report)).toBe('paused');
  expect(report.line, JSON.stringify(report)).toBe(3);
});
