import type { Page } from '@playwright/test';
import { parseCaseArgs } from '../src/engine/driver';
import { programDocument } from '../src/engine/driver-source';
import { buildGoHarness } from '../src/engine/fast/go-harness';
import type { DebugSessionState, Problem } from '../src/types';
import { expect, openHarness, test } from './fixtures';

/**
 * Go debug sessions hosted in the wasm debug worker.
 *
 * The Yaegi WebAssembly runtime carries a debugger bridge (`yaegiDebug`), so
 * these tests drive the real `createDebugClient` transport and assert what the
 * runtime actually does: the first harness case runs to termination with no
 * unkernel guest booting, a source breakpoint stops inside the solution with
 * real frames and locals, stepping produces another stop and continuing runs
 * the program to termination. Every session runs in the wasm worker, never in
 * the guest.
 */

const FILE = '/work/two-sum.go';

const CODE = `func twoSum(nums []int, target int) []int {
	seen := map[int]int{}
	for i, n := range nums {
		if j, ok := seen[target-n]; ok {
			return []int{j, i}
		}
		seen[n] = i
	}
	return nil
}`;

const PROBLEM: Problem = {
  id: 1,
  slug: 'two-sum',
  title: 'Two Sum',
  difficulty: 'Easy',
  description: 'Return the indices of the two numbers that add up to target.',
  examples: [],
  functionName: 'twoSum',
  params: [
    { name: 'nums', type: 'int[]' },
    { name: 'target', type: 'int' },
  ],
  returns: 'int[]',
  testCases: [{ id: 'case-1', args: { nums: '[2,7,11,15]', target: '9' }, expected: '[0,1]' }],
};

/** The document the dock debugs: the generated driver with the first case. */
const DOCUMENT = programDocument(
  'go',
  buildGoHarness({
    code: CODE,
    functionName: 'twoSum',
    cases: [
      {
        caseId: PROBLEM.testCases[0].id,
        args: parseCaseArgs(PROBLEM, PROBLEM.testCases[0]),
      },
    ],
  }),
  CODE,
);

// A line executed exactly once, so a single continue after the step runs the
// program to termination instead of hitting the breakpoint on the next loop
// iteration.
const BREAKPOINT_LINE = lineOf(DOCUMENT, 'return []int{j, i}');

function lineOf(text: string, needle: string): number {
  const index = text.split('\n').findIndex((line) => line.includes(needle));
  if (index < 0) throw new Error(`No line contains ${JSON.stringify(needle)}`);
  return index + 1;
}

/** The page-side session the tests drive through the real debug client. */
interface PageSession {
  client: {
    state(): DebugSessionState;
    evaluate(expression: string): Promise<string>;
    continue(): Promise<void>;
    stepOver(): Promise<void>;
    disconnect(): Promise<void>;
  };
  states: DebugSessionState[];
}

interface SessionWindow {
  __goSession?: PageSession;
}

interface OpenOptions {
  file: string;
  code: string;
  /** Breakpoint line; omitted when the session should just run the program. */
  line?: number;
  problem: Problem;
}

/** Opens a real worker-hosted Go debug session (the harness page is not booted). */
async function openSession(page: Page, options: OpenOptions): Promise<void> {
  await page.evaluate(async (options) => {
    // Resolved by the Vite dev server, not at bundle time.
    const specifier = '/src/engine/dap/index.ts';
    const { createDebugClient } = await import(/* @vite-ignore */ specifier);
    const client = await createDebugClient({
      baseUrl: '',
      language: 'go',
      file: options.file,
      code: options.code,
      getSource: () => options.code,
      problem: options.problem,
    });
    const states: DebugSessionState[] = [];
    client.subscribe((state: DebugSessionState) => states.push(state));
    (window as unknown as SessionWindow).__goSession = { client, states };
    if (options.line) {
      await client.setBreakpoints(options.file, [{ file: options.file, line: options.line }]);
    }
    await client.connect();
  }, options);
}

/** Waits for the next state matching `status` and returns it. */
async function waitForStatus(page: Page, status: DebugSessionState['status']): Promise<DebugSessionState> {
  const handle = await page.waitForFunction(
    (status) => {
      const session = (window as unknown as SessionWindow).__goSession;
      const state = session?.client.state();
      return state?.status === status ? state : null;
    },
    status,
    { timeout: 300_000 },
  );
  return (await handle.jsonValue()) as DebugSessionState;
}

/** Waits until the session terminates (or fails) and returns that state. */
async function waitForEnd(page: Page): Promise<DebugSessionState> {
  const handle = await page.waitForFunction(
    () => {
      const session = (window as unknown as SessionWindow).__goSession;
      const state = session?.client.state();
      return state?.status === 'terminated' || state?.status === 'error' ? state : null;
    },
    undefined,
    { timeout: 300_000 },
  );
  return (await handle.jsonValue()) as DebugSessionState;
}

