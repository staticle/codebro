import { readFileSync } from 'node:fs';
import { test, expect, openHarness } from './fixtures';

/**
 * The Scala wasm DAP backend, end to end and with no unkernel guest.
 *
 * The Scala toolchain cannot emit JVM classfiles in-page yet, so this backend
 * debugs a prebuilt TeaVM-WASI Scala module through the same wasm LLDB + WAMR
 * debug runtime the C/C++ backend uses. The test drives the raw DAP worker
 * protocol: normal requests over postMessage, requests while stopped through
 * the SharedArrayBuffer mailbox, exactly as WorkerDebugClient does. Because
 * the shared backend registry has no `scala` entry yet, the worker is the
 * backend's test-only entry, which injects it into the shared shell.
 *
 * `SOURCE` is the exact program compiled into the `Main.wasm` fixture, so the
 * breakpoint line below always exists in the module's line table.
 */

const FILE = '/work/Main.scala';

const SOURCE = readFileSync(
  new URL('../src/engine/dap/backends/scala/fixtures/Main.scala', import.meta.url),
  'utf8',
);

/** `val want = target - nums(i)` - the first statement inside the loop. */
const BREAKPOINT_LINE = SOURCE.split('\n').findIndex((line) => line.includes('val want')) + 1;

interface DapMessage {
  seq?: number;
  type: 'response' | 'event';
  event?: string;
  command?: string;
  request_seq?: number;
  success?: boolean;
  message?: string;
  body?: Record<string, unknown>;
}

interface Frame {
  id: number;
  name: string;
  line: number;
  path?: string;
}

interface Variable {
  name: string;
  value: string;
  type?: string;
}

interface SessionReport {
  stopped: Record<string, unknown> | null;
  breakpoints: { verified: boolean; line?: number; message?: string }[];
  threads: { id: number; name: string }[];
  frames: Frame[];
  scopes: { name: string; variablesReference: number }[];
  variables: Variable[];
  stepped: Record<string, unknown> | null;
  steppedFrames: Frame[];
  recursed: Record<string, unknown> | null;
  recursedFrames: Frame[];
  recursedVariables: Variable[];
  terminated: boolean;
  output: string;
}

