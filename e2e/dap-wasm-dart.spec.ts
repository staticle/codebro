import { test, expect, openHarness } from './fixtures';
import { debugCase, findVariable, lineOf } from './languages';

/**
 * The Dart wasm debug backend, end to end: `createDebugClient` picks the
 * worker-hosted adapter (once `dart` is registered in the worker registry), the
 * adapter compiles the program with the shipped DDC wasm compiler and runs the
 * emitted JavaScript in its own Web Worker, and a real DAP session hits a
 * breakpoint, inspects frames/locals, evaluates, steps and runs to termination.
 *
 * The test never boots the unkernel guest: the harness page exposes the app's
 * modules without starting the VM, and every created Worker plus the fetched
 * resources are checked at the end, so a regression that routes Dart back to
 * the in-VM adapter fails here instead of silently passing.
 */

interface DebugVariable {
  name: string;
  value: string;
  type?: string;
  variablesReference: number;
}

interface DebugFrame {
  id: number;
  name: string;
  file?: string;
  line: number;
  column: number;
}

interface DebugState {
  status: string;
  frames: DebugFrame[];
  variables: DebugVariable[];
  console: string[];
  error?: string;
}

interface SessionReport {
  paused: DebugState;
  evaluated: string;
  stepped: DebugState;
  returned: DebugState;
  entered: DebugState;
  terminated: DebugState;
  workerUrls: string[];
}