async function sessionStates(page: Page): Promise<DebugSessionState[]> {
  return page.evaluate(
    () => (window as unknown as SessionWindow).__goSession?.states ?? [],
  ) as Promise<DebugSessionState[]>;
}

async function closeSession(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const session = (window as unknown as SessionWindow).__goSession;
    (window as unknown as SessionWindow).__goSession = undefined;
    await session?.client.disconnect();
  });
}

/** True when a VM runtime asset was fetched, i.e. a guest started booting. */
async function guestStarted(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const booted = window.e2e.timeline().length > 0;
    const fetched = performance
      .getEntriesByType('resource')
      .some((entry) => new URL(entry.name).pathname.startsWith('/vm/'));
    return booted || fetched;
  });
}

test.beforeAll(async ({ workerPage }) => {
  await openHarness(workerPage);
});

test('runs the first case in the wasm worker without booting the guest', async ({
  workerPage,
}) => {
  test.setTimeout(10 * 60_000);
  const page = workerPage;
  expect(await page.evaluate(() => crossOriginIsolated)).toBe(true);
  expect(await guestStarted(page)).toBe(false);

  await openSession(page, { file: FILE, code: DOCUMENT, problem: PROBLEM });
  const final = await waitForEnd(page);

  const log = final.console.join('\n');
  expect(final.status, log).toBe('terminated');
  // The harness ran the first case with the problem's arguments.
  expect(log).toContain('__CODEBRO_CASE__case-1');
  expect(log).toContain('__CODEBRO_RESULT__');
  expect(log).toContain('"actual":"[0,1]"');

  // Nothing ever stopped: there is no paused snapshot in the session history.
  const states = await sessionStates(page);
  expect(states.some((state) => state.status === 'paused')).toBe(false);

  // The interpreter's global scope is the one scope left without a frame, and
  // it can still evaluate: evaluate runs the expression there.
  const evaluated = await page.evaluate(async () => {
    const session = (window as unknown as SessionWindow).__goSession;
    return session ? session.client.evaluate('1 + 1') : '';
  });
  expect(evaluated).toBe('2');

  // No unkernel guest booted for this session.
  expect(await guestStarted(page)).toBe(false);
  await closeSession(page);
});

test('reports a Go compile error instead of running', async ({ workerPage }) => {
  test.setTimeout(10 * 60_000);
  const page = workerPage;
  await openSession(page, {
    file: FILE,
    code: 'package main\n\nfunc main() {\n\tmissing(\n}\n',
    problem: PROBLEM,
  }).catch(() => undefined);
  const final = await waitForEnd(page);

  expect(final.status).toBe('error');
  expect(final.error ?? final.console.join('\n')).not.toBe('');
  await closeSession(page);
});

test('stops on a breakpoint with a frame, locals, a step and a continue', async ({
  workerPage,
}) => {
  test.setTimeout(10 * 60_000);
  const page = workerPage;
  expect(await guestStarted(page)).toBe(false);
  await openSession(page, { file: FILE, code: DOCUMENT, line: BREAKPOINT_LINE, problem: PROBLEM });

  const paused = await waitForStatus(page, 'paused');
  expect(paused.frames.length).toBeGreaterThan(0);
  // The top frame is the user's function at the requested source line.
  expect(paused.frames[0].name).toBe('twoSum');
  expect(paused.frames[0].line).toBe(BREAKPOINT_LINE);
  // The frame's locals were loaded with the paused snapshot.
  const localNames = paused.variables.map((variable) => variable.name);
  expect(localNames).toEqual(expect.arrayContaining(['nums', 'target', 'seen']));

  // A bare local can be evaluated in the stopped frame; the bridge cannot
  // evaluate arbitrary expressions, and says so instead of faking one.
  const target = await page.evaluate(async () => {
    const session = (window as unknown as SessionWindow).__goSession;
    return session ? session.client.evaluate('target') : '';
  });
  expect(target).toBe('9');

  // Stepping resumes and stops again (Yaegi stops per CFG node, so the line
  // may not advance on the first step; more stops are requested if needed).
  const before = (await sessionStates(page)).length;
  await page.evaluate(async () => {
    const session = (window as unknown as SessionWindow).__goSession;
    await session?.client.stepOver();
  });
  await expect
    .poll(async () => {
      const states = await sessionStates(page);
      return states.slice(before).some((state) => state.status === 'paused');
    }, { timeout: 300_000 })
    .toBe(true);

  // Continuing runs the program to termination.
  await page.evaluate(async () => {
    const session = (window as unknown as SessionWindow).__goSession;
    await session?.client.continue();
  });
  const final = await waitForEnd(page);
  expect(final.status, final.console.join('\n')).toBe('terminated');
  expect(final.console.join('\n')).toContain('__CODEBRO_RESULT__');

  // No unkernel guest booted for this session either.
  expect(await guestStarted(page)).toBe(false);
  await closeSession(page);
});
