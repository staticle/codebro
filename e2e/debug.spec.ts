import { test, expect, openHarness } from './fixtures';
import { DEBUG_CASES, debugCase, findVariable, lineOf, type DebugCase } from './languages';
import type { DebugSessionState, LanguageId } from '../src/types';

/**
 * Debugs a small program in every language, end to end: the real adapter runs
 * inside the unkernel guest, the test drives the same `VmDebugClient` the dock
 * uses, and each language asserts the breakpoint line, locals, an evaluated
 * expression, a step and the program's output.
 */

const only = (process.env.CODEBRO_E2E_LANGS ?? '')
  .split(',')
  .map((value) => value.trim())
  .filter(Boolean);
const cases: DebugCase[] = only.length > 0 ? only.map((language) => debugCase(language as LanguageId)) : DEBUG_CASES;

function consoleText(state: DebugSessionState): string {
  return state.console.join('\n');
}

function describeState(state: DebugSessionState): string {
  return [
    `status=${state.status}`,
    `frames=${JSON.stringify(state.frames.slice(0, 3))}`,
    `variables=${JSON.stringify(state.variables.slice(0, 12))}`,
    `error=${state.error ?? 'none'}`,
    `console:\n${consoleText(state)}`,
  ].join('\n');
}

async function history(page: import('@playwright/test').Page): Promise<DebugSessionState[]> {
  const entries = await page.evaluate(() => window.e2e.debug.history());
  return entries.map((entry) => entry.state);
}

test.beforeAll(async ({ workerPage }) => {
  await openHarness(workerPage);
  const support = (await workerPage.evaluate(() => window.e2e.support())) as { ok: boolean };
  expect(support.ok).toBe(true);
  await workerPage.evaluate(() => window.e2e.boot());
});

for (const entry of cases) {
  // lldb-dap aborts its own handshake after 6 s, so Swift runs in the serial
  // tail: beside a second guest it starves and fails on that budget.
  const tags = entry.language === 'swift' ? ['@serial'] : [];
  test(`debugs ${entry.language} end to end`, { tag: tags }, async ({ workerPage }) => {
    test.setTimeout(60 * 60_000);
    const page = workerPage;
    const breakpoint = lineOf(entry.code, entry.breakpointMarker);
    const nextLine = entry.nextMarker ? lineOf(entry.code, entry.nextMarker) : undefined;

    // Install what the adapter needs first, so a slow apt install is reported
    // separately from the debug session itself.
    const install = await page.evaluate(
      (language) => window.e2e.ensure(language),
      entry.language,
    );
    console.log(`[${entry.language}] packages ${install.packages.join(' ')} in ${Math.round(install.ms)}ms`);

    const opened = await page.evaluate(
      (options) => window.e2e.debug.open(options),
      {
        language: entry.language,
        file: entry.file,
        code: entry.code,
        breakpoints: [{ line: breakpoint }],
      },
    );
    console.log(`[${entry.language}] connect ${Math.round(opened.ms)}ms`);

    const paused = await page.evaluate(() => window.e2e.debug.waitFor('paused', 600_000));
    expect(paused.frames.length, `no stack frames\n${describeState(paused)}`).toBeGreaterThan(0);
    expect(
      paused.frames[0].line,
      `stopped on the wrong line\n${describeState(paused)}`,
    ).toBe(breakpoint);

    for (const local of entry.locals) {
      const variable = findVariable(paused.variables, local.name);
      expect(variable, `missing local '${local.name}'\n${describeState(paused)}`).toBeDefined();
      expect(variable?.value, `local '${local.name}' has the wrong value`).toContain(local.value);
    }

    const value = await page.evaluate(
      (expression) => window.e2e.debug.evaluate(expression),
      entry.evaluate.expression,
    );
    expect(value, `evaluating ${entry.evaluate.expression}`).toContain(entry.evaluate.expected);

    await page.evaluate(() => window.e2e.debug.stepOver());
    const stepped = await page.evaluate(() => window.e2e.debug.waitFor('paused', 300_000));
    if (nextLine !== undefined) {
      expect(
        stepped.frames[0]?.line,
        `step over landed on the wrong line\n${describeState(stepped)}`,
      ).toBe(nextLine);
    } else {
      expect(
        stepped.frames[0]?.line,
        `step over did not advance\n${describeState(stepped)}`,
      ).toBeGreaterThan(breakpoint);
    }
    for (const local of entry.afterStep) {
      const variable = findVariable(stepped.variables, local.name);
      expect(variable, `missing local '${local.name}' after the step\n${describeState(stepped)}`).toBeDefined();
      expect(variable?.value, `local '${local.name}' has the wrong value after the step`).toContain(
        local.value,
      );
    }

    // `compute` is called twice, so the breakpoint would stop again on the
    // second call. Clear it before resuming to run to termination.
    await page.evaluate(() => window.e2e.debug.setBreakpoints([]));
    await page.evaluate(() => window.e2e.debug.continue());
    const terminated = await page.evaluate(() => window.e2e.debug.waitFor('terminated', 300_000));
    expect(terminated.status).toBe('terminated');

    if (entry.output) {
      const states = await history(page);
      const all = states.map(consoleText).join('\n');
      expect(all, `the program output never reached the dock console\n${describeState(terminated)}`).toContain(
        entry.output,
      );
    }

    const final = await page.evaluate(() => window.e2e.debug.close());
    expect(final?.status).toBe('terminated');
  });
}
