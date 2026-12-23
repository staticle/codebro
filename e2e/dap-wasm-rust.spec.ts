import { test, expect, openHarness } from './fixtures';
import { lineOf } from './languages';

/**
 * The Rust wasm debug backend, end to end: `createDebugClient` picks the
 * worker-hosted adapter (the registry has a Rust backend), the adapter runs the
 * shipped Miri interpreter in its own Web Worker through the debugger's WASI
 * shim, and a real DAP session hits a breakpoint on an instrumented statement,
 * inspects the real Miri frames and locals, steps and runs to termination.
 *
 * The test never boots the unkernel guest: the harness page exposes the app's
 * modules without starting the VM, and the assertion at the end checks that no
 * guest boot happened, so a regression that routes Rust back to the in-VM
 * adapter fails here instead of silently passing.
 */

const PROGRAM = [
  'fn compute(a: i32, b: i32) -> i32 {',
  '    let total = a * b + 3;',
  '    let result = total;',
  '    result',
  '}',
  '',
  'fn main() {',
  '    let first = compute(6, 7);',
  '    let second = compute(2, 5);',
  '    println!("{} {}", first, second);',
  '}',
  '',
].join('\n');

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
  steppedOut: DebugState;
  terminated: DebugState;
  workers: number;
}

test('debugs Rust on the Miri wasm without booting the guest', async ({ workerPage: page }) => {
  test.setTimeout(10 * 60_000);
  await openHarness(page);
  const file = '/work/e2e-rust.rs';
  const breakpoint = lineOf(PROGRAM, 'let total = a * b + 3;');
  const nextLine = lineOf(PROGRAM, 'let result = total;');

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
        stepOut(): Promise<void>;
        continue(): Promise<void>;
        disconnect(): Promise<void>;
      }

      // Count Workers the session creates: the wasm backend must run in
      // exactly one, with no guest booting anywhere.
      const RealWorker = window.Worker;
      let workers = 0;
      window.Worker = new Proxy(RealWorker, {
        construct(target, args) {
          workers += 1;
          return new target(...(args as ConstructorParameters<typeof Worker>));
        },
      });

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
        await client.setBreakpoints(options.file, [
          { file: options.file, line: options.breakpoint },
        ]);
        await client.connect();
        const paused = await waitFor('paused');
        const evaluated = await client.evaluate('a');
        await client.stepOver();
        const stepped = await waitFor('paused');
        await client.stepOut();
        const steppedOut = await waitFor('paused');
        await client.setBreakpoints(options.file, []);
        await client.continue();
        const terminated = await waitFor('terminated');
        return {
          paused: summarize(paused),
          evaluated,
          stepped: summarize(stepped),
          steppedOut: summarize(steppedOut),
          terminated: summarize(terminated),
          workers,
        };
      } finally {
        window.Worker = RealWorker;
        await client.disconnect().catch(() => undefined);
      }
    },
    { language: 'rust', file, code: PROGRAM, breakpoint },
  );

  const describe = (state: DebugState): string =>
    `${state.status} frames=${JSON.stringify(state.frames)} ` +
    `variables=${JSON.stringify(state.variables)} error=${state.error ?? 'none'} ` +
    `console=${state.console.join(' | ')}`;

  // Breakpoint hit with a real interpreter frame.
  expect(report.paused.status, describe(report.paused)).toBe('paused');
  expect(report.paused.frames.length, describe(report.paused)).toBeGreaterThan(0);
  expect(report.paused.frames[0].line, describe(report.paused)).toBe(breakpoint);
  expect(report.paused.frames[0].name, describe(report.paused)).toBe('compute');
  expect(report.paused.frames[0].file, describe(report.paused)).toBe(file);
  expect(report.paused.frames.map((frame) => frame.name), describe(report.paused)).toContain(
    'main',
  );

  // Locals printed by the instrumented statement.
  const find = (state: DebugState, name: string): DebugVariable | undefined =>
    state.variables.find((variable) => variable.name === name);
  expect(find(report.paused, 'a')?.value, describe(report.paused)).toBe('6');
  expect(find(report.paused, 'b')?.value, describe(report.paused)).toBe('7');

  // Evaluation in the stopped frame (the snapshot is the interpreter state).
  expect(report.evaluated, describe(report.paused)).toBe('6');

  // Step over lands on the next instrumented statement with its new local.
  expect(report.stepped.frames[0]?.line, describe(report.stepped)).toBe(nextLine);
  expect(find(report.stepped, 'total')?.value, describe(report.stepped)).toBe('45');

  // Step out returns to the caller, one frame shallower.
  expect(report.steppedOut.frames[0]?.name, describe(report.steppedOut)).toBe('main');
  expect(report.steppedOut.frames.length, describe(report.steppedOut)).toBeLessThan(
    report.stepped.frames.length,
  );
  expect(find(report.steppedOut, 'first')?.value, describe(report.steppedOut)).toBe('45');

  // Continue to termination, keeping the program's output.
  expect(report.terminated.status, describe(report.terminated)).toBe('terminated');
  expect(report.terminated.console.join('\n'), describe(report.terminated)).toContain('45 13');

  // One wasm debug worker, and no unkernel guest: no boot stages, no VM assets.
  expect(report.workers).toBe(1);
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
