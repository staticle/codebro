import { test, expect } from '@playwright/test';

/**
 * The Racket wasm DAP backend, end to end and with no unkernel guest.
 *
 * The adapter shell and the Racket CS wasm runtime run in one worker (the
 * runtime on its own pthread). The test drives the raw DAP worker protocol:
 * normal requests over postMessage, requests while stopped through the
 * SharedArrayBuffer mailbox, exactly as WorkerDebugClient does. The worker is
 * the ordinary adapter entry, which loads this backend from the registry.
 */

const FILE = '/work/solution.rkt';

const SOURCE = `#lang racket

(define (compute a)
  (define b (+ a 1))
  (define c (* b 2))
  (+ c 10))

(displayln (compute 4))
`;

const BREAKPOINT_LINE = 5; // (define c (* b 2))
const STEP_LINE = 6; // (+ c 10)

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

interface SessionReport {
  stopped: Record<string, unknown> | null;
  frames: { id: number; name: string; line: number; path?: string }[];
  variables: { name: string; value: string }[];
  evaluatedLocal: string;
  evaluatedExpression: string;
  stepped: Record<string, unknown> | null;
  steppedFrames: { id: number; name: string; line: number }[];
  terminated: boolean;
  logs: string[];
}

test('debugs Racket in a wasm worker without an unkernel guest', async ({ page }) => {
  test.setTimeout(10 * 60_000);

  // A dev-server reload (a source edit, or a first-time dependency
  // optimization) destroys the page context a long session runs in. HMR is
  // irrelevant to this test, so the Vite client's socket is made inert.
  await page.addInitScript(() => {
    class InertSocket {
      readyState = 0;
      onopen: unknown = null;
      onmessage: unknown = null;
      onclose: unknown = null;
      onerror: unknown = null;
      addEventListener(): void {}
      removeEventListener(): void {}
      send(): void {}
      close(): void {}
    }
    const Native = window.WebSocket;
    const Wrapped = function (url: string | URL, protocols?: string | string[]) {
      if (String(url).startsWith('ws')) return new InertSocket() as unknown as WebSocket;
      return new Native(url, protocols);
    } as unknown as typeof WebSocket;
    Wrapped.prototype = Native.prototype;
    window.WebSocket = Wrapped;
  });

  const vmRequests: string[] = [];
  page.on('request', (request) => {
    // Guest assets only: they are served from /vm/, module paths are not.
    if (new URL(request.url()).pathname.startsWith('/vm/')) vmRequests.push(request.url());
  });
  await page.goto('/e2e/harness/index.html');
  await page.waitForFunction(() => Boolean((window as unknown as { e2e?: unknown }).e2e));

  const report = await page.evaluate(
    async ({ source, file, breakpointLine }): Promise<SessionReport> => {
      const controlPath = '/src/engine/dap/worker/control.ts';
      const { createMailbox, MailboxWriter } = (await import(controlPath)) as {
        createMailbox(): { control: SharedArrayBuffer; data: SharedArrayBuffer };
        MailboxWriter: new (control: Int32Array, data: Uint8Array) => {
          readonly stopped: boolean;
          write(request: unknown): void;
        };
      };

      const worker = new Worker('/src/engine/dap/worker/entry.ts', {
        type: 'module',
      });
      const { control, data } = createMailbox();
      const mailbox = new MailboxWriter(new Int32Array(control), new Uint8Array(data));

      const events: DapMessage[] = [];
      const logs: string[] = [];
      const waiting = new Map<number, (response: DapMessage) => void>();

      worker.onmessage = (event: MessageEvent) => {
        const message = event.data as {
          type: string;
          message?: DapMessage;
          line?: string;
        };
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
        events.push(dap);
      };
      worker.onerror = (event) => logs.push(`adapter error: ${event.message}`);

      worker.postMessage({
        type: 'init',
        language: 'racket',
        control,
        data,
      });

      let seq = 0;
      const send = (
        command: string,
        args?: Record<string, unknown>,
      ): Promise<DapMessage> => {
        const request = { seq: ++seq, type: 'request', command, arguments: args };
        const response = new Promise<DapMessage>((resolve) => {
          waiting.set(request.seq, resolve);
        });
        // While the runtime is stopped, the worker's event loop is blocked
        // inside the wasm call: only the mailbox reaches the stop hook.
        if (mailbox.stopped) mailbox.write(request);
        else worker.postMessage({ type: 'dap', message: request });
        return Promise.race([
          response,
          new Promise<DapMessage>((_resolve, reject) => {
            setTimeout(
              () => reject(new Error(`Timed out sending '${command}'. Logs: ${logs.join('\n')}`)),
              240_000,
            );
          }),
        ]);
      };

      const waitForEvent = async (name: string, timeoutMs = 180_000): Promise<DapMessage> => {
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

      await send('initialize', { clientID: 'racket-e2e', adapterID: 'racket' });
      await send('setBreakpoints', {
        source: { path: file },
        breakpoints: [{ line: breakpointLine }],
      });
      await send('launch', {
        language: 'racket',
        file,
        program: file,
        source: file,
        code: source,
        stopOnEntry: false,
      });
      // A line past the end of the document can never be hit: the adapter
      // rejects it with a reason instead of reporting it armed.
      const rejected = await send('setBreakpoints', {
        source: { path: file },
        breakpoints: [{ line: source.split('\n').length + 50 }],
      });
      const verdict = (rejected.body as { breakpoints: { verified: boolean; message?: string }[] })
        .breakpoints[0];
      if (verdict.verified !== false || !/outside the program/.test(verdict.message ?? '')) {
        throw new Error(`out-of-range breakpoint was not rejected: ${JSON.stringify(verdict)}`);
      }
      await send('setBreakpoints', {
        source: { path: file },
        breakpoints: [{ line: breakpointLine }],
      });
      await send('configurationDone');

      const stopped = await waitForEvent('stopped');
      const threads = await send('threads');
      const stack = await send('stackTrace', {
        threadId: (threads.body as { threads: { id: number }[] }).threads[0].id,
      });
      const frames = (stack.body as {
        stackFrames: { id: number; name: string; line: number; source?: { path?: string } }[];
      }).stackFrames;
      const scopes = await send('scopes', { frameId: frames[0].id });
      const references = (scopes.body as { scopes: { variablesReference: number }[] }).scopes;
      const variables = await send('variables', {
        variablesReference: references[0].variablesReference,
      });
      const evaluatedLocal = await send('evaluate', { expression: 'b', frameId: frames[0].id });
      const evaluatedExpression = await send('evaluate', {
        expression: '(* b 2)',
        frameId: frames[0].id,
      });

      await send('next');
      const stepped = await waitForEvent('stopped');
      const steppedStack = await send('stackTrace', { threadId: 1 });
      const steppedFrames = (steppedStack.body as {
        stackFrames: { id: number; name: string; line: number }[];
      }).stackFrames;

      await send('setBreakpoints', { source: { path: file }, breakpoints: [] });
      await send('continue');
      const terminated = await waitForEvent('terminated');
      await send('disconnect');

      return {
        stopped: (stopped.body as Record<string, unknown>) ?? null,
        frames: frames.map((frame) => ({
          id: frame.id,
          name: frame.name,
          line: frame.line,
          path: frame.source?.path,
        })),
        variables: (variables.body as { variables: { name: string; value: string }[] })
          .variables,
        evaluatedLocal: String((evaluatedLocal.body as { result?: string }).result ?? ''),
        evaluatedExpression: String(
          (evaluatedExpression.body as { result?: string }).result ?? '',
        ),
        stepped: (stepped.body as Record<string, unknown>) ?? null,
        steppedFrames,
        terminated: terminated.event === 'terminated',
        logs,
      };
    },
    { source: SOURCE, file: FILE, breakpointLine: BREAKPOINT_LINE },
  );

  expect(report.stopped?.reason, JSON.stringify(report)).toBe('breakpoint');
  expect(report.frames.length, JSON.stringify(report)).toBeGreaterThan(0);
  expect(report.frames[0].name).toBe('compute');
  expect(report.frames[0].line).toBe(BREAKPOINT_LINE);
  expect(report.frames[0].path).toBe(FILE);

  const local = report.variables.find((variable) => variable.name === 'b');
  expect(local?.value, JSON.stringify(report.variables)).toBe('5');

  expect(report.evaluatedLocal).toBe('5');
  expect(report.evaluatedExpression).toBe('10');

  expect(report.stepped?.reason, JSON.stringify(report)).toBe('step');
  expect(report.steppedFrames[0]?.line, JSON.stringify(report.steppedFrames)).toBe(STEP_LINE);

  expect(report.terminated).toBe(true);
  expect(vmRequests).toHaveLength(0);
});