test('debugs Dart in a wasm worker without booting the guest', async ({ workerPage: page }) => {
  test.setTimeout(10 * 60_000);

  // Every Worker the page creates is recorded: the debug adapter is the only
  // one, and an unkernel guest would show up as another.
  await page.addInitScript(() => {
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
  await openHarness(page);

  // The registry routes `dart` to the worker backend; without the entry the
  // client would have no debugger to start.
  const routed = await page.evaluate(async () => {
    const specifier = '/src/engine/dap/worker/registry.ts';
    const registry = (await import(/* @vite-ignore */ specifier)) as {
      hasWorkerBackend(language: string): boolean;
    };
    return registry.hasWorkerBackend('dart');
  });
  expect(routed, 'dart must be registered in src/engine/dap/worker/registry.ts').toBe(true);

  const entry = debugCase('dart');
  const breakpoint = lineOf(entry.code, entry.breakpointMarker);
  const nextLine = lineOf(entry.code, entry.nextMarker ?? entry.breakpointMarker);

  const report = await page.evaluate(
    async (options): Promise<SessionReport> => {
      interface State {
        status: string;
        frames: { id: number; name: string; file?: string; line: number; column: number }[];
        variables: { name: string; value: string; type?: string; variablesReference: number }[];
        console: string[];
        error?: string;
      }
      interface Client {
        subscribe(listener: (state: State) => void): () => void;
        setBreakpoints(file: string, breakpoints: { file: string; line: number }[]): Promise<void>;
        connect(): Promise<void>;
        evaluate(expression: string): Promise<string>;
        stepOver(): Promise<void>;
        stepIn(): Promise<void>;
        stepOut(): Promise<void>;
        continue(): Promise<void>;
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

      const history: State[] = [];
      client.subscribe((state) => history.push(state));
      let cursor = 0;
      const waitFor = async (status: string, timeoutMs = 180_000): Promise<State> => {
        const deadline = performance.now() + timeoutMs;
        for (;;) {
          while (cursor < history.length) {
            const state = history[cursor++];
            if (state.status === status) return state;
            if (state.status === 'error') {
              throw new Error(`The debugger failed: ${state.error ?? 'unknown error'}`);
            }
          }
          if (performance.now() > deadline) {
            const last = history[history.length - 1];
            throw new Error(
              `Timed out waiting for '${status}'; last state was '${last?.status ?? 'none'}' ` +
                `console=${(last?.console ?? []).join(' | ')} error=${last?.error ?? 'none'}`,
            );
          }
          await new Promise((resolve) => setTimeout(resolve, 25));
        }
      };
      const summarize = (state: State): State => ({
        status: state.status,
        frames: state.frames.map((frame) => ({ ...frame })),
        variables: state.variables.map((variable) => ({ ...variable })),
        console: [...state.console],
        error: state.error,
      });

      try {
        await client.setBreakpoints(options.file, [{ file: options.file, line: options.breakpoint }]);
        await client.connect();
        const paused = await waitFor('paused');
        const evaluated = await client.evaluate('a + b');
        await client.stepOver();
        const stepped = await waitFor('paused');
        // Stepping out of compute returns to its caller in main.
        await client.stepOut();
        const returned = await waitFor('paused');
        // The next statement calls compute again; stepping in enters it.
        await client.stepIn();
        const entered = await waitFor('paused');
        await client.setBreakpoints(options.file, []);
        await client.continue();
        const terminated = await waitFor('terminated');
        const record = window as unknown as { __workerUrls?: string[] };
        return {
          paused: summarize(paused),
          evaluated,
          stepped: summarize(stepped),
          returned: summarize(returned),
          entered: summarize(entered),
          terminated: summarize(terminated),
          workerUrls: [...(record.__workerUrls ?? [])],
        };
      } finally {
        await client.disconnect().catch(() => undefined);
      }
    },
    { language: 'dart', file: entry.file, code: entry.code, breakpoint },
  );

  const describe = (state: DebugState): string =>
    `${state.status} frames=${JSON.stringify(state.frames)} variables=${JSON.stringify(state.variables)} error=${state.error ?? 'none'} console=${state.console.join(' | ')}`;

  // Breakpoint hit on a Dart line with a real frame.
  expect(report.paused.status, describe(report.paused)).toBe('paused');
  expect(report.paused.frames.length, describe(report.paused)).toBeGreaterThan(0);
  expect(report.paused.frames[0].line, describe(report.paused)).toBe(breakpoint);
  expect(report.paused.frames[0].name, describe(report.paused)).toBe('compute');
  expect(report.paused.frames[0].file, describe(report.paused)).toBe(entry.file);

  // Locals of the stopped frame.
  for (const local of entry.locals) {
    const variable = findVariable(report.paused.variables, local.name);
    expect(variable, `missing local '${local.name}'\n${describe(report.paused)}`).toBeDefined();
    expect(variable?.value, `local '${local.name}' has the wrong value`).toContain(local.value);
  }

  // Evaluation in the frame.
  expect(report.evaluated, describe(report.paused)).toContain(entry.evaluate.expected);

  // Step over lands on the next line with the new local.
  expect(report.stepped.frames[0]?.line, describe(report.stepped)).toBe(nextLine);
  for (const local of entry.afterStep) {
    const variable = findVariable(report.stepped.variables, local.name);
    expect(variable, `missing local '${local.name}' after the step\n${describe(report.stepped)}`).toBeDefined();
    expect(variable?.value, `local '${local.name}' has the wrong value after the step`).toContain(local.value);
  }

  // Step out returns to the caller frame.
  expect(report.returned.frames[0]?.name, describe(report.returned)).toBe('main');
  // Step in enters the callee instead of stopping in the caller again.
  expect(report.entered.frames[0]?.name, describe(report.entered)).toBe('compute');

  // Continue to termination, keeping the program's output.
  expect(report.terminated.status, describe(report.terminated)).toBe('terminated');
  expect(report.terminated.console.join('\n'), describe(report.terminated)).toContain(
    entry.output ?? '',
  );

  // The whole session ran in exactly one Worker (the wasm adapter) and without
  // the unkernel guest: no boot stages and no VM assets fetched.
  expect(report.workerUrls, 'the wasm adapter must be the only Worker').toHaveLength(1);
  expect(report.workerUrls[0]).toContain('dap/worker/entry');
  const guest = await page.evaluate(() => ({
    timeline: window.e2e.timeline(),
    vmResources: performance
      .getEntriesByType('resource')
      .map((resource) => resource.name)
      .filter((name) => new URL(name).pathname.startsWith('/vm/')),
  }));
  expect(guest.timeline).toEqual([]);
  expect(guest.vmResources).toEqual([]);
});
