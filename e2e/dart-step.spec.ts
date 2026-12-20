import { test, expect, openHarness } from './fixtures';
import { debugCase, lineOf } from './languages';

/**
 * Dart's VM service reports several step points per statement, so a step-in
 * can stop in the frame it started from before it enters the callee. The
 * adapter must keep stepping until the top frame actually changes; otherwise
 * the dock shows the same frame and step-in looks broken.
 */
test.beforeAll(async ({ workerPage }) => {
  await openHarness(workerPage);
  await workerPage.evaluate(() => window.e2e.boot());
});

test('steps into a call and back out', async ({ workerPage }) => {
  test.setTimeout(60 * 60_000);
  const entry = debugCase('dart');
  const callLine = lineOf(entry.code, '(6, 7)');
  const bodyLine = lineOf(entry.code, 'final total = a * b + 3;');

  await workerPage.evaluate((language) => window.e2e.ensure(language), entry.language);
  await workerPage.evaluate(
    (options) => window.e2e.debug.open(options),
    {
      language: entry.language,
      file: entry.file,
      code: entry.code,
      breakpoints: [{ line: callLine }],
    },
  );

  const atCall = await workerPage.evaluate(() => window.e2e.debug.waitFor('paused', 600_000));
  expect(atCall.frames[0]?.name).toBe('main');
  expect(atCall.frames[0]?.line).toBe(callLine);

  await workerPage.evaluate(() => window.e2e.debug.stepIn());
  const inside = await workerPage.evaluate(() => window.e2e.debug.waitFor('paused', 300_000));
  expect(inside.frames[0]?.name, 'step-in did not enter compute').toBe('compute');
  // The Dart VM stops a step-in on the function's entry line (its
  // declaration), not on the first statement; a step-over reaches the body.
  expect(inside.frames[0]?.line).toBe(lineOf(entry.code, 'int compute(int a, int b)'));

  await workerPage.evaluate(() => window.e2e.debug.stepOver());
  const body = await workerPage.evaluate(() => window.e2e.debug.waitFor('paused', 300_000));
  expect(body.frames[0]?.name).toBe('compute');
  expect(body.frames[0]?.line).toBe(bodyLine);

  await workerPage.evaluate(() => window.e2e.debug.stepOut());
  const back = await workerPage.evaluate(() => window.e2e.debug.waitFor('paused', 300_000));
  expect(back.frames[0]?.name, 'step-out did not return to main').toBe('main');

  await workerPage.evaluate(() => window.e2e.debug.setBreakpoints([]));
  await workerPage.evaluate(() => window.e2e.debug.continue());
  const terminated = await workerPage.evaluate(() =>
    window.e2e.debug.waitFor('terminated', 300_000),
  );
  expect(terminated.status).toBe('terminated');
  await workerPage.evaluate(() => window.e2e.debug.close());
});
