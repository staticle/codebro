import { existsSync } from 'node:fs';
import { test, expect } from '@playwright/test';

/**
 * The Java wasm DAP backend, end to end and with no unkernel guest.
 *
 * The user's Java source is compiled in the debug worker by the wasm-hosted
 * Java compiler (the patched `teavm-javac` fork), the instrumented module runs
 * in the same worker, and the adapter serves DAP from the hook that stops it.
 * The test drives the raw DAP worker protocol: normal requests over
 * postMessage, requests while stopped through the SharedArrayBuffer mailbox,
 * exactly as WorkerDebugClient does.
 *
 * The worker entry defaults to the shared adapter entry, which routes `java`
 * to this backend through the registry. `CODEBRO_JAVA_DAP_ENTRY` overrides it
 * with the backend's test-only entry while the shared registry entry is not
 * merged yet.
 */

const FILE = '/work/Main.java';
const ENTRY = process.env.CODEBRO_JAVA_DAP_ENTRY ?? '/src/engine/dap/worker/entry.ts';

const SOURCE = `public class Main {
    public static void main(String[] args) {
        int a = args.length + 2;
        int b = a + 3;
        int sum = a + b;
        // The generated driver's helpers use these classlib members, so a
        // compiler that cannot resolve them fails every problem workspace.
        Throwable thrown = new RuntimeException("boom");
        java.util.Map<String, Integer> counts = new java.util.LinkedHashMap<>();
        counts.put("a", 1);
        for (java.util.Map.Entry<String, Integer> entry : counts.entrySet()) {
            System.out.println(thrown.getClass().getName() + entry.getKey() + thrown.getMessage());
        }
        System.out.println("sum=" + sum);
        int helperResult = helper(a);
        System.out.println("helper=" + helperResult);
        int again = helper(b);
        System.out.println("again=" + again);
        System.out.println("done");
    }

    static int helper(int x) {
        int y = x * 10;
        return y;
    }
}
`;

const lineOf = (needle: string): number => SOURCE.split('\n').findIndex((line) => line.includes(needle)) + 1;

const CALL_HELPER = lineOf('int helperResult = helper(a);');
const PRINT_HELPER = lineOf('System.out.println("helper="');
const AGAIN_CALL = lineOf('int again = helper(b);');
const HELPER_ASSIGN = lineOf('int y = x * 10;');

interface Frame {
  id: number;
  name: string;
  line: number;
  path?: string;
}

interface SessionReport {
  breakpoints: { verified: boolean; line?: number; message?: string }[];
  stops: { reason?: string }[];
  frames: Frame[];
  scopes: { name: string; variablesReference: number }[];
  variables: { name: string; value: string; type?: string }[];
  evaluate: { success?: boolean; result?: string; message?: string }[];
  steppedIn: Frame[];
  steppedInVariables: { name: string; value: string }[];
  steppedOut: Frame[];
  steppedOver: Frame[];
  helperFrames: Frame[];
  helperVariables: { name: string; value: string }[];
  terminated: boolean;
  output: string;
}

