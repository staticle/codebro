import { test, expect, openHarness } from './fixtures';
import { debugCase, findVariable, lineOf } from './languages';

/**
 * The Swift wasm debug backend, end to end: `createDebugClient` picks the
 * worker-hosted adapter (the registry has a Swift backend), the adapter runs
 * the wasm Swift toolchain in its own Web Worker, compiles the document with
 * DWARF, instruments it and drives a real DAP session: a breakpoint stops on
 * the source line, the frame and its locals are read through DWARF, an
 * expression evaluates, a step lands on the next line, and the program runs to
 * termination with its output.
 *
 * The test never boots the unkernel guest: the harness page exposes the app's
 * modules without starting the VM, and the assertion at the end checks that no
 * guest boot happened.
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
  terminated: DebugState;
}

test('debugs Swift in a wasm worker without booting the guest', async ({ workerPage: page }) => {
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
  const entry = debugCase('swift');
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
        await client.setBreakpoints(options.file, []);
        await client.continue();
        const terminated = await waitFor('terminated');
        return {
          paused: summarize(paused),
          evaluated,
          stepped: summarize(stepped),
          terminated: summarize(terminated),
        };
      } finally {
        await client.disconnect().catch(() => undefined);
      }
    },
    { language: 'swift', file: entry.file, code: entry.code, breakpoint },
  );

  const describe = (state: DebugState): string =>
    `${state.status} frames=${JSON.stringify(state.frames)} variables=${JSON.stringify(state.variables)} error=${state.error ?? 'none'} console=${state.console.join(' | ')}`;

  // Breakpoint hit with a real frame.
  expect(report.paused.status, describe(report.paused)).toBe('paused');
  expect(report.paused.frames.length, describe(report.paused)).toBeGreaterThan(0);
  expect(report.paused.frames[0].line, describe(report.paused)).toBe(breakpoint);
  expect(report.paused.frames[0].name, describe(report.paused)).toBe('compute');
  expect(report.paused.frames[0].file, describe(report.paused)).toBe(entry.file);

  // Locals of the stopped frame, read through DWARF locations.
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

  // Continue to termination, keeping the program's output.
  expect(report.terminated.status, describe(report.terminated)).toBe('terminated');
  expect(report.terminated.console.join('\n'), describe(report.terminated)).toContain(entry.output ?? '');

  // The whole session ran without the unkernel guest: no boot stages, no VM
  // assets fetched, and the debug adapter was the only Worker.
  const guest = await page.evaluate(() => ({
    timeline: window.e2e.timeline(),
    vmResources: performance
      .getEntriesByType('resource')
      .map((resource) => resource.name)
      .filter((name) => new URL(name).pathname.startsWith('/vm/')),
    workers: (window as unknown as { __workerUrls?: string[] }).__workerUrls ?? [],
  }));
  expect(guest.timeline).toEqual([]);
  expect(guest.vmResources).toEqual([]);
  expect(guest.workers).toHaveLength(1);
});
