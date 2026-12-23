import { test, expect, openHarness } from './fixtures';
import { debugCase, findVariable, lineOf } from './languages';

/**
 * The C wasm debug backend, end to end: the worker-hosted adapter compiles the
 * program with clang-wasm in LLDB debug mode, then a wasm LLDB drives the WAMR
 * debug interpreter over SharedArrayBuffer rings. A real DAP session hits a
 * source breakpoint, inspects the frame and its locals, steps, and runs to
 * termination with the program's output.
 *
 * The test never boots the unkernel guest: the harness page exposes the app's
 * modules without starting the VM, and the final assertion checks that no
 * guest boot happened and no /vm/ asset was fetched, so a regression that
 * routes C back to the in-VM gdb adapter fails here instead of passing.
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
  stepped: DebugState;
  terminated: DebugState;
}

test('debugs C in a wasm worker without booting the guest', async ({ workerPage: page }) => {
  test.setTimeout(15 * 60_000);
  await openHarness(page);
  const entry = debugCase('c');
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
        stepOver(): Promise<void>;
        continue(): Promise<void>;
        disconnect(): Promise<void>;
      }

      const config = {
        baseUrl: '',
        language: options.language,
        getSource: () => options.code,
        file: options.file,
      };
      const modulePath = '/src/engine/dap/index.ts';
      const debug = (await import(modulePath)) as {
        createDebugClient(config: Record<string, unknown>): Promise<Client>;
      };
      const client = await debug.createDebugClient(config);

      const history: State[] = [];
      client.subscribe((state) => history.push(state));
      let cursor = 0;
      const waitFor = async (status: string, timeoutMs = 420_000): Promise<State> => {
        const deadline = performance.now() + timeoutMs;
        for (;;) {
          while (cursor < history.length) {
            const state = history[cursor++];
            if (state.status === status) return state;
            if (state.status === 'error') {
              throw new Error(`The debugger failed: ${state.error ?? 'unknown error'}`);
            }
            if (state.status === 'terminated' && status !== 'terminated') {
              throw new Error(
                `The session terminated before '${status}'; console=${state.console.join(' | ')}`,
              );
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
        await client.stepOver();
        const stepped = await waitFor('paused');
        await client.setBreakpoints(options.file, []);
        await client.continue();
        const terminated = await waitFor('terminated');
        return {
          paused: summarize(paused),
          stepped: summarize(stepped),
          terminated: summarize(terminated),
        };
      } finally {
        await client.disconnect().catch(() => undefined);
      }
    },
    { language: 'c', file: entry.file, code: entry.code, breakpoint },
  );

  const describe = (state: DebugState): string =>
    `${state.status} frames=${JSON.stringify(state.frames)} variables=${JSON.stringify(state.variables)} error=${state.error ?? 'none'} console=${state.console.join(' | ')}`;

  // Breakpoint hit with a real frame from the user function.
  expect(report.paused.status, describe(report.paused)).toBe('paused');
  expect(report.paused.frames.length, describe(report.paused)).toBeGreaterThan(0);
  expect(report.paused.frames[0].line, describe(report.paused)).toBe(breakpoint);
  expect(report.paused.frames[0].name, describe(report.paused)).toContain('compute');
  expect(report.paused.frames[0].file, describe(report.paused)).toBe(entry.file);

  // Locals of the stopped frame.
  for (const local of entry.locals) {
    const variable = findVariable(report.paused.variables, local.name);
    expect(variable, `missing local '${local.name}'\n${describe(report.paused)}`).toBeDefined();
    expect(variable?.value, `local '${local.name}' has the wrong value`).toContain(local.value);
  }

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

  // The whole session ran without the unkernel guest: no boot stages and no
  // VM assets fetched. This is what makes it a wasm-backend test.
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