/** Runs one full DAP session in the page and reports what the adapter answered. */
async function runSession(
  page: import('@playwright/test').Page,
  entry: string,
): Promise<SessionReport> {
  return page.evaluate(
    async ({ file, source, entry, callHelper, helperAssign }): Promise<SessionReport> => {
      interface Message {
        type: 'response' | 'event';
        event?: string;
        command?: string;
        request_seq?: number;
        success?: boolean;
        message?: string;
        body?: Record<string, unknown>;
      }
      const controlModule = '/src/engine/dap/worker/control.ts';
      const { createMailbox, MailboxWriter } = (await import(/* @vite-ignore */ controlModule)) as {
        createMailbox(): { control: SharedArrayBuffer; data: SharedArrayBuffer };
        MailboxWriter: new (
          control: Int32Array,
          data: Uint8Array,
        ) => { readonly stopped: boolean; write(request: unknown): void };
      };

      const worker = new Worker(entry, { type: 'module' });
      const { control, data } = createMailbox();
      const mailbox = new MailboxWriter(new Int32Array(control), new Uint8Array(data));

      const events: Message[] = [];
      const logs: string[] = [];
      const output: string[] = [];
      const waiting = new Map<number, (response: Message) => void>();

      worker.onmessage = (event: MessageEvent) => {
        const message = event.data as { type: string; message?: Message; line?: string };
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

      worker.postMessage({ type: 'init', language: 'java', control, data });

      let seq = 0;
      const send = (command: string, args?: Record<string, unknown>): Promise<Message> => {
        const request = { seq: ++seq, type: 'request', command, arguments: args };
        const response = new Promise<Message>((resolve) => waiting.set(request.seq, resolve));
        // While the runtime is stopped the worker's event loop is blocked
        // inside the wasm call: only the mailbox reaches the stop hook.
        if (mailbox.stopped) mailbox.write(request);
        else worker.postMessage({ type: 'dap', message: request });
        return response;
      };

      const waitForEvent = async (name: string, timeoutMs = 180_000): Promise<Message> => {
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

      const framesOf = async (): Promise<Frame[]> => {
        const stack = await send('stackTrace', { threadId: 1 });
        return (
          (stack.body as { stackFrames?: { id: number; name: string; line: number; source?: { path?: string } }[] })
            ?.stackFrames ?? []
        ).map((frame) => ({
          id: frame.id,
          name: frame.name,
          line: frame.line,
          path: frame.source?.path,
        }));
      };

      const variablesOf = async (): Promise<{ name: string; value: string; type?: string }[]> => {
        const top = (await framesOf())[0];
        const scopesResponse = await send('scopes', { frameId: top?.id ?? 0 });
        scopes.push(
          ...(((scopesResponse.body as { scopes?: { name: string; variablesReference: number }[] })?.scopes) ?? []),
        );
        const reference = scopes[scopes.length - 1]?.variablesReference ?? 0;
        const variablesResponse = await send('variables', { variablesReference: reference });
        return (
          (variablesResponse.body as { variables?: { name: string; value: string; type?: string }[] })?.variables ??
          []
        ).map((variable) => ({ name: variable.name, value: variable.value, type: variable.type }));
      };

      const evaluate = async (expression: string): Promise<{ success?: boolean; result?: string; message?: string }> => {
        const response = await send('evaluate', { expression, frameId: 1, context: 'repl' });
        return {
          success: response.success,
          result: (response.body as { result?: string })?.result,
          message: response.message,
        };
      };

      const scopes: { name: string; variablesReference: number }[] = [];
      const stops: { reason?: string }[] = [];

      await send('initialize', { clientID: 'java-e2e', adapterID: 'java' });
      await send('launch', {
        language: 'java',
        file,
        program: file,
        source: file,
        code: source,
        stopOnEntry: false,
      });
      const breakpointsResponse = await send('setBreakpoints', {
        source: { path: file },
        breakpoints: [{ line: callHelper }],
      });
      await send('configurationDone');

      const firstStop = await waitForEvent('stopped');
      stops.push({ reason: (firstStop.body as { reason?: string })?.reason });
      const frames = await framesOf();
      const variables = await variablesOf();
      const evaluateResults = [await evaluate('sum'), await evaluate('a + 1')];

      await send('stepIn');
      const inStop = await waitForEvent('stopped');
      stops.push({ reason: (inStop.body as { reason?: string })?.reason });
      const steppedIn = await framesOf();
      const steppedInVariables = (await variablesOf()).map((variable) => ({
        name: variable.name,
        value: variable.value,
      }));

      await send('stepOut');
      const outStop = await waitForEvent('stopped');
      stops.push({ reason: (outStop.body as { reason?: string })?.reason });
      const steppedOut = await framesOf();

      await send('next');
      const overStop = await waitForEvent('stopped');
      stops.push({ reason: (overStop.body as { reason?: string })?.reason });
      const steppedOver = await framesOf();

      // A breakpoint set while stopped is served through the mailbox, and the
      // program is called again to reach it.
      await send('setBreakpoints', { source: { path: file }, breakpoints: [{ line: helperAssign }] });
      await send('continue');
      const helperStop = await waitForEvent('stopped');
      stops.push({ reason: (helperStop.body as { reason?: string })?.reason });
      const helperFrames = await framesOf();
      const helperVariables = (await variablesOf()).map((variable) => ({
        name: variable.name,
        value: variable.value,
      }));

      await send('setBreakpoints', { source: { path: file }, breakpoints: [] });
      await send('continue');
      const terminatedEvent = await waitForEvent('terminated');
      await send('disconnect');

      return {
        breakpoints: (
          (breakpointsResponse.body as { breakpoints?: { verified: boolean; line?: number; message?: string }[] })
            ?.breakpoints ?? []
        ).map((breakpoint) => ({
          verified: breakpoint.verified,
          line: breakpoint.line,
          message: breakpoint.message,
        })),
        stops,
        frames,
        scopes,
        variables,
        evaluate: evaluateResults,
        steppedIn,
        steppedInVariables,
        steppedOut,
        steppedOver,
        helperFrames,
        helperVariables,
        terminated: terminatedEvent.event === 'terminated',
        output: output.join(''),
      };
    },
    {
      file: FILE,
      source: SOURCE,
      entry,
      callHelper: CALL_HELPER,
      helperAssign: HELPER_ASSIGN,
    },
  );
}

test('debugs Java compiled in a wasm worker, without an unkernel guest', async ({ page }) => {
  test.setTimeout(10 * 60_000);
  test.skip(
    !existsSync('public/wasm/java/debug/teavm-javac.js'),
    'public/wasm/java/debug is missing; run scripts/build-java-debug-compiler.sh',
  );

  const vmRequests: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith('/vm/')) vmRequests.push(request.url());
  });
  page.on('console', (message) => console.log(`[page:${message.type()}] ${message.text()}`));
  page.on('pageerror', (error) => console.log(`[pageerror] ${error.message}`));

  await page.goto('/e2e/harness/index.html');
  await page.waitForFunction(() => Boolean((window as unknown as { e2e?: unknown }).e2e));
  // Warm the dev server's module graph for the worker entry before the
  // session starts: a first-time optimize triggers a full page reload.
  await page.evaluate(
    async (entry) => {
      const modules = [
        '/src/engine/dap/worker/control.ts',
        '/src/engine/dap/worker/shell.ts',
        '/src/engine/dap/backends/java/backend.ts',
        entry,
      ];
      for (const module of modules) await import(/* @vite-ignore */ module);
    },
    ENTRY,
  );
  await page.waitForTimeout(5000);

  const report = await runSession(page, ENTRY);
  const description = JSON.stringify(report);

  // The breakpoint was verified against the hook table of the module that the
  // in-page compiler generated from SOURCE.
  expect(report.breakpoints[0]?.verified, description).toBe(true);
  // Breakpoint, step in, step out, step over, then a breakpoint in the callee.
  expect(report.stops.map((stop) => stop.reason), description).toEqual([
    'breakpoint',
    'step',
    'step',
    'step',
    'breakpoint',
  ]);
  // The first stop is in main, on the call line.
  expect(report.frames[0]?.name, description).toBe('main');
  expect(report.frames[0]?.line, description).toBe(CALL_HELPER);
  expect(report.frames[0]?.path, description).toBe(FILE);
  // The top frame has a Locals scope with the live values at the stop.
  expect(report.scopes[0]?.name, description).toBe('Locals');
  const firstVariables = Object.fromEntries(report.variables.map((variable) => [variable.name, variable.value]));
  expect(firstVariables.a, description).toBe('2');
  expect(firstVariables.b, description).toBe('5');
  expect(firstVariables.sum, description).toBe('7');
  // evaluate answers captured locals only: `sum` works, `a + 1` is refused.
  expect(report.evaluate[0]?.success, description).toBe(true);
  expect(report.evaluate[0]?.result, description).toBe('7');
  expect(report.evaluate[1]?.success, description).toBe(false);
  expect(report.evaluate[1]?.message, description).toContain('captured locals');
  // stepIn entered helper, where the parameter is a live local.
  expect(report.steppedIn[0]?.name, description).toBe('helper');
  expect(report.steppedIn[0]?.line, description).toBe(HELPER_ASSIGN);
  expect(report.steppedIn.length, description).toBeGreaterThanOrEqual(2);
  expect(report.steppedIn[1]?.name, description).toBe('main');
  const entered = Object.fromEntries(report.steppedInVariables.map((variable) => [variable.name, variable.value]));
  expect(entered.x, description).toBe('2');
  // stepOut returned to the caller, at the line after the call.
  expect(report.steppedOut[0]?.name, description).toBe('main');
  expect(report.steppedOut[0]?.line, description).toBe(PRINT_HELPER);
  // stepOver advanced one line inside main.
  expect(report.steppedOver[0]?.name, description).toBe('main');
  expect(report.steppedOver[0]?.line, description).toBe(AGAIN_CALL);
  // The breakpoint set while stopped fired in the callee on the next call.
  expect(report.helperFrames[0]?.name, description).toBe('helper');
  expect(report.helperFrames[1]?.name, description).toBe('main');
  const helperVariables = Object.fromEntries(
    report.helperVariables.map((variable) => [variable.name, variable.value]),
  );
  expect(helperVariables.x, description).toBe('5');
  // Continue ran the program to termination, keeping its stdout.
  expect(report.terminated, description).toBe(true);
  expect(report.output, description).toContain('sum=7');
  expect(report.output, description).toContain('helper=20');
  expect(report.output, description).toContain('again=50');
  expect(report.output, description).toContain('done');
  // No unkernel guest was involved: no /vm/ asset was ever requested.
  expect(vmRequests).toHaveLength(0);
});
