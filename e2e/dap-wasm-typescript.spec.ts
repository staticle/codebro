import { expect, openHarness, test } from './fixtures';
import { debugCase, findVariable, lineOf } from './languages';

/**
 * The TypeScript half of the worker-hosted JS/TS debugger.
 *
 * The debugger instruments and runs JavaScript, so TypeScript needs a
 * transpile step with a source map: breakpoints arrive on `.ts` lines and
 * frames must report `.ts` lines back. The first test drives
 * `typescriptTranspiler` directly and pins the bidirectional line mapping,
 * including blank, comment-only, type-only and multi-line constructs.
 *
 * The second test is the full session: `createDebugClient` picks the
 * worker-hosted adapter for `typescript`, a breakpoint on a `.ts` line stops in
 * the user's function, locals/evaluate/step/continue all work, the program's
 * output arrives, and the unkernel guest never boots.
 */

interface Check {
  name: string;
  actual: unknown;
  expected: unknown;
}

interface SourceMapperLike {
  code: string;
  originalLine(generatedLine: number): number | null;
  generatedLine(originalLine: number): number | null;
}

test('maps TypeScript lines to generated JavaScript lines and back', async ({
  workerPage: page,
}) => {
  await openHarness(page);
  const checks = await page.evaluate(async (): Promise<Check[]> => {
    const specifier = '/src/engine/dap/backends/javascript/transpile-typescript.ts';
    const module = (await import(/* @vite-ignore */ specifier)) as {
      typescriptTranspiler(source: string, filename: string): Promise<SourceMapperLike>;
    };

    const checks: Check[] = [];
    const check = (name: string, actual: unknown, expected: unknown): void => {
      checks.push({ name, actual, expected });
    };
    const mark = (lines: string[], needle: string): number => {
      const index = lines.findIndex((line) => line.includes(needle));
      if (index < 0) throw new Error(`No line contains ${JSON.stringify(needle)}`);
      return index + 1;
    };
    /** Round trip for a marker: it must map and come back to itself. */
    const roundTrip = (
      mapper: SourceMapperLike,
      lines: string[],
      needle: string,
    ): void => {
      const original = mark(lines, needle);
      const generated = mapper.generatedLine(original);
      check(`${JSON.stringify(needle)} has a generated line`, generated !== null, true);
      check(
        `${JSON.stringify(needle)} round-trips`,
        generated === null ? null : mapper.originalLine(generated),
        original,
      );
    };

    const source = [
      '// leading comment',
      'interface Shape {',
      '  area(): number;',
      '}',
      '',
      'function compute(a: number, b: number): number {',
      '  // a comment line',
      '  const total = a * b + 3;',
      '',
      '  return total;',
      '}',
      '',
      'const first = compute(6, 7);',
      'const second = compute(2, 5);',
      'console.log(first, second);',
    ].join('\n');
    const lines = source.split('\n');
    const mapper = await module.typescriptTranspiler(source, '/work/mapping.ts');

    // The generated code is plain JavaScript and has no dangling map comment.
    check('signature is emitted as JS', mapper.code.includes('function compute(a, b) {'), true);
    check('types are erased', mapper.code.includes(': number'), false);
    check('interfaces are erased', mapper.code.includes('interface Shape'), false);
    check(
      'the source map comment is stripped',
      mapper.code.includes('sourceMappingURL'),
      false,
    );

    // Executable lines map to a generated line and back to themselves.
    for (const needle of [
      'const total = a * b + 3;',
      'return total;',
      'const first = compute(6, 7);',
      'const second = compute(2, 5);',
      'console.log(first, second);',
    ]) {
      roundTrip(mapper, lines, needle);
    }

    // A preserved comment keeps its own line.
    roundTrip(mapper, lines, '// a comment line');

    // Blank lines slide forward to the next statement.
    const blanks = lines.flatMap((line, index) => (line === '' ? [index + 1] : []));
    check('there are three blank lines', blanks.length, 3);
    check(
      'the blank line before compute slides to the function',
      mapper.generatedLine(blanks[0]),
      mapper.generatedLine(mark(lines, 'function compute')),
    );
    check(
      'the blank line inside compute slides to the return',
      mapper.generatedLine(blanks[1]),
      mapper.generatedLine(mark(lines, 'return total;')),
    );
    check(
      'the blank line after compute slides to the next call',
      mapper.generatedLine(blanks[2]),
      mapper.generatedLine(mark(lines, 'const first = compute(6, 7);')),
    );

    // A removed type-only line slides to the next mapped line, and the first
    // generated line reports the function rather than the dropped comment.
    const functionLine = mark(lines, 'function compute');
    check(
      'the interface slides to the function',
      mapper.generatedLine(mark(lines, 'interface Shape {')),
      mapper.generatedLine(functionLine),
    );
    check('the first generated line is the function', mapper.originalLine(1), functionLine);

    // Out-of-range requests are unmapped instead of guessed.
    check('no generated line past the end', mapper.generatedLine(10_000), null);
    check('no original line before the start', mapper.originalLine(0), null);

    // A multi-line expression collapses onto its statement's generated line;
    // the reverse lookup reports the statement start, never a later line.
    const multiline = [
      'function sum(',
      '  values: number[],',
      '): number {',
      '  const doubled = values.map(',
      '    (value) => value * 2,',
      '  );',
      '  return doubled.reduce(',
      '    (total, value) => total + value,',
      '    0,',
      '  );',
      '}',
    ].join('\n');
    const multilineLines = multiline.split('\n');
    const multi = await module.typescriptTranspiler(multiline, '/work/multiline.ts');
    const doubledLine = mark(multilineLines, 'const doubled');
    const argumentLine = mark(multilineLines, '(value) => value * 2');
    check(
      'a multi-line argument maps into the statement line',
      multi.generatedLine(argumentLine),
      multi.generatedLine(doubledLine),
    );
    check(
      'a multi-line argument reports the statement start',
      multi.originalLine(multi.generatedLine(argumentLine) ?? 0),
      doubledLine,
    );
    roundTrip(multi, multilineLines, 'const doubled');
    roundTrip(multi, multilineLines, 'return doubled.reduce(');
    const generatedLineCount = multi.code.split('\n').length;
    for (let line = 1; line <= multilineLines.length; line += 1) {
      const generated = multi.generatedLine(line);
      check(
        `line ${line} maps into the generated code`,
        generated !== null && generated >= 1 && generated <= generatedLineCount,
        true,
      );
    }

    // Syntax errors reject with the compiler's formatted diagnostic.
    const broken = await module.typescriptTranspiler('const = ;', '/work/broken.ts').then(
      () => 'resolved',
      (error: Error) => error.message,
    );
    check('broken TypeScript rejects', broken.includes('TS1134'), true);

    return checks;
  });

  for (const check of checks) {
    expect(check.actual, check.name).toEqual(check.expected);
  }
});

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