test('debugs Scala in a wasm worker without booting the guest', async ({ workerPage: page }) => {
  test.setTimeout(15 * 60_000);
  await openHarness(page);

  const vmRequests: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith('/vm/')) vmRequests.push(request.url());
  });

  // Warm the dev server's module graph for the worker entry before the
  // session starts: a first-time optimize triggers a full page reload.
  await page.evaluate(async () => {
    for (const path of [
      '/src/engine/dap/worker/control.ts',
      '/src/engine/dap/worker/shell.ts',
      '/src/engine/dap/backends/scala/backend.ts',
    ]) {
      await import(/* @vite-ignore */ path);
    }
  });

  const report = await page.evaluate(
    async ({ file, source, breakpointLine }): Promise<SessionReport> => {
      const controlModule = '/src/engine/dap/worker/control.ts';
      const { createMailbox, MailboxWriter } = (await import(/* @vite-ignore */ controlModule)) as {
        createMailbox(): { control: SharedArrayBuffer; data: SharedArrayBuffer };
        MailboxWriter: new (
          control: Int32Array,
          data: Uint8Array,
        ) => { readonly stopped: boolean; write(request: unknown): void };
      };

      const worker = new Worker('/src/engine/dap/backends/scala/test-entry.ts', {
        type: 'module',
      });
      const { control, data } = createMailbox();
      const mailbox = new MailboxWriter(new Int32Array(control), new Uint8Array(data));

      const frameList = (body: Record<string, unknown> | undefined): Frame[] => {
        const frames = (body as {
          stackFrames?: { id: number; name: string; line: number; source?: { path?: string } }[];
        })?.stackFrames ?? [];
        return frames.map((frame) => ({
          id: frame.id,
          name: frame.name,
          line: frame.line,
          path: frame.source?.path,
        }));
      };

      const events: DapMessage[] = [];
      const logs: string[] = [];
      const output: string[] = [];
      const waiting = new Map<number, (response: DapMessage) => void>();

      worker.onmessage = (event: MessageEvent) => {
        const message = event.data as { type: string; message?: DapMessage; line?: string };
        if (message.type === 'log') {
          logs.push(message.line ?? '');
          return;
        }
        if (message.type !== 'dap' || !message.message) return;
        const dap = message.message;
        if (dap.type === 'response') {
          const resolve = waiting.get(dap.request_seq ?? -1);
          waiting.delete(dap.request_seq ?? -1);
          resolve?.(dap);
          return;
        }
        if (dap.event === 'output') {
          output.push(String((dap.body as { output?: string })?.output ?? ''));
        }
        events.push(dap);
      };

      worker.postMessage({ type: 'init', language: 'scala', control, data });

      let seq = 0;
      const send = (command: string, args?: Record<string, unknown>): Promise<DapMessage> => {
        const request = { seq: ++seq, type: 'request', command, arguments: args };
        const response = new Promise<DapMessage>((resolve) => waiting.set(request.seq, resolve));
        // While the runtime is stopped the worker's event loop is blocked
        // inside the wasm call: only the mailbox reaches the stop hook.
        if (mailbox.stopped) mailbox.write(request);
        else worker.postMessage({ type: 'dap', message: request });
        return response;
      };

      const waitForEvent = async (name: string, timeoutMs = 420_000): Promise<DapMessage> => {
        const deadline = Date.now() + timeoutMs;
        for (;;) {
          const found = events.find((event) => event.event === name);
          if (found) {
            events.splice(events.indexOf(found), 1);
            return found;
          }
          if (Date.now() > deadline) {
            throw new Error(`Timed out waiting for '${name}'. Logs: ${logs.join('\n')}`);
          }
          await new Promise((resolve) => setTimeout(resolve, 25));
        }
      };

      await send('initialize', { clientID: 'scala-e2e', adapterID: 'scala' });
      await send('launch', {
        language: 'scala',
        file,
        program: file,
        source: file,
        code: source,
        stopOnEntry: false,
      });
      const breakpoints = await send('setBreakpoints', {
        source: { path: file },
        breakpoints: [{ line: breakpointLine }],
      });
      await send('configurationDone');

      const stopped = await waitForEvent('stopped');
      const threads = await send('threads');
      const threadId = (threads.body as { threads: { id: number }[] }).threads[0].id;
      const stack = await send('stackTrace', { threadId });
      const frames = frameList(stack.body);

      let scopes: { name: string; variablesReference: number }[] = [];
      let variables: Variable[] = [];
      if (frames.length > 0) {
        const scopesResponse = await send('scopes', { frameId: frames[0].id });
        scopes = (scopesResponse.body as { scopes: { name: string; variablesReference: number }[] })
          .scopes;
        for (const scope of scopes) {
          const variablesResponse = await send('variables', {
            variablesReference: scope.variablesReference,
          });
          variables.push(
            ...((variablesResponse.body as { variables: Variable[] }).variables ?? []),
          );
        }
      }

      await send('next');
      const stepped = await waitForEvent('stopped');
      const steppedStack = await send('stackTrace', { threadId });
      const steppedFrames = frameList(steppedStack.body);

      // Continue into the recursive call: the same breakpoint stops again with
      // the argument advanced, which proves the local really tracks the frame.
      await send('continue');
      const recursed = await waitForEvent('stopped');
      const recursedStack = await send('stackTrace', { threadId });
      const recursedFrames = frameList(recursedStack.body);
      let recursedVariables: Variable[] = [];
      if (recursedFrames.length > 0) {
        const recursedScopes = (await send('scopes', {
          frameId: recursedFrames[0].id,
        })) as unknown as {
          body: { scopes: { name: string; variablesReference: number }[] };
        };
        for (const scope of recursedScopes.body.scopes) {
          if (scope.name !== 'Locals') continue;
          const recursedResponse = (await send('variables', {
            variablesReference: scope.variablesReference,
          })) as unknown as { body: { variables: Variable[] } };
          recursedVariables = recursedResponse.body.variables;
        }
      }

      await send('setBreakpoints', { source: { path: file }, breakpoints: [] });
      await send('continue');
      const terminated = await waitForEvent('terminated');
      await send('disconnect');

      return {
        stopped: (stopped.body as Record<string, unknown>) ?? null,
        breakpoints: (
          (breakpoints.body as { breakpoints?: { verified: boolean; line?: number; message?: string }[] })
            ?.breakpoints ?? []
        ).map((breakpoint) => ({
          verified: breakpoint.verified,
          line: breakpoint.line,
          message: breakpoint.message,
        })),
        threads: (threads.body as { threads: { id: number; name: string }[] }).threads,
        frames,
        scopes,
        variables,
        stepped: (stepped.body as Record<string, unknown>) ?? null,
        steppedFrames,
        recursed: (recursed.body as Record<string, unknown>) ?? null,
        recursedFrames,
        recursedVariables,
        terminated: terminated.event === 'terminated',
        output: output.join(''),
      };
    },
    { file: FILE, source: SOURCE, breakpointLine: BREAKPOINT_LINE },
  );

  const description = JSON.stringify(report);
  // It stopped at the requested source line, in a real Scala frame.
  expect(report.stopped?.reason, description).toBe('breakpoint');
  expect(report.frames.length, description).toBeGreaterThan(0);
  expect(report.frames[0].name, description).toBe('search');
  expect(report.frames[0].line, description).toBe(BREAKPOINT_LINE);
  expect(report.frames[0].path, description).toBe(FILE);
  // The stopped frame has scopes and at least one readable local.
  expect(report.scopes.length, description).toBeGreaterThan(0);
  const local = (name: string): Variable | undefined =>
    report.variables.find((variable) => variable.name === name);
  // TeaVM's DWARF keeps `index` in a real wasm local; `seen` is a live heap
  // pointer. (Not every Scala parameter gets a usable location - see README.)
  expect(local('index')?.value, description).toContain('0');
  expect(local('seen')?.value, description).not.toContain('0x00000000');
  // A step over resumed and stopped again, on the next line of search.
  expect(report.stepped?.reason, description).toBe('step');
  expect(report.steppedFrames.length, description).toBeGreaterThan(0);
  expect(report.steppedFrames[0].name, description).toBe('search');
  expect(report.steppedFrames[0].line, description).toBe(BREAKPOINT_LINE + 1);
  // The recursive call stopped again with the argument advanced.
  expect(report.recursed?.reason, description).toBe('breakpoint');
  expect(report.recursedFrames[0].name, description).toBe('search');
  const recursedIndex = report.recursedVariables.find((variable) => variable.name === 'index');
  expect(recursedIndex?.value, description).toBe('1');
  // Continue ran the program to termination, keeping its stdout.
  expect(report.terminated, description).toBe(true);
  expect(report.output, description).toContain('0,1');
  // No unkernel guest was involved: no boot stages and no /vm/ asset request.
  const guest = await page.evaluate(() => ({
    timeline: window.e2e.timeline(),
    vmResources: performance
      .getEntriesByType('resource')
      .map((resource) => resource.name)
      .filter((name) => new URL(name).pathname.startsWith('/vm/')),
  }));
  expect(guest.timeline).toEqual([]);
  expect(guest.vmResources).toEqual([]);
  expect(vmRequests).toHaveLength(0);
});
