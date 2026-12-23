import { test, expect, openHarness } from './fixtures';

/**
 * The shared C/C++ wasm debug backend, end to end, for both languages.
 *
 * One backend serves `c` and `cpp` (it compiles the source with the matching
 * clang language), so one matrix spec proves the full DAP session for each:
 * a breakpoint in `main`, step-in to a callee, step-over, locals, expansion of
 * a structured variable through its `variablesReference`, evaluation in the
 * frame, step-out, and continue to termination. A second session interrupts a
 * busy loop with `pause`, inspects the stopped frame, sets a breakpoint while
 * running, and continues to termination.
 *
 * No unkernel guest is involved: the harness page exposes the app's modules
 * without starting the VM, and the final assertion checks that no guest boot
 * happened and no /vm/ asset was fetched.
 */

type FullLanguage = 'c' | 'cpp';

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
  steppedIn: DebugState;
  steppedOver: DebugState;
  expanded: DebugVariable[];
  evaluated: string;
  steppedOut: DebugState;
  terminated: DebugState;
  interrupted: DebugState;
  hitBreakpoint: DebugState;
  final: DebugState;
}

const STEP_SOURCE = [
  '#include <stdio.h>',
  '',
  'int compute(int a, int b) {',
  '    int values[2] = { a, b };',
  '    int total = a * b + 3;',
  '    return total;',
  '}',
  '',
  'int main(void) {',
  '    int first = compute(6, 7);',
  '    printf("%d\\n", first);',
  '    return 0;',
  '}',
  '',
].join('\n');

const INTERRUPT_SOURCE = [
  '#include <stdio.h>',
  '',
  'int main(void) {',
  '    unsigned long long sum = 0;',
  '    for (unsigned long long i = 0; i < 5000000ULL; i++) {',
  '        sum += i;',
  '    }',
  '    printf("%llu\\n", sum);',
  '    return 0;',
  '}',
  '',
].join('\n');

/** 0..4999999 summed. */
const INTERRUPT_OUTPUT = '12499997500000';

const FILES: Record<FullLanguage, string> = {
  c: '/work/full-c.c',
  cpp: '/work/full-cpp.cpp',
};

/** 1-based line of the first line containing `marker` (DAP lines start at 1). */
function lineOf(code: string, marker: string): number {
  const index = code.split('\n').findIndex((line) => line.includes(marker));
  if (index < 0) throw new Error(`marker not found: ${marker}`);
  return index + 1;
}

function findVariable(variables: DebugVariable[], name: string): DebugVariable | undefined {
  return variables.find((variable) => variable.name === name);
}

function describe(state: DebugState): string {
  return `${state.status} frames=${JSON.stringify(state.frames)} variables=${JSON.stringify(state.variables)} error=${state.error ?? 'none'} console=${state.console.join(' | ')}`;
}