test('debugs TypeScript in a wasm worker without booting the guest', async ({
  workerPage: page,
}) => {
  test.setTimeout(10 * 60_000);
  await openHarness(page);

  // The registry routes `typescript` to the worker backend; without this the
  // client would fall back to the in-guest adapter and boot the VM.
  const routed = await page.evaluate(async () => {
    const specifier = '/src/engine/dap/worker/registry.ts';
    const registry = (await import(/* @vite-ignore */ specifier)) as {
      hasWorkerBackend(language: string): boolean;
    };
    return registry.hasWorkerBackend('typescript');
  });
  expect(
    routed,
    'typescript must be registered in src/engine/dap/worker/registry.ts',
  ).toBe(true);

  const entry = debugCase('typescript');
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
      const waitFor = async (status: string, timeoutMs = 120_000): Promise<State> => {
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
    { language: 'typescript', file: entry.file, code: entry.code, breakpoint },
  );

  const describe = (state: DebugState): string =>
    `${state.status} frames=${JSON.stringify(state.frames)} variables=${JSON.stringify(state.variables)} error=${state.error ?? 'none'} console=${state.console.join(' | ')}`;

  // The breakpoint on the .ts line stops in the user's function at that line.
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

  // Step over lands on the next .ts line with the new local.
  expect(report.stepped.frames[0]?.line, describe(report.stepped)).toBe(nextLine);
  for (const local of entry.afterStep) {
    const variable = findVariable(report.stepped.variables, local.name);
    expect(
      variable,
      `missing local '${local.name}' after the step\n${describe(report.stepped)}`,
    ).toBeDefined();
    expect(variable?.value, `local '${local.name}' has the wrong value after the step`).toContain(
      local.value,
    );
  }

  // Continue to termination, keeping the program's output.
  expect(report.terminated.status, describe(report.terminated)).toBe('terminated');
  expect(report.terminated.console.join('\n'), describe(report.terminated)).toContain(
    entry.output ?? '',
  );

  // The whole session ran without the unkernel guest.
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