for (const language of ['c', 'cpp'] as const) {
  test(`debugs ${language} fully in a wasm worker: steps, expands, evaluates and interrupts`, async ({
    workerPage: page,
  }) => {
    test.setTimeout(15 * 60_000);
    await openHarness(page);
    const file = FILES[language];
    const callerLine = lineOf(STEP_SOURCE, 'int first = compute(6, 7);');
    const totalLine = lineOf(STEP_SOURCE, 'int total = a * b + 3;');
    const printLine = lineOf(INTERRUPT_SOURCE, 'printf("%llu\\n", sum);');

    const report = await page.evaluate(
      async (options): Promise<SessionReport> => {
        interface State {
          status: string;
          frames: { id: number; name: string; file?: string; line: number; column: number }[];
          variables: { name: string; value: string; type?: string; variablesReference: number }[];
          console: string[];
          error?: string;
        }
        interface Session {
          subscribe(listener: (state: State) => void): () => void;
          setBreakpoints(file: string, breakpoints: { file: string; line: number }[]): Promise<void>;
          connect(): Promise<void>;
          evaluate(expression: string): Promise<string>;
          expandVariable(variablesReference: number): Promise<State['variables']>;
          pause(): Promise<void>;
          stepOver(): Promise<void>;
          stepIn(): Promise<void>;
          stepOut(): Promise<void>;
          continue(): Promise<void>;
          disconnect(): Promise<void>;
        }

        const modulePath = '/src/engine/dap/index.ts';
        const debug = (await import(modulePath)) as {
          createDebugClient(config: Record<string, unknown>): Promise<Session>;
        };
        const create = (code: string): Promise<Session> =>
          debug.createDebugClient({
            baseUrl: '',
            language: options.language,
            getSource: () => code,
            file: options.file,
          });

        const summarize = (state: State): State => ({
          status: state.status,
          frames: state.frames.map((frame) => ({ ...frame })),
          variables: state.variables.map((variable) => ({ ...variable })),
          console: [...state.console],
          error: state.error,
        });

        /** Subscribes and exposes an ordered wait for the next matching state. */
        const track = (client: Session) => {
          const history: State[] = [];
          // Snapshots can be published without a status change (breakpoint
          // verdicts, for one): keep only transitions so each entry is an event.
          client.subscribe((state) => {
            if (history[history.length - 1]?.status !== state.status) history.push(state);
          });
          let cursor = 0;
          return async (status: string, timeoutMs = 300_000): Promise<State> => {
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
        };

        // Session 1: breakpoint in main, step in/over/out, locals, expansion.
        const stepping = await create(options.stepSource);
        const next = track(stepping);
        try {
          await stepping.setBreakpoints(options.file, [
            { file: options.file, line: options.callerLine },
          ]);
          await stepping.connect();
          await next('paused');
          await stepping.stepIn();
          const steppedIn = await next('paused');
          // LLDB may stop on the function prologue (the declaration line)
          // before the first statement, so step until the total line is
          // reached; each stop is still inside the callee.
          let current = steppedIn;
          for (let attempt = 0; attempt < 3 && current.frames[0]?.line !== options.totalLine; attempt++) {
            await stepping.stepOver();
            current = await next('paused');
          }
          const steppedOver = current;
          const values = steppedOver.variables.find((variable) => variable.name === 'values');
          const expanded =
            values && values.variablesReference > 0
              ? await stepping.expandVariable(values.variablesReference)
              : [];
          const evaluated = await stepping.evaluate('a + b');
          await stepping.stepOut();
          const steppedOut = await next('paused');
          await stepping.setBreakpoints(options.file, []);
          await stepping.continue();
          const terminated = await next('terminated');

          // Session 2: interrupt the busy loop, inspect, then breakpoint it.
          const interrupting = await create(options.interruptSource);
          const nextInterrupt = track(interrupting);
          try {
            await interrupting.connect();
            await interrupting.pause();
            const interrupted = await nextInterrupt('paused');
            await interrupting.setBreakpoints(options.file, [
              { file: options.file, line: options.printLine },
            ]);
            await interrupting.continue();
            const hitBreakpoint = await nextInterrupt('paused');
            await interrupting.setBreakpoints(options.file, []);
            await interrupting.continue();
            const final = await nextInterrupt('terminated');
            return {
              steppedIn: summarize(steppedIn),
              steppedOver: summarize(steppedOver),
              expanded: expanded.map((variable) => ({ ...variable })),
              evaluated,
              steppedOut: summarize(steppedOut),
              terminated: summarize(terminated),
              interrupted: summarize(interrupted),
              hitBreakpoint: summarize(hitBreakpoint),
              final: summarize(final),
            };
          } finally {
            await interrupting.disconnect().catch(() => undefined);
          }
        } finally {
          await stepping.disconnect().catch(() => undefined);
        }
      },
      {
        language,
        file,
        stepSource: STEP_SOURCE,
        interruptSource: INTERRUPT_SOURCE,
        callerLine,
        totalLine,
        printLine,
      },
    );

    // Step-in landed in the callee.
    expect(report.steppedIn.status, describe(report.steppedIn)).toBe('paused');
    expect(report.steppedIn.frames[0]?.name, describe(report.steppedIn)).toBe('compute');

    // Stepping advanced to the total line with both parameters visible.
    expect(report.steppedOver.status, describe(report.steppedOver)).toBe('paused');
    expect(report.steppedOver.frames[0]?.line, describe(report.steppedOver)).toBe(totalLine);
    for (const [name, value] of [
      ['a', '6'],
      ['b', '7'],
    ] as const) {
      const variable = findVariable(report.steppedOver.variables, name);
      expect(variable, `missing local '${name}'\n${describe(report.steppedOver)}`).toBeDefined();
      expect(variable?.value, `local '${name}' has the wrong value`).toContain(value);
    }

    // The array local expands into its elements.
    expect(report.expanded.length, JSON.stringify(report.expanded)).toBe(2);
    expect(report.expanded.map((variable) => variable.value).join(',')).toContain('6');
    expect(report.expanded.map((variable) => variable.value).join(',')).toContain('7');

    // Evaluation in the frame.
    expect(report.evaluated, describe(report.steppedOver)).toContain('13');

    // Step-out returns to the caller.
    expect(report.steppedOut.status, describe(report.steppedOut)).toBe('paused');
    expect(report.steppedOut.frames[0]?.name, describe(report.steppedOut)).toBe('main');

    // The stepped program ran to termination with its output.
    expect(report.terminated.status, describe(report.terminated)).toBe('terminated');
    expect(report.terminated.console.join('\n'), describe(report.terminated)).toContain('45');

    // Pause interrupted the busy loop and left an inspectable frame.
    expect(report.interrupted.status, describe(report.interrupted)).toBe('paused');
    expect(report.interrupted.frames.length, describe(report.interrupted)).toBeGreaterThan(0);
    expect(report.interrupted.variables.length, describe(report.interrupted)).toBeGreaterThan(0);

    // A breakpoint set while running is hit, then the program finishes.
    expect(report.hitBreakpoint.status, describe(report.hitBreakpoint)).toBe('paused');
    expect(report.hitBreakpoint.frames[0]?.line, describe(report.hitBreakpoint)).toBe(printLine);
    expect(report.final.status, describe(report.final)).toBe('terminated');
    expect(report.final.console.join('\n'), describe(report.final)).toContain(INTERRUPT_OUTPUT);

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
}
